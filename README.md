# Studio 21 · Backend

Proyecto de la materia de **Aplicaciones Web**.

Studio 21 es una tienda de reventa de mercancía original de artistas obtenida mediante donaciones. Cada producto es una **pieza única** con condición, talla, precio y disponibilidad, y pasa por una verificación de autenticidad antes de publicarse.

Este repositorio contiene el **backend**: la API REST que consume la tienda y el panel de administración.

> El frontend de la tienda (storefront) está en otro repositorio: **[Studio21-frontend](https://github.com/dannapina262718-tech/Studio21-frontend)**. Se comunican únicamente por peticiones HTTP.

## Tecnologías utilizadas

- Java 21
- Spring Boot (Web, Data JPA, Validation, Thymeleaf)
- Spring Security con JWT (JJWT) para la API y sesión con CSRF para el panel
- BCrypt para las contraseñas
- MySQL 8
- Cloudinary para las imágenes de productos
- Maven (incluye el wrapper `mvnw`)
- JUnit, MockMvc y H2 para las pruebas
- Postman

## Requisitos previos

- **JDK 21**
- **MySQL 8** o superior, corriendo en `localhost:3306`
- **IntelliJ IDEA** u otro IDE con soporte para Maven
- **Postman** (opcional, para probar la API)

No hace falta instalar Maven: el proyecto incluye `mvnw` y `mvnw.cmd`.

## Configuración del entorno

### Base de datos

En `src/main/resources/application.properties`, cambia el usuario y la contraseña de MySQL por los de tu equipo:

```properties
spring.datasource.username=root
spring.datasource.password=1234
```

La base `studio21db` se crea sola. Si prefieres no editar el archivo, usa las variables de entorno `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` y, para otra URL, `DB_URL`.

> No subas al repositorio tu contraseña real.

### Variables opcionales

| Variable | Para qué sirve | Si no se define |
|---|---|---|
| `JWT_SECRET` | Clave con la que se firman los tokens (mínimo 32 caracteres) | Se genera una al azar en cada arranque; los clientes deben volver a iniciar sesión al reiniciar |
| `JWT_EXPIRATION_MS` | Duración del token en milisegundos | 24 horas |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Subir imágenes de productos a Cloudinary | Las imágenes del panel no se suben a Cloudinary |
| `STUDIO21_FRONTEND_ORIGINS` | Orígenes del frontend permitidos por CORS, separados por comas | `http://localhost:5500,http://127.0.0.1:5500` |

## Ejecución

1. Abre en IntelliJ la carpeta que contiene `pom.xml` y selecciona el **JDK 21**.
2. Ejecuta `Studio21Application.java` (o, desde la terminal, `mvnw.cmd spring-boot:run` en Windows y `./mvnw spring-boot:run` en macOS/Linux).
3. Cuando aparezca `Started Studio21Application`, quedan disponibles:
   - API REST: `http://localhost:8080/api`
   - Panel de administración: `http://localhost:8080/admin`

### Datos de demostración

1. Ejecuta la aplicación una vez para que JPA cree las tablas.
2. Detén la aplicación y ejecuta `datos-mock.sql` en MySQL Workbench.
3. Vuelve a ejecutar la aplicación.

### Frontend

Con el backend corriendo, sigue las instrucciones del repositorio **[Studio21-frontend](https://github.com/dannapina262718-tech/Studio21-frontend)** y ábrelo en el puerto **5500**.

## Credenciales de prueba

Vienen en `datos-mock.sql` y son solo para demostración.

| Rol | Dónde se usa | Correo | Contraseña |
|---|---|---|---|
| Administrador | Panel `/admin` | `ori@studio21.com` | `admin123` |
| Administrador | Panel `/admin` | `jos@studio21.com` | `admin123` |
| Administrador | Panel `/admin` | `pina@studio21.com` | `admin123` |
| Cliente | Tienda (frontend) y API | `cliente@example.com` | `cliente123` |

## API REST

El cliente inicia sesión con `POST /api/auth/login` y recibe un `token`. Las rutas protegidas se llaman con el header `Authorization: Bearer {token}`. Los errores siempre responden con el mismo formato: `{ status, error, message, path, errors }`.

| Método | Endpoint | Pantalla del frontend | Token |
|---|---|---|---|
| POST | `/api/auth/registro` | `registro.html` | No |
| POST | `/api/auth/login` | `login.html` | No |
| GET | `/api/cuenta` | `cuenta.html` | Sí |
| PUT | `/api/cuenta` | `cuenta.html` (guardar datos) | Sí |
| PUT | `/api/cuenta/contrasenia` | `cuenta.html` (cambiar contraseña) | Sí |
| GET | `/api/productos` | `catalogo.html` (búsqueda, filtros y orden) | No |
| GET | `/api/productos/{id}` | `producto.html` | No |
| GET | `/api/categorias` | `catalogo.html` (filtro) | No |
| GET | `/api/artistas` | `catalogo.html` (filtro) | No |
| GET | `/api/direcciones` | `direcciones.html` y `checkout.html` | Sí |
| POST | `/api/direcciones` | `direcciones.html` (guardar) | Sí |
| PUT | `/api/direcciones/{id}` | `direcciones.html` (editar) | Sí |
| DELETE | `/api/direcciones/{id}` | `direcciones.html` (quitar) | Sí |
| GET | `/api/carrito` | `carrito.html` y `checkout.html` | Sí |
| POST | `/api/carrito/items` | `producto.html` (agregar al carrito) | Sí |
| DELETE | `/api/carrito/items/{productoId}` | `carrito.html` (quitar pieza) | Sí |
| POST | `/api/pedidos` | `checkout.html` (confirmar pedido) | Sí |
| GET | `/api/pedidos` | `pedidos.html` | Sí |
| GET | `/api/pedidos/{id}` | `pedido.html` | Sí |
| PATCH | `/api/pedidos/{id}/cancelacion` | `pedido.html` (cancelar) | Sí |

Más detalle del carrito y los pedidos en `docs/carrito-pedidos-api.md`.

## Panel de administración

Protegido con sesión, CSRF y rol `ADMIN`. Permite administrar productos (con imágenes, publicar y retirar), donaciones y donantes, verificación de autenticidad, inventario, pedidos (pagar, procesar, enviar, entregar o cancelar), categorías y artistas.

## Estructura del proyecto

```text
Studio21/
├── src/main/java/com/example/Studio21/
│   ├── config/        Spring Security (dos cadenas: API con JWT y panel con sesión), CORS
│   ├── controller/    Controladores REST (/api) y del panel (/admin)
│   ├── dto/           Objetos de entrada y salida de la API
│   ├── enums/         Estados y catálogos (EstadoPedido, MetodoPago, ...)
│   ├── exception/     Excepciones y manejador global de errores
│   ├── model/         Entidades JPA con sus reglas de negocio
│   ├── repository/    Acceso a datos con Spring Data JPA
│   ├── security/      JwtService, JwtAuthFilter, UsuarioActual
│   ├── service/       Lógica de negocio y transacciones
│   └── vista/         Apoyo para las vistas del panel
├── src/main/resources/
│   ├── templates/     Vistas Thymeleaf del panel
│   ├── static/        CSS e imágenes del panel y de los productos de prueba
│   └── application.properties
├── src/test/          Pruebas automatizadas
├── docs/              Documentación de la API y modelo de datos
├── postman/           Colección y environment de Postman
├── datos-mock.sql     Datos de demostración
└── pom.xml
```

## Pruebas

```bash
mvnw.cmd test        # Windows
./mvnw test          # macOS / Linux
```

Las pruebas usan una base H2 en memoria, independiente de MySQL.

Para Postman: importa los dos archivos de `postman/`, elige el environment **Studio21 Local** y, con la aplicación corriendo y los datos de demostración cargados, ejecuta la colección **Studio21 API** con **Run**.