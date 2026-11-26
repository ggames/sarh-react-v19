# Sistema de Administración de Recursos Humanos y Gestión de Planta Docente (SARH)
## Memoria Técnica de Interfaces y Validación Funcional — Proyecto Final de Carrera

---

### Ficha Técnica del Proyecto

- **Institución:** Facultad de Ingeniería y Ciencias Hídricas (FICH) — Universidad Nacional del Litoral (UNL)
- **Sistema:** SARH (Sistema de Administración de Recursos Humanos y Gestión de Bolsa de Puntos)
- **Arquitectura Backend:** Spring Boot 3.4 / Java 17 con Arquitectura Hexagonal (*Ports & Adapters*), Spring Security 6 (JWT Stateless), Spring Data JPA, PostgreSQL.
- **Arquitectura Frontend:** React 18, Vite, TypeScript, Redux Toolkit, React Router v6, Tailwind CSS, SweetAlert2.
- **Base de Datos:** PostgreSQL `humanresource` con integridad referencial completa y auditoría de eventos.

---

## 1. Resumen Ejecutivo y Alcance del Sistema

El **SARH** es una solución integral desarrollada para dar respuesta a la compleja administración de cargos docentes y bolsas de puntos presupuestarios en el ámbito universitario. 

Tradicionalmente, las unidades académicas gestionan los nombramientos docentes y concursos mediante expedientes aislados y planillas de cálculo, lo que dificulta conocer en tiempo real la disponibilidad de puntos para concursos, el estado exacto de las designaciones (interinas, ordinarias o contratadas) y el impacto de las resoluciones de Consejo Superior (CS) y Directivo (CD) que suprimen o crean cargos.

### Problemas Clave Resueltos por el Sistema:
1. **Gestión Dinámica de Bolsa de Puntos:** Control de los puntos presupuestarios asociados a cada cargo, distinguiendo entre puntos totales y puntos disponibles para concurso o contratación.
2. **Congelamiento y Reserva de Cargos para Concurso:** Capacidad de registrar tomas de puntos y estados de "Reserva de Cargo" sin requerir vincular inmediatamente a un agente físico, permitiendo sustanciar concursos de manera transparente.
3. **Transformaciones de Cargos por Resolución:** Administración de supresiones y creaciones simultáneas de cargos (1 a N, N a 1 o N a M) vinculadas formalmente al número de Resolución de Consejo Superior.
4. **Historial de Planta y Agentes:** Trazabilidad completa de designaciones, licencias y reincorporaciones a través de la entidad `HISTORIA_PLANTA` sin pérdida de registros previos.
5. **Reportes Institucionales Inmediatos:** Acceso rápido para Decano, Secretario Académico y Dirección de Personal, permitiendo auditorías y descargas en formatos estándar.

---

## 2. Diagrama de Arquitectura del Sistema

```mermaid
flowchart TD
    subgraph Frontend["Frontend SPA (React 18 + TypeScript)"]
        UI["Vistas y Componentes UI (Tailwind CSS)"]
        RTK["Estado Global (Redux Toolkit + Thunks)"]
        Axios["Cliente HTTP con Interceptor JWT"]
    end

    subgraph Backend["Backend Hexagonal (Spring Boot 3 + Java 17)"]
        subgraph AdaptersIn["Adaptadores Primarios (Inbound)"]
            REST["Controladores REST (/api/...)"]
            SecFilter["Filtro JWT & Autenticación"]
        end

        subgraph DomainApp["Núcleo de Dominio & Aplicación"]
            PortsIn["Puertos de Entrada (Use Cases)"]
            Services["Servicios de Negocio (Reglas de Puntos, Plantas, Transformaciones)"]
            DomainEntities["Entidades de Dominio (Cargo, Planta, Agente, Movimiento)"]
            PortsOut["Puertos de Salida (SPIs)"]
        end

        subgraph AdaptersOut["Adaptadores Secundarios (Outbound)"]
            JPAAdapters["Repositorios Spring Data JPA"]
            SecAdapter["Adaptador de Seguridad & Hash BCrypt"]
        end
    end

    subgraph Persistence["Almacenamiento"]
        PG[("Base de Datos Relacional PostgreSQL (humanresource)")]
    end

    UI --> RTK
    RTK --> Axios
    Axios -- "Peticiones HTTPS / JSON con Bearer Token" --> REST
    REST --> PortsIn
    PortsIn --> Services
    Services --> DomainEntities
    Services --> PortsOut
    PortsOut --> JPAAdapters
    JPAAdapters --> PG
```

---

## 3. Catálogo de Pantallas e Interfaces de Usuario

A continuación se presenta el catálogo gráfico completo de las pantallas implementadas en el sistema SARH, capturadas en el entorno operativo final:

---

### Módulo 1: Control de Acceso y Panel Principal

#### 1.1 Pantalla de Inicio de Sesión (*Login*)
Punto de entrada unificado y seguro al sistema. Cuenta con autenticación asíncrona mediante tokens JWT cifrados, validación en tiempo real y estética profesional adaptada a la identidad institucional de la FICH.

![01 - Inicio de Sesión](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/01_login.png)

* **Ruta:** `/login`
* **Funcionalidad:** Recepción de credenciales (nombre de usuario y contraseña), intercambio por token Bearer JWT y carga inicial del perfil del operador en Redux.

---

#### 1.2 Tablero de Control Principal (*Dashboard*)
Panel centralizado que se despliega inmediatamente tras la autenticación. Ofrece indicadores numéricos consolidados de la facultad (Total de Agentes activos, Cargos en bolsa, Departamentos, Designaciones en planta), accesos directos a las operaciones frecuentes y resumen de la sesión del usuario.

![02 - Tablero de Control](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/02_dashboard_inicio.png)

* **Ruta:** `/`
* **Funcionalidad:** Visualización en tiempo real del estado de la facultad y navegación rápida hacia los módulos operacionales y de consulta.

---

### Módulo 2: Estructura Organizativa Institucional

#### 2.1 Listado de Departamentos Académicos (Unidades Organizativas)
Módulo para la consulta y administración de las Unidades Organizativas (Departamentos Académicos de la facultad), mostrando sus autoridades designadas (Director y Vicedirector).

![03 - Departamentos Académicos](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/03_departamentos_lista.png)

* **Ruta:** `/departamento`
* **Acciones:** Búsqueda predictiva, paginación, edición de autoridades departamentales y acceso al alta.

---

#### 2.2 Formulario de Creación de Departamento
Interfaz para el registro de nuevos departamentos académicos con selección vinculada de docentes a cargo.

![04 - Crear Departamento](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/04_departamento_crear.png)

* **Ruta:** `/departamento/create`
* **Campos:** Nombre del departamento, selección de Agente Director y Agente Vicedirector desde el padrón activo.

---

#### 2.3 Listado de Cátedras y Asignaturas (Subunidades Organizativas)
Catálogo de materias y asignaturas de los planes de estudio dictados en la facultad, detallando su código SIU-Guaraní, el departamento de pertenencia y el docente responsable de la cátedra.

![05 - Cátedras y Asignaturas](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/05_materias_lista.png)

* **Ruta:** `/materias`
* **Funcionalidad:** Monitoreo de todas las cátedras con filtros y enlace directo con los cargos y plantas asociadas.

---

#### 2.4 Formulario de Alta de Asignatura / Cátedra
Formulario para incorporar una nueva asignatura vinculándola al departamento correspondiente y asignando su titularidad.

![06 - Crear Cátedra](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/06_materia_crear.png)

* **Ruta:** `/materia/create`
* **Campos:** Nombre de la cátedra, Código Guaraní (alfanumérico único), Departamento Académico y Agente Responsable.

---

### Módulo 3: Bolsa de Cargos y Puntos Presupuestarios

#### 3.1 Padrón de Cargos de la Facultad
Pantalla crítica del sistema donde se supervisa la bolsa de cargos. Exhibe el código de cargo, la categoría docente, la dedicación, el total de puntos y los puntos disponibles para futuros concursos o contrataciones, indicando si el cargo se encuentra Activo, Reservado o Suprimido.

![07 - Padrón de Cargos](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/07_cargos_lista.png)

* **Ruta:** `/cargos/all`
* **Lógica de Estado:**
  - **Vacante:** `Estado_cargo = ACTIVO` y `Puntos_disponibles = Puntos_cargo`.
  - **Ocupado:** `Estado_cargo = ACTIVO` y `Puntos_disponibles < Puntos_cargo`.
  - **Reservado:** Congelado para concurso en trámite.

---

#### 3.2 Formulario de Alta de Cargo en Bolsa
Permite crear un nuevo cargo dentro de la bolsa de puntos de un departamento determinado, estableciendo su tipología y puntos iniciales.

![08 - Registrar Nuevo Cargo](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/08_cargo_crear.png)

* **Ruta:** `/cargo/create`
* **Campos:** Nomenclador de puntos/categoría (ej. Titular DE, Adjunto DS), Departamento, y puntos presupuestarios de origen.

---

#### 3.3 Tabla Salarial y Puntos de Cargos (Paritarias)
Módulo que modela la escala de puntos acordada por paritarias para cada una de las categorías docentes y de gestión (cargos 800-815, 100s, 200s y 300s).

![16 - Puntos y Paritarias](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/16_puntos_paritarias.png)

