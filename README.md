# RENATA · Punto de venta

Sistema de caja e inventario para una tienda de regalos: venta con lector de código de barras, tickets, etiquetas, control de existencias y corte del día.

| Capa | Tecnología |
| --- | --- |
| Interfaz | Angular 20 (componentes independientes, signals) |
| API | Java 21, Spring Boot 4, Spring Security (JWT) |
| Datos | PostgreSQL 17, migraciones con Liquibase |
| Despliegue | Docker Compose, Nginx |

## Ponerlo en marcha

Necesitas Docker.

1. Copia `.env.example` como `.env` y llena `POSTGRES_PASSWORD`, `JWT_SECRET` y `ADMIN_PASSWORD`.
2. Ejecuta `docker compose up -d --build`.
3. Abre <http://localhost:8081> y entra con `ADMIN_USUARIO` y `ADMIN_PASSWORD`.

Para probar con 12 productos de ejemplo, pon `LIQUIBASE_CONTEXTS=demo` antes del primer arranque.

## Desarrollo

Requiere Java 21, Maven, Node 20 y Docker. La API lee el mismo `.env` de la raíz.

```bash
docker compose up -d db                  # PostgreSQL en el puerto 5440
cd backend && mvn spring-boot:run        # API en http://localhost:8080
cd frontend && npm ci && npm start       # Interfaz en http://localhost:4200
```

Pruebas:

```bash
cd backend && mvn test                   # integración contra un PostgreSQL temporal (usa Docker)
cd frontend && npm test -- --watch=false --browsers=ChromeHeadless
```

## Estructura

```
backend/src/main/java/com/renata/pos
  catalogo/     productos, categorías y fotos
  inventario/   bitácora de existencias
  venta/        cobro y tickets
  reporte/      corte del día
  usuario/      cuentas, roles e inicio de sesión
  config/       seguridad y configuración
backend/src/main/resources/db/changelog   migraciones de la base
frontend/src/app
  core/         sesión, catálogo, carrito y acceso a la API
  compartido/   diálogos, ticket, código de barras
  paginas/      una por pantalla
docs/prototipo  primera versión en un solo HTML
```

## Roles

| | Caja | Administración |
| --- | :-: | :-: |
| Vender y reimprimir tickets | ✓ | ✓ |
| Consultar ventas del día | ✓ | ✓ |
| Ver costos y administrar mercancía | | ✓ |
| Administrar usuarios | | ✓ |

## Reglas que conviene conocer

- **El servidor calcula los importes.** Si un precio cambió mientras se armaba la venta, el cobro se rechaza y la caja muestra el precio vigente.
- **Dos cajas no pueden vender la misma pieza.** Las existencias se bloquean durante el cobro.
- **Un cobro reintentado no se duplica.** Cada venta lleva una clave única.
- **Toda existencia tiene historia.** Altas, ajustes y ventas quedan en `movimientos_inventario` con fecha y responsable.
- **Los productos no se borran**, se desactivan, para conservar las ventas anteriores.
- **Los folios no se repiten, pero puede faltar alguno** si un cobro falla a medias.

Para cambiar la base de datos, agrega un archivo nuevo en `db/changelog/cambios` y regístralo en `db.changelog-master.yaml`. No edites uno ya aplicado: Liquibase lo detecta y detiene el arranque.

## Publicar en internet

Para una demostración sin costo, sigue [docs/publicar-gratis.md](docs/publicar-gratis.md).

## Respaldo

```bash
docker compose exec -T db sh -c 'pg_dump -U $POSTGRES_USER $POSTGRES_DB' > respaldo.sql
```

Para uso fuera de la red local, publica el puerto web detrás de un proxy con HTTPS.
