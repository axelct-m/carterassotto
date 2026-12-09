# Inventario de Carteras · v8

App web para manejar el stock y las ventas de una tienda de carteras, conectada a Supabase. Funciona en celular, tablet y computadora, y se sincroniza en vivo entre todos.

## Novedades de la v8
- **Vender funciona como un carrito de compras.** Tocas la tarjeta de la cartera, se abre una ventana, eliges el color (y cuántas) y tocas **"Agregar al carrito"**. Ya no hay botones "+". Si un modelo tiene un solo color disponible, ya viene elegido.
- **Precio por mayor.** Cada cartera puede tener precio por menor y precio por mayor. En Vender eliges **"Por menor"** o **"Por mayor"**; el carrito cambia los precios solo y la venta queda marcada como "Por mayor" en el historial y en el Excel.
- **"Ventas" ahora se llama "Historial"**, para no confundirlo con "Vender". El botón "Historial" de cada cartera pasó a llamarse **"Movimientos"**.
- **Colores claros y fáciles de reconocer:** rosa para Inventario, verde para Vender y el carrito, índigo para el Historial y ámbar para "Por mayor".

> ⚠️ Vuelve a ejecutar `supabase/schema.sql` en Supabase (SQL Editor → Run). Agrega el precio por mayor sin borrar nada.

## Novedades de la v7 (modelos con varios colores)
- **Cada cartera es un modelo con su código, modelo o tipo (bandolera, cartera grande de 3 piezas…), marca, precio y una foto de referencia.**
- **Cada modelo tiene sus colores, y cada color su cantidad.** En la tarjeta ves círculos de color; los agotados se ven tachados, junto a "2 de 3 colores disponibles".
- **Al vender eliges el color**: en Vender, cada modelo muestra sus colores como botones con la cantidad que queda. Tocas el color que se lleva el cliente y queda anotado qué color se vendió.
- **Se quitó la reposición**: ya no existen "Por reponer", "Avisar si quedan" ni "Entrada de stock". Si corriges una cantidad al editar, queda en el historial como "Corrección".
- **Búsqueda por cualquier palabra**: tipo (bandolera, cartera, mochila…), marca, color o código, incluso combinadas ("bandolera negro"). También hay filtros por tipo, marca y color.
- **Paleta de tienda**: tonos de cuero (camel, oliva, vino, petróleo y ciruela).

> ⚠️ **Obligatorio**: vuelve a ejecutar `supabase/schema.sql` en Supabase (SQL Editor → Run). No borra nada: cada cartera que ya tenías pasa a ser un modelo con su único color y su cantidad. Si antes registraste el mismo modelo en varios códigos (uno por color), puedes juntarlos editando uno, agregándole los colores y eliminando los demás.

## Novedades de la v6 (color por función)
- Cada sección tiene su color: **Inventario azul**, **Vender verde** y **Ventas naranja**. Ese color se ve en el encabezado, la barra de navegación, los botones principales y la línea de la barra superior.
- Las cifras tienen su propio color: el stock en azul, el dinero en verde, el QR en celeste y lo que hay que reponer en ámbar.
- Las acciones de cada cartera se distinguen por color: cambiar stock (ámbar), editar (azul), historial (gris) y eliminar (rojo).
- En Ventas, cada venta tiene una franja con el color de su forma de pago.
- El inicio de sesión tiene un panel de marca en azul petróleo. Crear cuenta usa verde y recuperar la contraseña, ámbar.

## Novedades de la v5 (inicio de sesión)
- Pantalla de acceso nueva y responsiva. En computadora tiene dos columnas, con un muestrario de colores de cuero a la izquierda; en el celular, una sola columna. No usa logo de imagen: la marca es el nombre de la tienda.
- Tres modos claros: **Iniciar sesión**, **Crear cuenta** y **¿La olvidaste?**, que envía un enlace por correo para crear una contraseña nueva.
- Ayudas al escribir: recuerda tu correo, avisa si tienes las mayúsculas activadas, marca con un check cuando la contraseña ya tiene 6 caracteres y muestra el error debajo de cada campo cuando sales de él.
- El sistema de diseño quedó documentado en `DESIGN.md`.

