# Studio 21

Proyecto desarrollado para la materia de **Aplicaciones Web**.

Studio 21 es una tienda de reventa de mercancía original de artistas obtenida mediante donaciones. Cada producto representa una pieza única y contiene información como condición, talla, precio y disponibilidad. Antes de ser publicado, el producto pasa por un proceso de verificación de autenticidad.

## Tecnologías utilizadas

- Java 21
- Spring Boot
- Spring Security
- Thymeleaf
- Spring Data JPA
- MySQL
- Cloudinary
- Maven
- BCrypt

## Funcionalidades principales

El sistema cuenta con un panel de administración protegido mediante autenticación y roles.

Desde el panel se pueden administrar:

- Productos
- Donaciones y donantes
- Verificación de autenticidad
- Inventario
- Pedidos
- Categorías
- Artistas

También permite:

- Iniciar y cerrar sesión.
- Registrar y editar productos.
- Subir imágenes de productos a Cloudinary.
- Publicar o retirar productos.
- Aprobar o rechazar la autenticidad de una pieza.
- Registrar movimientos de inventario.
- Administrar el estado de los pedidos.

## Estructura del proyecto

La aplicación sigue una arquitectura organizada en capas:

- `controller`: manejo de solicitudes y navegación.
- `service`: lógica de negocio.
- `repository`: acceso a datos mediante Spring Data JPA.
- `model`: entidades del sistema.
- `templates`: vistas Thymeleaf.

## Configuración

Antes de ejecutar el proyecto se deben configurar las siguientes variables de entorno:

```properties
DB_URL
SPRING_DATASOURCE_USERNAME
SPRING_DATASOURCE_PASSWORD

CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
```

Las credenciales de Cloudinary y de la base de datos **no deben subirse al repositorio**.

## Cómo ejecutar el proyecto

1. Tener instalado **Java 21** y **MySQL**.

2. Configurar las variables de entorno de MySQL y Cloudinary.

3. Abrir en IntelliJ IDEA la carpeta que contiene el archivo `pom.xml`.

4. Configurar el proyecto para utilizar JDK 21.

5. Ejecutar:

```text
Studio21Application.java
```

6. Abrir el panel de administración en:

```text
http://localhost:8080/admin
```

La tienda pública se encuentra en:

```text
http://localhost:8080/
```

## Datos de demostración

El proyecto incluye `datos-mock.sql` para cargar información de prueba en una base de datos local.

Antes de utilizarlo, se debe permitir que JPA cree las tablas de la aplicación.

Credenciales administrativas de prueba:

| Usuario | Correo | Contraseña |
|---|---|---|
| Ori | `ori@studio21.com` | `admin123` |
| Jos | `jos@studio21.com` | `admin123` |
| Piña | `pina@studio21.com` | `admin123` |

> Las cuentas y datos incluidos en el script son únicamente para demostración.

## Pruebas

Las pruebas automatizadas pueden ejecutarse con:

```bash
bash mvnw test
```

La suite de seguridad usa MockMvc y dobles de prueba para comprobar el acceso al panel y a la API.
## Avance 4.2 · Cuenta de cliente

1. Desde la raíz del repositorio, con Java 21 y MySQL configurados, inicia Spring Boot con
   `bash mvnw spring-boot:run` (en Windows, `mvnw.cmd spring-boot:run`). Para proporcionar
   las credenciales de MySQL como variables estándar de Spring, usa
   `SPRING_DATASOURCE_USERNAME` y `SPRING_DATASOURCE_PASSWORD`. La URL JDBC se configura
   con `DB_URL`. Si necesitas conservar los JWT entre reinicios, configura `JWT_SECRET`
   en tu entorno con una clave aleatoria de al menos 32 bytes.
2. Abre la carpeta `frontend/` como raíz de Live Server y sirve `login.html` en el puerto
   5500. Abre `http://127.0.0.1:5500/login.html` o `http://localhost:5500/login.html`.
   Usa el mismo origen durante toda la sesión. El panel sigue en `http://localhost:8080/admin`.
3. Para probar con datos del equipo, usa el comprador `cliente@example.com` de
   `datos-mock.sql` con su contraseña de demostración. El script contiene el hash del comprador.
   También puedes crear una cuenta desde `registro.html` y usarla para probar la edición y
   el cambio de contraseña. Las cuentas administrativas de prueba figuran arriba.

La URL del backend se configura en la constante `BASE_API` de
`frontend/js/services/api.js`. Conserva el sufijo `/api/`. Para usar otro puerto u origen de
Live Server, define `STUDIO21_FRONTEND_ORIGINS` al arrancar Spring con una lista de orígenes
exactos separados por comas, por ejemplo `http://localhost:5501,http://127.0.0.1:5501`.

Desde un módulo en `frontend/js/pages/` puedes consultar la cuenta así:

```js
import { api } from '../services/api.js';

const perfil = await api('cuenta', { protegida: true });
```

Usa rutas relativas a la base y pasa un objeto en `datos` para enviar JSON. El método
predeterminado es GET. Usa `metodo: 'POST'` para `auth/login` y `auth/registro`, y
`metodo: 'PUT'` con `protegida: true` para `cuenta` y `cuenta/contrasenia`. Esta
última recibe `{ actual, nueva }` y responde `204`. El servicio devuelve `null` en ese
caso y lanza un error con el mensaje de la API cuando falla la petición.

La sesión de cliente utiliza la clave `studio21.sesionCliente` de localStorage. Cerrar
sesión la elimina. Las peticiones de la API omiten cookies y el panel mantiene su
sesión HTTP y sus formularios con CSRF.
