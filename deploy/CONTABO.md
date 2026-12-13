# Deploy en VPS Contabo — Frontend React (Vite) + Backend Spring Boot + PostgreSQL

Guía completa y autocontenida. Todos los comandos se ejecutan como `root` en el VPS
salvo que se indique otra cosa.

Los nombres de imagen, contenedores y puertos usan el proyecto SARH como ejemplo:
reemplazá `ggames/sarh-*`, `sarh-*` y la IP `77.216.150.207` por los tuyos.

---

## 0. Resumen de la arquitectura

```
                        Internet
                            │  :80
                            ▼
              ┌─────────────────────────────┐
              │  nginx del HOST (Ubuntu)    │
              │  /etc/nginx/sites-enabled   │
              └───────┬─────────────┬───────┘
                      │ /           │ /api/
                      ▼             ▼
          127.0.0.1:8080      127.0.0.1:8081
        ┌────────────────┐   ┌──────────────────┐
        │ sarh-frontend  │   │  sarh-backend    │
        │ nginx + dist   │   │  Spring Boot WAR │
        │ (React SPA)    │   │  :8080           │
        └────────────────┘   └────────┬─────────┘
                                      │ JDBC
                                      ▼
                             ┌─────────────────┐
                             │ sarh-postgres   │
                             │ postgres:17     │
                             │ volumen Docker  │
                             └─────────────────┘
```

Decisiones clave (aprendidas a la mala, no las cambies sin motivo):

1. **El nginx del host es el único dueño del puerto 80.** No se usa Caddy ni otro
   proxy si ya hay nginx instalado.
2. **Frontend y backend publican solo en `127.0.0.1`**, nunca en `0.0.0.0`. El
   acceso externo pasa siempre por nginx.
3. **Cada servicio tiene un puerto de host distinto.** Frontend `8080`, backend
   `8081`. Repetir un puerto es la causa nº1 de `port is already allocated`.
4. **La barra final en `proxy_pass` es obligatoria** para que `/api/` se recorte.
   `proxy_pass http://127.0.0.1:8081/;` (con `/`) convierte `/api/auth/csrf` en
   `/auth/csrf`. Sin la barra, el backend recibe `/api/auth/csrf` y Spring
   Security responde **403**.
5. **PostgreSQL no se publica al host.** Solo lo ve el backend por la red interna.
6. **Las imágenes viven en GHCR y son privadas.** El servidor necesita
   `docker login`.

---

## 1. Preparar el VPS (una sola vez)

### 1.1 Docker y Compose

```bash
curl -fsSL https://get.docker.com | sh
docker --version
docker compose version        # debe ser v2.x (comando "docker compose", no "docker-compose")
```

### 1.2 Firewall

```bash
ufw allow 22/tcp
ufw allow 80/tcp
# solo si vas a usar HTTPS (ver sección 11)
# ufw allow 443/tcp
ufw enable
ufw status
```

### 1.3 Directorio de trabajo

```bash
mkdir -p /opt/sarh
cd /opt/sarh
```

> Todo el deploy vive en `/opt/sarh`: `docker-compose.yml`, `.env` y nada más.
> Los volúmenes de datos los maneja Docker, no archivos sueltos.

---

## 2. Autenticación contra GHCR (una sola vez)

Las imágenes del proyecto son privadas. Sin login, `docker compose pull` falla
con `denied` o `401 Unauthorized`.

1. GitHub → **Settings → Developer settings → Personal access tokens →
   Tokens (classic) → Generate new token**.
2. Marcá solo el scope **`read:packages`**.
3. En el VPS:

```bash
echo "<EL_PAT>" | docker login ghcr.io -u ggames --password-stdin
```

Debe responder `Login Succeeded`. Las credenciales quedan en
`/root/.docker/config.json`, así que sobreviven reinicios.

Verificación:

