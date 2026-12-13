# Despliegue en Contabo

Los workflows de GitHub Actions construyen y publican las imágenes en GHCR,
pero el servidor es quien debe bajarlas y recrear los contenedores. El workflow
`ci-cd.yml` incluye un job `deploy` que hace eso por SSH si están configurados
los secrets.

## Secrets y variables en GitHub

En `Settings > Secrets and variables > Actions`:

| Tipo | Nombre | Ejemplo / uso |
|------|--------|----------------|
| Secret | `CONTABO_HOST` | IP o dominio del servidor |
| Secret | `CONTABO_USER` | usuario SSH (ej. `root` o `ggames`) |
| Secret | `CONTABO_SSH_KEY` | clave privada SSH (sin passphrase) |
| Secret | `CONTABO_DEPLOY_PATH` | directorio del compose del frontend (ej. `/opt/sarh`) |
| Secret | `CONTABO_BACKEND_PATH` | directorio del compose del backend (ej. `/opt/sarh/backend`) |
| Secret | `GHCR_USER` | usuario de GitHub (`ggames`) |
| Secret | `GHCR_TOKEN` | PAT con permiso `read:packages` |
| Variable | `BACKEND_URL` | URL interna del backend para el nginx del contenedor (ej. `http://backend:8080`) |

Si `CONTABO_HOST` no está definido, el job `deploy` se omite y no rompe el
workflow.

## Login de GHCR en el servidor (una sola vez)

Las imágenes son privadas, así que el servidor necesita autenticarse:

```bash
echo "<PAT_con_read:packages>" | docker login ghcr.io -u ggames --password-stdin
```

## Frontend

El contenedor expone el puerto 80. En el compose del servidor:

```yaml
services:
  frontend:
    image: ghcr.io/ggames/sarh-frontend:latest
    container_name: sarh-frontend
    restart: unless-stopped
    ports:
      - "127.0.0.1:8081:80"
    environment:
      # Solo se usa si el nginx del contenedor maneja /api.
      # Debe ser accesible desde el contenedor.
      - BACKEND_URL=http://backend:8080
    networks:
      - sarh-net
```

El nginx del host debe apuntar a `127.0.0.1:8081` (ver
`deploy/nginx-host.conf.example`).

> `BACKEND_URL` debe ser un host que resuelva desde el contenedor. Si el nginx
> del host ya maneja `/api` (como en el ejemplo), podés dejar el valor por
> defecto; el proxy interno del contenedor no se usa.

## Backend

El compose del repo `sarh-hexagonal-final` ya usa la imagen publicada:

```yaml
  app:
    image: ghcr.io/ggames/sarh-backend:latest
```

Necesita un `.env` con, como mínimo:

```properties
POSTGRES_DB=humanresource
POSTGRES_USER=postgres
POSTGRES_PASSWORD=cambiar
PG_HOST=db
PG_PORT=5432
PG_NAME=humanresource
PG_USERNAME=postgres
PG_PASSWORD=cambiar

JWT_SECRET_KEY=cambiar
JWT_USER_GENERATOR=cambiar
JWT_EXPIRATION=3600000
JWT_REFRESH_EXPIRATION=604800000

MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_USERNAME=cambiar
MAIL_PASSWORD=cambiar
MAIL_FROM=cambiar

# El sitio se publica por HTTP: las cookies Secure no se guardan.
AUTH_REFRESH_COOKIE_SECURE=false
AUTH_REFRESH_COOKIE_SAME_SITE=Lax

CORS_ALLOWED_ORIGINS=http://77.216.150.207
```

> Si publicás el sitio por HTTPS, dejá `AUTH_REFRESH_COOKIE_SECURE=true`.

## nginx del host

```bash
sudo cp deploy/nginx-host.conf.example /etc/nginx/sites-available/sarh.conf
sudo ln -s /etc/nginx/sites-available/sarh.conf /etc/nginx/sites-enabled/sarh.conf
sudo nginx -t
sudo systemctl reload nginx
```

## Actualizar el servidor

```bash
cd /opt/sarh
docker compose pull
docker compose up -d --remove-orphans
docker image prune -f
```

## Verificación

```bash
# Debe aparecer un hash nuevo, distinto de index-DM_tIXS_.js
curl -s http://77.216.150.207/ | grep assets/index

# Debe devolver 204/200 con header X-XSRF-TOKEN (no 403)
curl -i http://77.216.150.207/api/auth/csrf

# Un asset inexistente debe dar 404, no 200 text/html
curl -s -o /dev/null -w "%{http_code} %{content_type}\n" \
  http://77.216.150.207/assets/no-existe.js
```
