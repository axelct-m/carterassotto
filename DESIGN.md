# DESIGN.md · Inventario de Carteras

Una herramienta de trabajo para la tienda: el dueño y las vendedoras la usan sobre todo en el celular. Debe sentirse tranquila, clara y rápida. Lo propio del negocio son los **colores de cuero**, y eso es lo único decorativo que se permite.

> Dirección elegida sin comparar sitios reales: UXKIN no estaba conectado. Se basa en el proyecto y en las reglas de diseño de las skills.

## Color (v8: paleta clara)
Rosa #be185d (Inventario, editar, acción principal) · Verde #15803d (Vender, carrito, dinero) · Índigo #4338ca (Historial) · Ámbar #b45309 (precio por mayor) · Celeste #0369a1 (QR) · Morado #7e22ce (Efectivo + QR) · Rojo #dc2626 (agotado, eliminar). El fondo es #f4f5f7, los paneles blancos y el texto #1c1f26. El panel del inicio de sesión es vino oscuro (#500724). Esta paleta reemplaza las de abajo.

## Color (v7: paleta de tienda, reemplazada)
Camel #9a5b2b (Inventario, editar, acción principal) · Oliva #4a6b35 (vender, dinero, disponible) · Vino #7d2436 (Ventas) · Petróleo #22596b (QR) · Ciruela #6e3b6e (Efectivo + QR) · Rojo #b3261e (agotado, eliminar) · Ámbar #a86a12. El fondo es cálido (#f6f1ea), los paneles #fffdf9 y el texto café oscuro (#2b211b). El panel del inicio de sesión es de cuero oscuro (#3a2a21). La tabla de abajo es la base de la v4; estos valores la reemplazan.

| Token | Claro | Oscuro | Para qué |
|---|---|---|---|
| `--l0` | #f6f7f9 | #0e1014 | Fondo de la app |
| `--l1` / `--l2` | #ffffff | #15181e / #1b1f26 | Paneles, listas, ventanas |
| `--sunk` | #f1f2f5 | #1d2129 | Zonas hundidas, panel del muestrario |
| `--fg` / `--fg-2` / `--muted` | #16181d / #40454f / #646a75 | #eceef2 / #c4c8cf / #969ba5 | Texto principal, secundario y apagado |
| `--border` / `--hair` | 9 % / 7 % del texto | 10 % / 8 % | Bordes de paneles y divisiones de filas |
| `--accent` | #2563eb | #3b82f6 | Único color de acción: botón principal, enlaces, foco |
| `--green` | #15803d | #4ade80 | Vender, dinero, disponible, crear cuenta |
| `--amber` | #b45309 | #fbbf24 | Stock bajo, mayúsculas activadas |
| `--red` | #dc2626 | #f87171 | Eliminar, agotado, anular, errores |
| `--sky` / `--purple` | #0369a1 / #7e22ce | #38bdf8 / #c084fc | Pago con QR / Efectivo + QR |

**Zonas de color (v6):** cada sección cambia `--accent`: Inventario azul, Vender verde y Ventas naranja. Ese color aparece en el encabezado de la página (fondo teñido al 9 %), la navegación activa, los botones principales y la línea de la barra superior. Las cifras, las acciones y las ventas usan su color de función como franja o con un fondo teñido del 8 al 12 %. El inicio de sesión tiene un panel de marca en azul petróleo (#173f4d). Sin degradados.

**Muestrario** (solo en el inicio de sesión): Negro #1f1d1b, Camel #b5835a, Terracota #c0603f, Verde salvia #9caf88, Rosa palo #e3b5b0, Azul petróleo #1f4e5f, Apricot #f2b48a, Dorado #c9a44c y Vino #6d1f2c.

## Tipografía
- **Bricolage Grotesque 600**: solo para el nombre de la tienda (la marca) y los títulos del inicio de sesión. No hay logo de imagen.
- **Inter 400 / 500 / 600**: todo lo demás.
- Escala de tercera menor: 12 (solo datos menores), 14, **16 (texto base)**, 19.2, 23, 27.6, 33.2 y 39.8 px.
- Interlineado de 1.1 a 1.2 en títulos y 1.55 en texto. Números de ancho fijo.

## Espaciado y forma
- Escala de 4 px: 4, 8, 12, 16, 20, 24, 32, 40 y 56.
- Contenido de la app hasta 1280 px de ancho. Formulario de acceso de 400 px.
- Radios: 14 (paneles), 10 (botones y campos), 6 (elementos dentro de un campo). El radio interior siempre es el exterior menos el margen.
- Sombras: `0 1px 2px` al 4 % (paneles) y `0 8px 24px` al 7 % (ventanas). En oscuro se usa un borde con un brillo superior.

## Componentes
- **Botones**: principal (acento, o verde si es para cobrar o crear), contorno, suave y rojo de contorno. Miden al menos 44 px, se encogen a 0,97 al presionarlos y se ven al 45 % cuando están desactivados.
- **Campos**: etiqueta visible arriba y texto de 16 px. Al recibir el foco muestran un anillo del color de acento. El error aparece debajo del campo cuando sales de él y se borra apenas lo corriges.
- **Listas**: un panel con borde y líneas finas entre filas.
- **Ventanas**: opacas, con borde y sin desenfoque. En el celular suben desde abajo como hoja.

## Movimiento
Duraciones de 100, 150, 200 y 300 ms. Al entrar, salida rápida y frenado suave (ease-out); al salir, lo contrario (ease-in). Solo se animan `transform` y `opacity`. El único momento orquestado es la entrada del muestrario de colores. Con "reducir movimiento" activado, no hay desplazamientos.

## Íconos e imágenes
Íconos de trazo de 1,8 px dibujados en el código. Las fotos son las de las carteras de la tienda, con un borde de 1 px al 6 %. Sin ilustraciones, sin emojis y sin logos de imagen.