```bash
docker manifest inspect ghcr.io/ggames/sarh-frontend:latest >/dev/null && echo "frontend OK"
docker manifest inspect ghcr.io/ggames/sarh-backend:latest  >/dev/null && echo "backend OK"
```

---

## 3. Variables de entorno: `/opt/sarh/.env`

```bash
cd /opt/sarh
cat > .env <<'EOF'
# ============================================================
# PostgreSQL (contenedor)
# ============================================================
POSTGRES_DB=humanresource
POSTGRES_USER=postgres
POSTGRES_PASSWORD=CAMBIAR_password_fuerte

# ============================================================
# Datasource de Spring Boot
# PG_HOST = nombre del servicio en el compose (red interna)
# ============================================================
PG_HOST=postgres
PG_PORT=5432
PG_NAME=humanresource
PG_USERNAME=postgres
PG_PASSWORD=CAMBIAR_password_fuerte

# Esquema: "validate" en produccion (Flyway maneja las migraciones)
JPA_DDL_AUTO=validate
FLYWAY_ENABLED=true

# ============================================================
# JWT (SIN valores por defecto: si faltan, Spring no arranca)
# ============================================================
JWT_SECRET_KEY=CAMBIAR_secreto_de_al_menos_32_caracteres
JWT_USER_GENERATOR=CAMBIAR
JWT_EXPIRATION=3600000
JWT_REFRESH_EXPIRATION=604800000

# ============================================================
# Mail (SIN valores por defecto)
# ============================================================
MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_USERNAME=CAMBIAR
MAIL_PASSWORD=CAMBIAR
MAIL_FROM=CAMBIAR@dominio.com

# ============================================================
# Cookies y CORS
# Sobre HTTP: SECURE debe ser false o el navegador descarta la cookie.
# Con HTTPS: volver a true.
# ============================================================
AUTH_REFRESH_COOKIE_SECURE=false
AUTH_REFRESH_COOKIE_SAME_SITE=Lax
AUTH_REFRESH_COOKIE_PATH=/
CORS_ALLOWED_ORIGINS=http://77.216.150.207

# ============================================================
# Uploads y varios
# ============================================================
MEDIA_LOCATION=mediafiles
MULTIPART_MAX_FILE_SIZE=5MB
MULTIPART_MAX_REQUEST_SIZE=10MB
REPORT_COST_PER_POINT=0
EOF

chmod 600 .env
```

### Reglas del `.env`

- `POSTGRES_*` es para la **imagen de Postgres**; `PG_*` es para **Spring**.
  Apuntan a la misma base, pero con nombres distintos. Si solo definís uno de los
  dos juegos, o el healthcheck de Postgres nunca pasa, o Spring falla al conectar.
- `POSTGRES_PASSWORD` y `PG_PASSWORD` deben ser **idénticos**.
- `PG_HOST` es el nombre del servicio (`postgres`), no `localhost`: dentro del
  contenedor backend, `localhost` es él mismo.
- Los valores con espacios (por ejemplo `JAVA_OPTS`) van entre comillas.
- `JWT_SECRET_KEY`, `JWT_USER_GENERATOR`, `JWT_EXPIRATION`,
  `JWT_REFRESH_EXPIRATION`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` y
  `MAIL_FROM` **no tienen default**: si falta uno, el contenedor backend
  arranca y muere en segundos.
- El `.env` nunca va a Git. Este archivo contiene secretos.

---

## 4. `/opt/sarh/docker-compose.yml`

```yaml
name: sarh