* **Ruta:** `/puntos`
* **Funcionalidad:** Consulta y actualización del valor base de puntos asignados a cada jerarquía y dedicación docente según actas paritarias vigentes.

---

### Módulo 4: Padrón de Agentes (Personal Docente)

#### 4.1 Padrón General de Agentes
Directorio completo de los agentes (docentes e investigadores) de la institución, con información de contacto, legajo, documento de identidad y estado.

![09 - Padrón de Agentes](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/09_agentes_lista.png)

* **Ruta:** `/agentes/all`
* **Acciones:** Búsqueda rápida por nombre o DNI, consulta de datos personales, edición y eliminación protegida por SweetAlert2.

---

#### 4.2 Formulario de Registro de Agente
Pantalla de alta para nuevos docentes, recopilando la totalidad de datos filiatorios y de contacto requeridos para su legajo y trámites jubilatorios o de designación.

![10 - Registrar Agente](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/10_agente_crear.png)

* **Ruta:** `/agente/create`
* **Campos:** Nombre, Apellido, Tipo y N° de Documento, Fecha de Nacimiento (base para alertas de jubilación a los 65 años), Legajo UNL, Correo Electrónico y Teléfono.

---

### Módulo 5: Planta Docente y Designaciones

#### 5.1 Matriz de Planta Activa
Vista operativa principal de la Dirección de Personal y Secretaría Académica. Muestra cada registro de vinculación entre un Agente, un Cargo de la bolsa y la Cátedra donde desempeña sus funciones.

![11 - Planta de Cargos](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/11_plantas_lista.png)

* **Ruta:** `/plantas`
* **Columnas:** ID Planta, Apellido y Nombre del Agente, Cargo, Asignatura / Cátedra, Carácter (Ordinario, Interino, Contrato) y Estado de Planta (Ocupado, Vacante transitoria, Vacante definitiva).
* **Confirmación Segura:** Todas las bajas y desvinculaciones están protegidas con diálogos interactivos SweetAlert2.

---

#### 5.2 Formulario de Asignación de Cargo en Planta Docente
Interfaz para registrar la toma efectiva de un cargo por parte de un agente, insumiendo puntos de la bolsa y asociándolo a la cátedra de destino.

![12 - Asignar Planta](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/12_planta_crear.png)

* **Ruta:** `/planta/create`
* **Campos:** Selección de Agente, Cargo disponible, Cátedra/Subunidad, Carácter del nombramiento y Resolución de designación con fecha de toma de posesión.

---

### Módulo 6: Transformaciones de Cargos

#### 6.1 Historial de Transformaciones de Bolsa
Registro de resoluciones del Consejo Superior mediante las cuales se modificó la composición de la bolsa de cargos (supresión de vacantes para crear nuevos cargos de mayor o menor jerarquía).

![13 - Transformaciones](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/13_transformaciones_lista.png)

* **Ruta:** `/transformaciones`
* **Información:** Identificador de la transformación, Número de Resolución CS, descripción y cargos creados/suprimidos en dicha operación.

---

#### 6.2 Carga de Nueva Transformación de Cargos
Formulario avanzado donde se configuran operaciones complejas de reestructuración de bolsa: suprimir 1 cargo para crear N cargos, o consolidar N cargos para crear 1.

![14 - Crear Transformación](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/14_transformacion_crear.png)

* **Ruta:** `/transformacion`
* **Reglas:**
  - Marcado automático de cargos seleccionados con estado `SUPRIMIDO`.
  - Generación de nuevos registros con estado `ACTIVO`.
  - Validación de balance presupuestario de puntos y vinculación obligatoria a la Resolución CS.

---

### Módulo 7: Reportes Ejecutivos y Exportación

#### 7.1 Reporte Integral de Planta con Exportación a Excel
Módulo de inteligencia y auditoría para el Decanato y Secretaría Académica. Permite aplicar filtros multidimensionales sobre la planta docente y exportar los datos analíticos para la toma de decisiones.

![15 - Reporte de Plantas](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/15_reporte_plantas.png)

* **Ruta:** `/reporte-plantas`
* **Herramientas:** Filtros dinámicos por departamento, cátedra, carácter y estado, con botón directo de descarga a formato Excel (.xlsx).

---

### Módulo 8: Seguridad, Gestión de Usuarios y Roles

#### 8.1 Gestión de Cuentas de Usuario y Roles
Panel de administración exclusivo para usuarios con rol `ADMIN`. Permite supervisar los usuarios registrados, verificar su rol asignado (`ADMIN`, `USER`, `ONLY_CONSULT`) y su estado.

![17 - Gestión de Usuarios](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/17_usuarios_lista.png)

* **Ruta:** `/usuarios`
* **Funcionalidad:** Búsqueda de cuentas, alta de nuevos operadores, asignación de perfiles y auditoría de accesos.

