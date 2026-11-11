# Portafolio Freelance CLI

Sistema de consola interactiva desarrollado en Node.js y MongoDB para la gestión integral del ciclo de vida de proyectos freelance. Permite administrar clientes, propuestas, contratos, entregables y finanzas con transacciones atómicas ACID.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

---

## Tecnologías utilizadas

Este proyecto fue desarrollado utilizando las siguientes tecnologías:

- **Lenguaje principal:** JavaScript (ES Modules)
- **Entorno de ejecución:** Node.js v20+
- **Base de datos:** MongoDB (Driver Oficial v7.5)
- **Interfaz CLI:** Chalk, Boxen, CLI-Table3, Figlet, Gradient-string, Ora, @clack/prompts
- **Validación:** Validator.js
- **Manejo de fechas:** Day.js
- **Variables de entorno:** dotenv
- **Control de versiones:** Git y GitHub

---

# Cómo montar el proyecto

## Requisitos previos

Antes de instalar el proyecto, asegúrate de tener instaladas las siguientes herramientas:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) versión `20.19.0` o superior
- Instancia local o remota de [MongoDB](https://www.mongodb.com/) con soporte para Replica Sets (requerido para transacciones ACID)
- [Visual Studio Code](https://code.visualstudio.com/) u otro editor de código

Puedes comprobar las versiones instaladas con los siguientes comandos:

```bash
git --version
node --version
npm --version
```

## 1. Clonar el repositorio

```bash
git clone https://github.com/Joguisam-gt/Portafolio-Freelance-CLI.git
```

## 2. Entrar a la carpeta del proyecto

```bash
cd Portafolio-Freelance-CLI
```

## 3. Instalar las dependencias

```bash
npm install
```

## 4. Configurar las variables de entorno

Crea un archivo llamado `.env` en la raíz del proyecto.

Puedes tomar como referencia el archivo `.env.example`:

```bash
cp .env.example .env
```

Ejemplo de configuración:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/?directConnection=true
DB_NAME=portafolio_freelance
```

> No compartas contraseñas, tokens ni claves privadas en GitHub.

## 5. Ejecutar el proyecto

Para iniciar el proyecto:

```bash
npm start
```

Para iniciar en modo desarrollo con recarga automática:

```bash
npm run dev
```

El sistema mostrará el menú principal en la terminal.

---

# Estructura del proyecto

```text
Portafolio-Freelance-CLI/
├── src/
│   ├── config/
│   │   ├── db.js               # Singleton de conexión a MongoDB
│   │   └── dbSchemas.js        # Esquemas $jsonSchema para validación en MongoDB
│   ├── menus/
│   │   ├── mainMenu.js         # Menú principal de selección de rol
│   │   ├── clientMenu.js       # Menú interactivo del cliente
│   │   └── freelanceMenu.js    # Menú interactivo del freelancer
│   ├── models/
│   │   ├── Client.js           # Modelo de dominio del cliente
│   │   ├── Contract.js         # Modelo de dominio del contrato
│   │   ├── Deliverable.js      # Modelo de dominio del entregable
│   │   ├── Project.js          # Modelo de dominio del proyecto
│   │   ├── Proposal.js         # Modelo de dominio de la propuesta
│   │   └── Transaction.js      # Modelo de dominio de la transacción financiera
│   ├── repositories/
│   │   ├── clientRepository.js    # Acceso a datos de clientes
│   │   ├── financeRepository.js   # Acceso a datos financieros
│   │   ├── projectRepository.js   # Acceso a datos de proyectos
│   │   └── proposalRepository.js  # Acceso a datos de propuestas
│   ├── services/
│   │   ├── clientService.js       # Lógica de negocio de clientes
│   │   ├── financeService.js      # Lógica de negocio financiera
│   │   ├── projectService.js      # Lógica de negocio de proyectos
│   │   └── proposalService.js     # Lógica de negocio de propuestas
│   └── utils/
│       ├── idGenerator.js      # Generador de IDs secuenciales
│       ├── ui.js               # Utilidades visuales de consola
│       └── validators.js       # Validaciones y sanitización de entradas
├── index.js                    # Punto de entrada de la aplicación
├── .env.example                # Ejemplo de variables de entorno
├── .gitignore                  # Archivos ignorados por Git
├── package.json                # Dependencias y comandos
└── README.md                   # Documentación principal
```

## Descripción de carpetas importantes

| Carpeta | Descripción |
|---|---|
| `src/config/` | Configuración de la conexión a MongoDB y esquemas de validación. |
| `src/menus/` | Menús interactivos de consola por rol de usuario. |
| `src/models/` | Modelos de dominio con validaciones y serialización. |
| `src/repositories/` | Capa de acceso a datos y consultas a MongoDB. |
| `src/services/` | Lógica de negocio e integración entre repositorios. |
| `src/utils/` | Funciones auxiliares de validación, generación de IDs e interfaz. |

---

# Documentación del proyecto

## Descripción general

Portafolio Freelance CLI es una aplicación de consola interactiva que permite a un freelancer gestionar de forma integral sus proyectos: desde el registro de clientes y la creación de propuestas comerciales, hasta la firma de contratos, el seguimiento de entregables y el control financiero de pagos e ingresos. Los clientes también tienen acceso a su propio panel para revisar el estado de sus proyectos y propuestas.

## Objetivo general

Desarrollar una aplicación CLI en Node.js que centralice la gestión del ciclo de vida completo de proyectos freelance, garantizando integridad de datos mediante validaciones en capas y transacciones atómicas ACID.

## Objetivos específicos

- Implementar un sistema de autenticación diferenciado por rol (Freelancer y Cliente).
- Gestionar el flujo completo: propuesta → contrato → proyecto → entregables → cobro.
- Garantizar la integridad referencial y unicidad de datos mediante esquemas MongoDB y transacciones ACID.
- Proporcionar una interfaz de consola intuitiva con visualización de tablas, barras de progreso y spinners.
- Registrar el historial de avances de cada proyecto con bitácora de logs.

## Funcionalidades

El sistema permite realizar las siguientes acciones:

- Registrar e iniciar sesión como Freelancer o Cliente.
- Gestionar clientes: registro, consulta y actualización de datos.
- Crear, consultar y cambiar el estado de propuestas comerciales.
- Convertir una propuesta aceptada en proyecto activo mediante transacción ACID.
- Registrar y dar seguimiento a contratos vinculados a proyectos.
- Actualizar el avance de proyectos con bitácora de logs.
- Gestionar entregables por proyecto con fechas de vencimiento y estados.
- Registrar ingresos y egresos financieros con códigos de referencia únicos.
- Consultar el balance financiero acumulado por cliente.

## Usuarios del sistema

| Tipo de usuario | Permisos |
|---|---|
| Freelancer | Acceso total: gestión de clientes, propuestas, contratos, proyectos, entregables y finanzas. |
| Cliente | Acceso limitado: consulta de sus propuestas, proyectos y entregables propios. |

## Flujo principal

1. El sistema inicia y conecta con MongoDB.
2. El usuario selecciona su rol: Freelancer o Cliente.
3. El Freelancer accede directamente al menú de gestión.
4. El Cliente inicia sesión con su correo y contraseña.
5. Ambos roles acceden a las funcionalidades disponibles según su perfil.
6. Al salir, la conexión con MongoDB se cierra correctamente.

## Arquitectura

El proyecto utiliza una arquitectura en capas:

- Los **menús** manejan la interacción con el usuario en consola.
- Los **servicios** contienen la lógica de negocio y coordinan repositorios.
- Los **repositorios** encapsulan todas las consultas y escrituras a MongoDB.
- Los **modelos** definen la estructura de dominio y la serialización de documentos.
- El **singleton Database** administra la conexión única y la inicialización de esquemas.

## Modelo de datos

### Tabla: `clients`

| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | STRING | ID secuencial (ej: C-001). |
| `name` | STRING | Nombre completo del cliente. |
| `email` | STRING | Correo electrónico (único). |
| `password` | STRING | Contraseña de acceso. |
| `phone` | STRING | Teléfono de contacto (opcional). |
| `createdAt` | DATE | Fecha de registro. |

### Tabla: `proposals`

| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | ObjectId | Identificador único de MongoDB. |
| `clientId` | STRING/ObjectId | Referencia al cliente. |
| `title` | STRING | Título de la propuesta. |
| `description` | STRING | Descripción del alcance. |
| `price` | NUMBER | Precio cotizado. |
| `status` | STRING | Estado: pendiente, aceptada, rechazada. |
| `deadline` | DATE | Fecha límite de la propuesta. |
| `createdAt` | DATE | Fecha de creación. |

### Tabla: `projects`

| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | STRING | ID secuencial (ej: A-001). |
| `name` | STRING | Nombre del proyecto. |
| `clientId` | STRING/ObjectId | Referencia al cliente. |
| `contractId` | STRING/ObjectId | Referencia al contrato (opcional). |
| `budget` | NUMBER | Presupuesto aprobado. |
| `status` | STRING | Estado: activo, pausado, finalizado, cancelado. |
| `progress` | NUMBER | Porcentaje de avance (0–100). |
| `logs` | ARRAY | Historial de avances con nota, porcentaje y fecha. |
| `createdAt` | DATE | Fecha de creación. |
| `updatedAt` | DATE | Fecha de última actualización. |

### Tabla: `finances`

| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | STRING | Código de referencia (único). |
| `projectId` | STRING/ObjectId | Referencia al proyecto. |
| `clientId` | STRING/ObjectId | Referencia al cliente. |
| `type` | STRING | Tipo: ingreso o egreso. |
| `amount` | NUMBER | Monto de la transacción. |
| `referenceCode` | STRING | Código de comprobante bancario. |
| `description` | STRING | Descripción del movimiento. |
| `createdAt` | DATE | Fecha del movimiento. |

## Comandos disponibles

| Comando | Descripción |
|---|---|
| `npm install` | Instala las dependencias. |
| `npm start` | Inicia la aplicación. |
| `npm run dev` | Inicia en modo desarrollo con recarga automática. |

## Convenciones de código

- Variables y funciones en `camelCase`.
- Clases en `PascalCase`.
- Funciones pequeñas con una sola responsabilidad.
- Cada bloque de código documentado con un comentario breve.
- Sin emojis dentro del código fuente.

## Convención de commits

```text
feat: agregar registro de clientes
fix: corregir validacion de email en login
docs: actualizar documentacion del README
style: corregir estilos de tabla en consola
refactor: optimizar consulta de duplicados en clientService
test: agregar pruebas de idGenerator
```

## Despliegue

El proyecto se ejecuta localmente como aplicación de consola.

- **Repositorio:** https://github.com/Joguisam-gt/Portafolio-Freelance-CLI
- **Archivos del curso (SCRUM y Video):** https://drive.google.com/drive/folders/11XjrEtQX_7wC2tgMcbCyOIgbI2-e2TeO?usp=drive_link

## Problemas conocidos

- Las contraseñas se almacenan en texto plano. Se recomienda implementar hashing con bcrypt en una versión futura.
- El generador de IDs secuenciales no es atómico bajo concurrencia alta; para producción se recomienda usar una colección de contadores con operaciones atómicas.
- Los menús no implementan paginación; con colecciones muy grandes la tabla puede desbordar la terminal.

## Mejoras futuras

- Implementar hashing de contraseñas con bcrypt.
- Agregar paginación en la visualización de listas.
- Implementar exportación de reportes financieros a CSV o PDF.
- Agregar pruebas automatizadas con Vitest o Jest.

## Cómo contribuir

1. Crea un fork del repositorio.
2. Crea una nueva rama:

```bash
git checkout -b feature/nombre-funcionalidad
```

3. Realiza los cambios.
4. Guarda los cambios:

```bash
git add .
git commit -m "feat: agregar nueva funcionalidad"
```

5. Envía la rama a GitHub:

```bash
git push origin feature/nombre-funcionalidad
```

6. Crea un Pull Request.

## Autor

- **GitHub:** https://github.com/Joguisam-gt

## Licencia

Este proyecto fue desarrollado con fines educativos.

---

## Lista de verificación antes de entregar

- [ ] El nombre y la descripción del proyecto están completos.
- [ ] Las tecnologías utilizadas están actualizadas.
- [ ] Las instrucciones de instalación funcionan.
- [ ] Las variables de entorno están documentadas.
- [ ] La estructura corresponde al proyecto real.
- [ ] Las funcionalidades están descritas.
- [ ] La base de datos está documentada.
- [ ] Las pruebas se pueden ejecutar.
- [ ] Los enlaces funcionan.
- [ ] No se incluyeron contraseñas, tokens ni datos privados.
- [ ] Los datos del autor están completos.