services:
  postgres:
    image: postgres:17-alpine
    container_name: sarh-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - app_network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 5s
      timeout: 5s
      retries: 10

  backend:
    image: ghcr.io/ggames/sarh-backend:latest
    container_name: sarh-backend
    restart: unless-stopped
    env_file:
      - .env
    environment:
      SPRING_PROFILES_ACTIVE: prod
      JAVA_OPTS: "-Xms256m -Xmx512m"
    ports:
      - "127.0.0.1:8081:8080"
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - app_network

  frontend:
    image: ghcr.io/ggames/sarh-frontend:latest
    container_name: sarh-frontend
    restart: unless-stopped
    environment:
      # Fallback: el nginx interno del contenedor tambien sabe proxear /api.
      # En esta arquitectura el trafico /api lo maneja el nginx del host.
      BACKEND_URL: http://backend:8080
    ports:
      - "127.0.0.1:8080:80"
    depends_on:
      - backend
    networks:
      - app_network

volumes:
  postgres_data:

networks:
  app_network:
```

### Puntos críticos del compose

- **`image:` y no `build:`.** El servidor no compila: baja la imagen que publicó
  GitHub Actions. Con `build: .` los `docker compose pull` no actualizan nada.
- **Versión mayor de Postgres fija.** Si ya existe el volumen `postgres_data`
  creado con `17`, no cambies a `16` ni `18`: el contenedor no arranca y los
  datos quedan inaccesibles. Para cambiar de versión hay que hacer dump/restore.
- **`127.0.0.1:` en los puertos.** Escribe `8080:8081` sin IP y el puerto queda
  expuesto a internet, salteando nginx.
- **Sin `ports:` en Postgres.** Si necesitás conectarte desde tu máquina, usá un
  túnel SSH en vez de publicar 5432.
- **`restart: unless-stopped`.** Sobrevive a reboots del VPS.

Validar antes de levantar:

```bash
cd /opt/sarh
docker compose config -q && echo "YAML OK"
docker compose config | grep -E 'image:|published:' 
```

---

## 5. nginx del host

Archivo: `/etc/nginx/sites-available/sarh.conf`

```nginx
server {
    listen 80 default_server;
    server_name _;

    # Uploads: Spring acepta hasta 10MB de request (MULTIPART_MAX_REQUEST_SIZE).
    # nginx corta en 1m por defecto y devuelve 413 antes de llegar al backend.
    client_max_body_size 25m;

    # ---------------------------------------------------------
    # Frontend (React SPA)
    # ---------------------------------------------------------
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # ---------------------------------------------------------
    # Backend (Spring Boot)
    # La BARRA FINAL en proxy_pass recorta el prefijo /api:
    #   /api/auth/csrf  ->  /auth/csrf
    # Sin esa barra el backend responde 403 a todo.
    # ---------------------------------------------------------
    location /api/ {
        proxy_pass http://127.0.0.1:8081/;
        # Compatibilidad con imagenes viejas del backend, que emiten la cookie
        # refreshToken con Path=/auth. Con el backend nuevo (Path=/) no hace nada.
        proxy_cookie_path /auth /api/auth;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        # Reportes o exportaciones lentas
        proxy_read_timeout 120s;
    }

    # /api sin barra no matchea el location anterior: redirigir.
    location = /api {
        return 308 /api/;
    }
}
```

Activar y recargar:

```bash
ln -sf /etc/nginx/sites-available/sarh.conf /etc/nginx/sites-enabled/sarh.conf
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
```

> `nginx -t && ...` no es decorativo: si hay un error de sintaxis, el `reload` no
> se ejecuta y el sitio sigue con la config vieja. Nunca recargues sin `-t`.

Confirmar que quedó cargado **en memoria** (no solo en el archivo):

```bash
nginx -T 2>/dev/null | grep -A3 'location /api/'
```

Debe mostrar `proxy_pass http://127.0.0.1:8081/;` **con** la barra.

---

## 6. Primer arranque

```bash
cd /opt/sarh
docker compose pull
docker compose up -d
docker compose ps
```

Salida esperada:

```
sarh-postgres   ...  Up (healthy)
sarh-backend    ...  Up    127.0.0.1:8081->8080/tcp
sarh-frontend   ...  Up    127.0.0.1:8080->80/tcp
```