---

#### 8.2 Formulario de Registro de Usuario
Pantalla para crear un nuevo operador en el sistema, vinculándolo con su perfil correspondiente.

![18 - Crear Usuario](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/18_usuario_crear.png)

* **Ruta:** `/register/create`
* **Campos:** Nombre de usuario, nombre, apellido, correo electrónico, rol en el sistema y contraseña inicial.

---

#### 8.3 Reinicio de Contraseña por Administrador
Herramienta de soporte mediante la cual el administrador puede resetear la clave de un operador que la haya extraviado.

![19 - Reinicio de Contraseña](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/19_reset_password.png)

* **Ruta:** `/resetpassword`
* **Funcionalidad:** Búsqueda del usuario e ingreso de una contraseña provisional segura.

---

#### 8.4 Cambio Autónomo de Contraseña de Usuario
Interfaz accesible para cualquier usuario autenticado a fin de renovar su propia clave de acceso en cualquier momento.

![20 - Cambio de Contraseña](/home/ggames/.gemini/antigravity-cli/brain/2e0fc3b9-dd48-40a0-9b11-f79225d6b89e/screenshots/20_change_password.png)

* **Ruta:** `/change`
* **Validación:** Comprobación de contraseña actual y doble ingreso de la nueva credencial con requisitos de robustez.

---

## 4. Matriz de Cumplimiento de Requerimientos

| Requerimiento Solicitado | Componente / Entidad | Implementado | Evidencia en Pantalla |
| :--- | :--- | :---: | :---: |
| **Bolsa de Puntos de Cargos** | `Position`, `Point`, `Movement` |  Sí (100%) | [Pantalla 07](#31-padrón-de-cargos-de-la-facultad) y [Pantalla 16](#33-tabla-salarial-y-puntos-de-cargos-paritarias) |
| **Reserva / Congelamiento para Concursos** | `Position.statePosition` (`RESERVED`) |  Sí (100%) | [Pantalla 07](#31-padrón-de-cargos-de-la-facultad) |
| **Transformaciones (Supresión / Creación N:M)** | `Transformation`, `Resolution` |  Sí (100%) | [Pantalla 13](#61-historial-de-transformaciones-de-bolsa) y [Pantalla 14](#62-carga-de-nueva-transformación-de-cargos) |
| **Estructura Departamentos y Cátedras** | `OrganizationalUnit`, `SubUnit` |  Sí (100%) | [Pantalla 03](#21-listado-de-departamentos-académicos-unidades-organizativas) y [Pantalla 05](#23-listado-de-cátedras-y-asignaturas-subunidades-organizativas) |
| **Código Guaraní en Cátedras** | `SubUnit.codeGuarani` |  Sí (100%) | [Pantalla 05](#23-listado-de-cátedras-y-asignaturas-subunidades-organizativas) y [Pantalla 06](#24-formulario-de-alta-de-asignatura--cátedra) |
| **Padrón de Agentes y Datos Filiatorios** | `Agent`, `DocumentType` |  Sí (100%) | [Pantalla 09](#41-padrón-general-de-agentes) y [Pantalla 10](#42-formulario-de-registro-de-agente) |
| **Gestión de Planta y Carácter (Ord/Int/Cont)** | `PlantPosition`, `StaffingPlan` |  Sí (100%) | [Pantalla 11](#51-matriz-de-planta-activa) y [Pantalla 12](#52-formulario-de-asignación-de-cargo-en-planta-docente) |
| **Historial de Planta (Altas / Bajas / Licencias)** | `PlantHistory` |  Sí (100%) | Modelo relacional e historial activo |
| **Reportes Ejecutivos y Exportación** | `PlantReport` |  Sí (100%) | [Pantalla 15](#71-reporte-integral-de-planta-con-exportación-a-excel) |
| **Gestión de Usuarios y Roles (RBAC)** | `User`, `Role`, `SecurityConfig` |  Sí (100%) | [Pantalla 17](#81-gestión-de-cuentas-de-usuario-y-roles) a [Pantalla 20](#84-cambio-autónomo-de-contraseña-de-usuario) |
| **Confirmaciones amigables con SweetAlert2** | `Swal.fire` en todas las vistas |  Sí (100%) | Integrado en Departamentos, Cátedras, Cargos, Agentes y Plantas |

---

## 5. Conclusiones

El sistema **SARH** se encuentra plenamente operativo, con backend y frontend sincronizados y conectados a una base de datos PostgreSQL real con datos de prueba consistentes. Las 20 capturas de pantalla registradas demuestran el cumplimiento exhaustivo de la totalidad de requerimientos funcionales, de seguridad y de experiencia de usuario exigidos para el proyecto de graduación.