> Para que funcione "¿La olvidaste?", agrega la dirección de tu app en Supabase → Authentication → URL Configuration (en **Site URL** y en **Redirect URLs**).

## Novedades de la v4 (diseño)
- Diseño más limpio y profesional: fondo neutro, paneles con bordes finos y sombras suaves, sin degradados ni emojis.
- Letra Inter, más legible: texto principal de 16 px, solo 3 grosores.
- El color se usa solo cuando significa algo: verde para vender y dinero, ámbar para stock bajo, rojo para eliminar o agotado, celeste para QR y morado para Efectivo + QR.
- Botones con respuesta táctil al presionarlos, zonas táctiles de al menos 44 px y animaciones cortas (de 100 a 300 ms). Si el celular tiene activado "reducir movimiento", las animaciones se desactivan.
- Modo oscuro revisado.

## Novedades de la v3
- **Diseño nuevo y más claro**: cada sección tiene su color (Inventario azul, Vender verde, Ventas naranja), los botones dicen lo que hacen y tienen ícono, y la letra es más grande y fácil de leer.
- **Crear cuenta** desde la pantalla de inicio (pestaña “Crear cuenta”).
- **Formas de pago**: Efectivo, QR o Efectivo + QR.
  - Efectivo: opcionalmente escribes con cuánto paga y te calcula el cambio.
  - QR: aparece la imagen de tu QR y el monto a cobrar. Se puede ver en grande para que el cliente lo escanee.
  - Efectivo + QR: escribes cuánto paga en efectivo y el resto se cobra por QR.
- **Datos de la venta (opcionales)**: quién vende, a quién se vende y el celular del cliente. Quedan guardados en cada venta.
- En **Ventas** ves cuánto entró en efectivo y cuánto por QR.

## Instalación / actualización

### 1. Actualizar la base de datos (obligatorio)
Supabase → **SQL Editor → New query** → pega todo `supabase/schema.sql` → **Run**.
Funciona aunque ya hayas ejecutado una versión anterior: no borra datos.

### 2. Permitir que la gente cree su cuenta
Supabase → **Authentication → Sign In / Providers → Email**:
- Activa **Allow new users to sign up**.
- Si quieres que entren sin tener que confirmar el correo, desactiva **Confirm email**. Si lo dejas activo, cada persona recibe un correo y debe tocar el enlace antes de entrar.

⚠️ Con el registro abierto, **cualquiera que tenga el enlace de tu app puede crear una cuenta y ver o cambiar tu inventario y ventas**. Si no quieres eso, deja el registro apagado y crea las cuentas tú mismo en **Authentication → Users → Add user**.

### 3. Subir tu QR de cobro
En la app: **Vender** → agrega una cartera → elige **QR** → toca **“Sube la imagen de tu QR”**. Se guarda una sola vez y se comparte con todos los dispositivos. Para cambiarlo, toca **“Cambiar QR”**.

### 4. config.js
Ya viene con tu URL y tu clave publishable, y la moneda en bolivianos (BOB). Puedes cambiar `NOMBRE_TIENDA` y `METODOS_PAGO`.
⚠️ Nunca pongas la clave *secret* en este archivo.

### 5. Abrirla
- **En tu computadora**: abre una terminal dentro de la carpeta y ejecuta `npx serve`. Luego entra a la dirección que aparece (normalmente http://localhost:3000).
- **En todos tus dispositivos**: súbela gratis a [app.netlify.com/drop](https://app.netlify.com/drop) arrastrando la carpeta. Te da un enlace para abrir en cualquier celular.
- En el celular: *Agregar a pantalla de inicio* para usarla como app.
- Si cambiaste de dirección (por ejemplo, a Netlify), pon esa dirección en Supabase → **Authentication → URL Configuration → Site URL**, para que el enlace del correo de confirmación funcione.

## Archivos
| Archivo | Para qué |
|---|---|
| `index.html`, `styles.css` | Pantallas y diseño |
| `app.js` | Inventario, fotos, ventas, QR, registro, sincronización |
| `colors.js` | Diccionario de colores y detección del color en fotos |
| `config.js` | Tus datos de Supabase, moneda y formas de pago |
| `supabase/schema.sql` | Tablas, seguridad, fotos y funciones de venta |