Si el backend reinicia en loop:

```bash
docker compose logs --tail=100 backend
```

Los errores típicos son `Could not resolve placeholder 'MAIL_PORT'` (falta una
variable en `.env`) o `Connection refused` a Postgres (healthcheck o credenciales
desalineadas).

---

## 7. Verificación (en este orden)

```bash
# 1. Frontend directo (sin nginx)
curl -sS -o /dev/null -w "frontend local : %{http_code}\n" http://127.0.0.1:8080/

# 2. Backend directo: /auth/csrf es permitAll -> 204
curl -sS -o /dev/null -w "backend  local : %{http_code}\n" http://127.0.0.1:8081/auth/csrf

# 3. Por nginx: /api se recorta -> 204
curl -sS -o /dev/null -w "csrf  via nginx : %{http_code}\n" http://77.216.150.207/api/auth/csrf

# 4. Cabecera CSRF presente
curl -sS -D - -o /dev/null http://77.216.150.207/api/auth/csrf | grep -i x-xsrf

# 5. SPA
curl -sS -o /dev/null -w "site publico   : %{http_code}\n" http://77.216.150.207/

# 6. Asset inexistente -> 404 (no 200 con index.html)
curl -sS -o /dev/null -w "asset 404      : %{http_code}\n" \
  http://77.216.150.207/assets/no-existe.js

# 7. index.html sin cache
curl -sSI http://77.216.150.207/ | grep -i cache-control
```

Criterio de aceptación:

| Prueba | Esperado |
|---|---|
| frontend local | `200` |
| backend local `/auth/csrf` | `204` |
| `/api/auth/csrf` público | `204` + `X-XSRF-TOKEN` |
| asset inexistente | `404` |
| `cache-control` de `/` | contiene `no-store` |

Después, en el navegador **en ventana incógnita**: login, y `F5` para confirmar
que la sesión sobrevive. En DevTools → Application → Cookies, `refreshToken` debe
tener `Path=/api/auth` (o `/`) y **no** debe tener `Secure` mientras el sitio sea
HTTP.

---

## 8. Deploy automático desde GitHub Actions

El servidor ya no se toca a mano: cada push a la rama principal actualiza los
contenedores. Los workflows corren en **cada repo**.

### 8.1 Secrets (en ambos repos)

Settings → Secrets and variables → Actions → **Secrets**:

| Secret | Valor |
|---|---|
| `CONTABO_HOST` | IP del VPS |
| `CONTABO_USER` | `root` |
| `CONTABO_SSH_KEY` | clave privada SSH (sin passphrase) |
| `CONTABO_DEPLOY_PATH` | `/opt/sarh` (frontend) |
| `CONTABO_BACKEND_PATH` | `/opt/sarh` (backend) |
| `GHCR_USER` | `ggames` |
| `GHCR_TOKEN` | PAT con `read:packages` |

Variable (Settings → **Variables**):

| Variable | Valor |
|---|---|
| `BACKEND_URL` | `http://backend:8080` |

### 8.2 Job de deploy

```yaml
  deploy:
    needs: publish
    if: github.event_name == 'push' && (github.ref == 'refs/heads/main' || github.ref == 'refs/heads/master')
    runs-on: ubuntu-latest
    env:
      CONTABO_HOST: ${{ secrets.CONTABO_HOST }}
    steps:
      - name: Deploy to Contabo
        if: ${{ env.CONTABO_HOST != '' }}
        uses: appleboy/ssh-action@v1
        env:
          GHCR_USER: ${{ secrets.GHCR_USER }}
          GHCR_TOKEN: ${{ secrets.GHCR_TOKEN }}
          DEPLOY_PATH: ${{ secrets.CONTABO_DEPLOY_PATH }}
        with:
          host: ${{ secrets.CONTABO_HOST }}
          username: ${{ secrets.CONTABO_USER }}
          key: ${{ secrets.CONTABO_SSH_KEY }}
          envs: GHCR_USER,GHCR_TOKEN,DEPLOY_PATH
          script: |
            set -e
            if [ -n "$GHCR_TOKEN" ]; then
              echo "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
            fi
            cd "$DEPLOY_PATH"
            docker compose pull
            docker compose up -d --remove-orphans
            docker image prune -f
```

