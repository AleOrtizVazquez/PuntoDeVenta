# Publicar gratis: Neon, Render y Vercel

Sirve para mostrar y probar el sistema. No es para una tienda en operación: el servidor gratis se duerme cuando nadie lo usa y el plan gratis de Vercel no permite uso comercial.

Hazlo en este orden. Escribe las contraseñas solo en las páginas de cada servicio.

## 1. Neon (base de datos)

1. Entra a <https://neon.tech> con GitHub y crea un proyecto llamado `renata`, en una región del este de Estados Unidos (US East).
2. Presiona **Connect**, apaga **Connection pooling** y deja la ventana abierta. Verás una dirección con esta forma:

   `postgresql://USUARIO:CONTRASEÑA@SERVIDOR/BASE?sslmode=require`

## 2. Render (API)

1. Entra a <https://render.com> con GitHub, elige **New → Blueprint** y selecciona el repositorio `PuntoDeVenta`.
2. Llena lo que pide, con los datos de Neon:

   | Campo | Valor |
   | --- | --- |
   | `DB_URL` | `jdbc:postgresql://SERVIDOR/BASE?sslmode=require` (sin usuario ni contraseña) |
   | `POSTGRES_USER` | `USUARIO` |
   | `POSTGRES_PASSWORD` | `CONTRASEÑA` |
   | `ADMIN_PASSWORD` | una contraseña nueva y larga para entrar como `admin` |

3. Presiona **Apply** y espera a que diga **Live**. El primer arranque es lento.
4. Copia la dirección del servicio. Si no es `https://renata-pos-api.onrender.com`, corrígela en `frontend/vercel.json` y sube el cambio antes de seguir.

## 3. Vercel (interfaz)

1. En <https://vercel.com>, elige **Add New → Project** e importa `PuntoDeVenta`.
2. En **Root Directory** selecciona `frontend`. Lo demás se configura solo.
3. Presiona **Deploy** y abre la dirección que te entrega. Entra como `admin` con la contraseña del paso 2.

Desde entonces, cada `git push` a `main` actualiza todo.

## Lo que hay que saber

- Render duerme la API tras unos 15 minutos sin uso. Despertarla puede tardar hasta 4 minutos; mientras tanto, la pantalla avisa que el servidor no responde.
- Para evitarlo, un monitor gratuito como <https://uptimerobot.com> puede visitar cada 5 minutos `https://renata-pos-api.onrender.com/actuator/health/liveness`. Revisa antes que las horas gratis de Render alcancen para tenerla encendida todo el mes.
- `ADMIN_PASSWORD` solo se usa para crear la primera cuenta. Después, la contraseña se cambia en **Usuarios**.
- La base en Neon es independiente de la de tu computadora.