Detalles que importan:

- `secrets` **no** se puede usar en `if:`; por eso el chequeo va por `env`.
- Los secretos se pasan con `envs:` y se leen como `$GHCR_TOKEN` dentro del
  script, para no interpolarlos en el YAML (quedan fuera de los logs).
- Si `CONTABO_HOST` no está definido, el job se omite y el workflow no falla.
- `--remove-orphans` limpia contenedores de servicios eliminados.

### 8.3 Habilitar SSH con clave

```bash
# en el VPS
mkdir -p ~/.ssh && chmod 700 ~/.ssh
# pegar la clave publica correspondiente
echo "ssh-ed25519 AAAA... deploy@github" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

---

## 9. Flujo de actualización

### Automático (recomendado)

```bash
git push origin main        # frontend
git push origin master      # backend
```

Los workflows publican la imagen y el job `deploy` hace `pull` + `up` solo.

### Manual (si el deploy falla o no está configurado)

```bash
cd /opt/sarh
docker compose pull
docker compose up -d --remove-orphans
docker compose ps
docker image prune -f          # libera disco (imágenes viejas)
```

### Recrear un solo servicio

```bash
docker compose pull backend
docker compose up -d --force-recreate backend
docker compose logs -f --tail=100 backend
```

> `docker compose up -d` **no** recrea un contenedor si la imagen no cambió de
> tag. Con `:latest` casi siempre cambia, pero si dudás, `--force-recreate`.

---

## 10. Backup y restauración de PostgreSQL

```bash
# backup
docker exec sarh-postgres pg_dump -U postgres humanresource \
  | gzip > /root/backup-$(date +%F-%H%M).sql.gz

# restore
gunzip -c /root/backup-2026-12-13-1200.sql.gz \
  | docker exec -i sarh-postgres psql -U postgres humanresource
```

Automatizar con cron (diario a las 03:00):

```bash
crontab -e
# 0 3 * * * docker exec sarh-postgres pg_dump -U postgres humanresource | gzip > /root/backups/sarh-$(date +\%F).sql.gz
```

---

## 11. Dominio propio (cuando te lo asignen)

Hasta acá el sitio funciona por IP y HTTP. Cuando te asignen un dominio, esta
sección lo deja en HTTPS con certificado renovable. Todo se hace sobre el nginx
existente: **no hay que tocar el compose ni reconstruir imágenes**.

> Dato importante: el frontend llama a la API con `VITE_API_URL=/api` (ruta
> relativa). Por eso cambiar de IP a dominio **no requiere rebuild**: el
> navegador pide `/api/...` al mismo origen que sirvió el HTML, sea IP o dominio.
> Si en algún momento alguien pone `VITE_API_URL=https://dominio.com/api`,
> vuelve el problema de CORS. Dejalo siempre en `/api`.

### 11.1 Registros DNS

En el panel de tu proveedor de dominio, con TTL bajo (300s) mientras probás:

| Tipo | Nombre | Valor | TTL |
|---|---|---|---|
| `A` | `@` | `77.216.150.207` | 300 |
| `A` | `www` | `77.216.150.207` | 300 |

`www` puede ser un `CNAME` apuntando a `@` (o al dominio raíz) en lugar de una
`A`. Elegí una de las dos formas, no ambas.

Verificar propagación **desde el VPS** (no desde tu PC, que puede tener caché):

```bash
dig +short dominio.com
dig +short www.dominio.com
# ambos deben devolver 77.216.150.207
```

Si `dig` devuelve vacío, esperá. Los cambios de DNS pueden tardar de minutos a
un par de horas. No sigas con el certificado hasta que resuelva: Let's Encrypt
valida contra el DNS público y falla si el nombre no apunta al VPS.

### 11.2 Firewall y puerto 443

```bash
ufw allow 443/tcp
ufw status
```

Y abrí `443` también en el firewall del panel de Contabo si está activo. Sin eso,
`certbot` valida por 80 pero el sitio no responde en HTTPS.

### 11.3 nginx: poner el dominio

En `/etc/nginx/sites-available/sarh.conf`, cambiá solo la línea `server_name`:

```nginx
server {
    listen 80 default_server;
    server_name dominio.com www.dominio.com;   # antes: _
    ...
```

Dejá `default_server`: así la IP sigue respondiendo (útil como respaldo y para
los healthchecks). Los `location` no cambian.

```bash
nginx -t && systemctl reload nginx
curl -sS -o /dev/null -w "%{http_code}\n" -H "Host: dominio.com" http://127.0.0.1/
```

Debe dar `200`. Si da otro sitio, revisá que no quede
`/etc/nginx/sites-enabled/default` activo.

### 11.4 Certificado (Let's Encrypt)

```bash
apt install -y certbot python3-certbot-nginx

certbot --nginx \
  -d dominio.com -d www.dominio.com \
  --redirect --agree-tos --no-eff-email \
  -m admin@dominio.com
```

Qué hace:

- Obtiene el certificado por HTTP-01 (por eso el 80 tiene que estar abierto).
- **Edita el archivo de nginx** agregando el bloque `listen 443 ssl` y los paths
  del certificado.
- `--redirect` agrega el `return 301 https://...` desde HTTP.

Verificar que quedó:

```bash
nginx -T 2>/dev/null | grep -E 'listen 443|ssl_certificate |server_name'
```

### 11.5 Cambios en `.env` (obligatorios)

Ahora el sitio es HTTPS, así que las cookies vuelven a ser `Secure` y CORS debe
incluir el dominio:

```bash
cd /opt/sarh
sed -i 's/^AUTH_REFRESH_COOKIE_SECURE=.*/AUTH_REFRESH_COOKIE_SECURE=true/' .env
sed -i 's#^CORS_ALLOWED_ORIGINS=.*#CORS_ALLOWED_ORIGINS=https://dominio.com,https://www.dominio.com#' .env
grep -E 'AUTH_REFRESH_COOKIE_SECURE|CORS_ALLOWED_ORIGINS' .env
```

```bash
docker compose up -d --force-recreate backend
```

Durante la transición (si alguien sigue entrando por IP), podés listar ambos:

```properties
CORS_ALLOWED_ORIGINS=http://77.216.150.207,https://dominio.com,https://www.dominio.com
```

> Si no cambiás `AUTH_REFRESH_COOKIE_SECURE=true` no pasa nada malo: la cookie
> sigue funcionando por HTTP y por HTTPS. Pero pierdes la protección de que el
> navegador no la envíe por canales inseguros.

### 11.6 Verificación

```bash
# 1. HTTP redirige a HTTPS
curl -sSI http://dominio.com | grep -E 'HTTP/|location'

# 2. HTTPS responde
curl -sS -o /dev/null -w "site https : %{http_code}\n" https://dominio.com/

# 3. API por HTTPS (debe seguir dando 204)
curl -sS -o /dev/null -w "csrf https : %{http_code}\n" https://dominio.com/api/auth/csrf

# 4. Certificado: emisor, fechas y nombre
openssl s_client -connect dominio.com:443 -servername dominio.com </dev/null 2>/dev/null \
  | openssl x509 -noout -issuer -dates -subject

# 5. Cadena completa (sin errores)
curl -sS -o /dev/null -w "%{http_code}\n" --tlsv1.2 https://dominio.com/
```

En el navegador: candado verde, login, y en DevTools → Cookies el
`refreshToken` debe tener ahora **`Secure` marcado** y `Path=/api/auth`.

### 11.7 Renovación automática

Certbot instala un timer de systemd. Confirmar:

```bash
systemctl list-timers | grep certbot
certbot renew --dry-run
```

El `--dry-run` simula la renovación sin consumir cuota. Si falla, el certificado
vence a los 90 días y el sitio queda con error de TLS.

### 11.8 Opcional: forzar el dominio sobre la IP

Si querés que la IP redirija al dominio, agregá un bloque **antes** del server
existente:

```nginx
server {
    listen 80;
    server_name 77.216.150.207;
    return 301 https://dominio.com$request_uri;
}
```

Cuidado: si ese bloque queda como `default_server`, certbot puede fallar la
validación. Dejá el `default_server` en el bloque del dominio.

### 11.9 Opcional: canonicalizar `www`

Para que `www.dominio.com` redirija a `dominio.com` (o al revés):

```nginx
server {
    listen 443 ssl;
    server_name www.dominio.com;

    ssl_certificate     /etc/letsencrypt/live/dominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/dominio.com/privkey.pem;

    return 301 https://dominio.com$request_uri;
}
```

### 11.10 Si usás Cloudflare

- El dominio debe estar en modo **DNS only (nube gris)** mientras corre
  `certbot`, o la validación HTTP-01 falla.
- Si activás el proxy (nube naranja), el modo SSL/TLS debe ser
  **Full (strict)**. Con **Flexible** el origen redirige a HTTPS y Cloudflare
  vuelve a pedir por HTTP → *redirect loop*.
- Con proxy activo, renová con DNS-01 o usá un **Origin Certificate** de
  Cloudflare en lugar de Let's Encrypt.

### 11.11 Mientras no tengas dominio: `sslip.io`

`sslip.io` resuelve cualquier nombre con la IP embebida, sin registrar nada:

```
77-216-150-207.sslip.io  ->  77.216.150.207
```

Sirve para probar HTTPS desde ya:

```bash
sed -i 's/^    server_name .*/    server_name 77-216-150-207.sslip.io;/' \
  /etc/nginx/sites-available/sarh.conf
nginx -t && systemctl reload nginx
certbot --nginx -d 77-216-150-207.sslip.io --redirect --agree-tos --no-eff-email -m admin@dominio.com
```

Cuando llegue el dominio real, repetí 11.3 a 11.5 con el nombre nuevo. Podés
borrar el certificado temporal con `certbot delete --cert-name 77-216-150-207.sslip.io`.

---

## 12. Troubleshooting

| Síntoma | Causa | Solución |
|---|---|---|
| `502 Bad Gateway` en todo | El upstream del `location` está caído | `docker compose ps`; levantar el servicio; revisar que el puerto coincida con el `proxy_pass` |
| `403` en `/api/auth/csrf` y `/api/auth/log-in` | `proxy_pass` sin barra final: el backend recibe `/api/...` | `proxy_pass http://127.0.0.1:8081/;` + `nginx -t && systemctl reload nginx` |
| `403` solo en POST, `204` en GET | Falta el token CSRF en el POST | El frontend debe hacer `GET /api/auth/csrf` antes y mandar `X-XSRF-TOKEN` |
| `401`/`denied` al hacer `docker compose pull` | Falta `docker login ghcr.io` | Repetir sección 2 |
| Página en blanco, HTTP 200 | El servidor sirve un `index.html` viejo con un bundle que no existe | `docker compose pull && up -d`; verificar hash con `curl -s http://IP/ \| grep assets/index`; recargar con caché limpia |
| Login OK pero la sesión se pierde al recargar | Cookie `refreshToken` con `Path=/auth` o `Secure` sobre HTTP | `proxy_cookie_path /auth /api/auth` + `AUTH_REFRESH_COOKIE_SECURE=false` |
| `413 Request Entity Too Large` | `client_max_body_size` en 1m | `client_max_body_size 25m;` en nginx (host **y** contenedor) |
| `port is already allocated` | Dos servicios mapean el mismo puerto de host | Un puerto por servicio: frontend 8080, backend 8081 |
| Backend reinicia en loop | Falta una variable sin default en `.env` | `docker compose logs --tail=100 backend`; completar `JWT_*` y `MAIL_*` |
| Postgres unhealthy / backend no conecta | `POSTGRES_*` y `PG_*` desalineados, o `PG_HOST=localhost` | Ambos juegos iguales y `PG_HOST=postgres` |
| `database files are incompatible` | Cambió la versión mayor de Postgres con volumen existente | Volver a la versión original o dump/restore |
| Assets con 200 `text/html` | El SPA fallback tapa los 404 | `location /assets/ { try_files $uri =404; }` en el nginx del contenedor |
| Deploy de Actions “exitoso” pero el sitio no cambia | El workflow solo publica la imagen, no despliega | Configurar el job `deploy` y sus secrets |
| El dominio muestra otro sitio o el default de nginx | Hay otro `server` con `default_server` en `sites-enabled` | `nginx -T \| grep default_server`; eliminar `sites-enabled/default` |
| `certbot` falla con `Timeout during connect` | El DNS no apunta al VPS o el 80 está bloqueado | `dig +short dominio.com`; `ufw allow 80/tcp`; reintentar |
| `NET::ERR_CERT_AUTHORITY_INVALID` o cert de otro dominio | El certificado se emitió para otro nombre, o el DNS cambió después | `openssl s_client -connect ... \| openssl x509 -noout -subject`; reemitir con `certbot --nginx -d ...` |
| Redirect loop infinito (`ERR_TOO_MANY_REDIRECTS`) | Cloudflare en modo Flexible, o dos `return 301` en cascada | Modo **Full (strict)**; revisar `nginx -T \| grep -c 'return 301'` |
| El sitio anda por HTTPS pero la sesión no persiste | Frontend y API en esquemas distintos, o `Secure` con HTTP | Servir todo por HTTPS; `AUTH_REFRESH_COOKIE_SECURE=true` solo con HTTPS; CORS con `https://` |

---

## 13. Checklist final

- [ ] Docker y compose v2 instalados.
- [ ] `ufw` con 22 y 80 abiertos.
- [ ] `docker login ghcr.io` con PAT `read:packages`.
- [ ] `/opt/sarh/.env` con `chmod 600` y todas las variables sin default completas.
- [ ] `docker compose config -q` pasa.
- [ ] Postgres `Up (healthy)`.
- [ ] Backend `Up` sin reinicios en loop.
- [ ] Frontend `Up` en `127.0.0.1:8080`.
- [ ] nginx `-t` OK y `nginx -T` muestra `/api/` con barra final.
- [ ] `/api/auth/csrf` público devuelve `204` + `X-XSRF-TOKEN`.
- [ ] Login y `F5` mantienen la sesión.
- [ ] `index.html` con `no-store`; assets con `immutable`; asset inexistente `404`.
- [ ] Backup de Postgres probado (dump + restore en una base de prueba).
- [ ] Secrets de Actions configurados y un push de prueba dispara el deploy.

Con dominio (sección 11):

- [ ] Registros `A` (o `CNAME` para `www`) resuelven a la IP: `dig +short`.
- [ ] `server_name` con el dominio y nginx recargado.
- [ ] Certificado emitido y `openssl s_client` muestra el dominio correcto.
- [ ] `certbot renew --dry-run` pasa.
- [ ] `AUTH_REFRESH_COOKIE_SECURE=true` y `CORS_ALLOWED_ORIGINS` con `https://`.
- [ ] HTTP redirige a HTTPS y la cookie `refreshToken` aparece con `Secure`.
