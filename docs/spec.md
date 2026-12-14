# Spec: THE WOK (restaurante chino contemporáneo y bar de cócteles)

Fuente: `video/vibecoder.mp4` (60 s, 360x640). No es una web a pantalla completa: es un reel de portfolio de un freelancer (@genz.webdeveloper) con un "mockup" doble (escritorio arriba, móvil abajo) mostrando el scroll de una misma web. El cromo del reel (pastillas "Full Stack / UI/UX / Backend / Live Site", "DESKTOP + MOBILE BUILD", "UI / Backend", sticker "COMMENT repo", copyright) NO forma parte de la página y NO se maqueta. Todo lo que sigue describe la web "The Wok" que aparece dentro de los dos dispositivos.

Leyenda: [VIDEO] = visto; [PROPUESTA] = inventado para completar. Textos pequeños ilegibles a 360 px están marcados (~).

## 1. Tipo de sitio y propósito
Web one-page de un restaurante de cocina china moderna + bar de cócteles ("Bar & Kitchen"). Propósito: enseñar la carta, dejar armar un pedido/reserva de mesa, vender ambiente nocturno y captar reservas. Solo front-end: el "pedido" y el formulario de reserva son simulados (estado en cliente, sin backend; el submit abre un mensaje de confirmación o un enlace a WhatsApp [PROPUESTA]).
Tono: audaz, ardiente, nocturno, editorial. Titulares en mayúsculas condensadas, microcopy en inglés.
Nombre: el cliente pide "una web como esta"; el nombre del proyecto puede ser `vibecoder` (carpeta), pero la marca del contenido es **The Wok**. Si el cliente tiene negocio propio, sustituir marca, textos y precios (el video usa rupias ₹, ciudad "Your City" = placeholder).

## 2. Mapa de secciones (orden y tiempos en el video)
0. Preloader (0-3 s)
1. Header fijo + marquesina inferior fija
2. Hero carrusel de platos (3-11 s)
3. "Set your own table" - constructor de mesa/pedido (11-20 s)
4. "Craving" - selector de categoría + banda "Clean flavours" (18-21 s)
5. "Dining at the Wok" - galería acordeón (21-25 s)
6. "The Menu: Open the book" - carta como libro 3D (25-33 s)
7. "Book a table" - formulario de reservas (33-38 s)
8. "Much too delicious." - carrusel de cócteles (38-45 s)
9. Promos: carrusel de carteles (Special food menu / Dim Sum Brunch Feast) (45-48 s)
10. "Every night has a mood." - tarjetas de eventos (48-53 s)
11. Banda de texto gigante + vídeo/mosaico "Steam / Wok hei / Dim sum" (53-58 s)
12. Footer "Let's Raise a Glass Together." (57-60 s)

### 0. Preloader [VIDEO 0-3 s]
```
+------------------------------+  fondo #1A0C0A con viñeta radial (centro #46160C)
|                              |
|          THE  ,/\ (llama)    |  logo centrado ~35% del ancho
|          WOK  (wok+palillos) |  chispas/brasas subiendo
|          ~~~ subtítulo ~~~   |  subtítulo muy pequeño, espaciado (~"CHINESE...")
|                              |
|     FIRING UP THE WOK...     |  abajo, 8 px, tracking amplio
+------------------------------+
```
Logo [VIDEO]: palabras THE (pequeño, arriba-izq) y WOK (grande, crema, trazo pincel/stencil); la "O" es un wok visto de lado con un asa-palillos y una llama roja-naranja saliendo. Hay que RECREARLO en SVG (ver sección imágenes).

### 1. Header + marquesina [VIDEO]
```
+----------------------------------------------------------+
| [WOK logo]   (Home)(Cocktails)(Menu)(Kitchen)   [Book in 3D][BOOK A TABLE o] |
+----------------------------------------------------------+   header 8% alto, pastilla redondeada #732233, flotante
...contenido...
|>> DIM SUM BRUNCH · SATURDAY & SUNDAY ◆ SUNSET TABLES OPEN FROM 5:45 PM ◆ PRIVATE BEACH CABANAS FOR CELEBRATIONS ◆ TEA PAIRING MENU ... |  marquesina fija inferior, 4% alto, rojo #B31140 con filo naranja
```
- Nav (~ texto): Home (activo, pastilla amarilla), Cocktails, Menu, Kitchen. Derecha: "Book in 3D" (contorno) y CTA amarillo "BOOK A TABLE" con icono circular.
- Móvil: logo izquierda, icono hamburguesa derecha (3 líneas), misma barra roja.
- Marquesina textos [VIDEO, parcial]: "DIM SUM BRUNCH · SATURDAY & SUNDAY", "SUNSET TABLES OPEN FROM 5:45 PM", "PRIVATE BEACH CABANAS FOR CELEBRATIONS", "TEA PAIRING MENU", "LIVE WOK STATION", "NOW POURING", "TABLES OPEN FROM 5:45 PM". Cambia de sección en sección (sticky ticker).

### 2. Hero: carrusel de platos [VIDEO 3-11 s]
```
Escritorio 16:9                                   Móvil 9:19
+-----------------------------------------+     +---------------+
| header                                  |     |logo       [=] |
| ~eyebrow: THE WOK · CHINESE KITCHEN BY..|     | eyebrow       |
| TRUFFLE         (            ____       |     | TRUFFLE       |
| XIAO LONG       (  gran    /  o  \  o   |     | XIAO LONG BAO |
| BAO              ( círculo | plato |    |     | descr. 2 lin  |
| descripción 2-3 lin  beige  \_o___/  o  |     | ₹595 [VIEW..] |
| ₹595 [ORDER NOW]    (rota)   texto curvo|     | .  .  .      |
| ● ─ ─ indicadores   "BY THE SEA" "FIRE& |     |  (  circulo   |
|                     SMOKE" en el borde  |     |  beige con    |
+-----------------------------------------+     |  platos 60%)  |
 col texto 35% / círculo 65% desbordando       +---------------+
```
- Fondo vino degradado #801936 -> #56041A. Círculo gigante beige (#E5C8A6) a la derecha, recortado por el borde, con vista cenital de 3-5 cuencos/vaporeras dispuestos como "carrusel rotatorio"; texto curvo gris tenue en el borde del círculo ("WOK HEI", "BY THE SEA", "FIRE & SMOKE"...).
- Platos que rotan [VIDEO]: Truffle Xiao Long Bao (₹595, vaporera de bambú con halo verde), Red Oil Wontons (₹475), Kung Pao Prawns (~₹695), 1 plato de verduras (bok choy), 1 de pato (~).
- Título amarillo/blanco, mayúsculas condensadas (alt. 2 líneas, ~14% del ancho cada 1 línea); botón blanco "ORDER NOW" ~ ("VIEW THE MENU" en móvil).
- Cada 2 s el círculo gira ~72° y el título cambia (Truffle Xiao Long Bao -> Red Oil Wontons -> Kung Pao Prawns).

### 3. "Set your own table" [VIDEO 11-18 s]
```
+---------------------------------------------------+
| SET YOUR OWN                                       |
| TABLE        (Starters)(Mains*)(From the roast)(..)|  chips filtro, activo rojo
|  .---------.   o Kung Pao Prawns ........ ₹895 [+] |
| / platos  o  \  o Fire-tossed Pak Choi ... ₹495 [+] |  ┌ YOUR TABLE ┐ tarjeta rojo
| |  (bandeja) |  o Black Pepper Chicken .. ₹745 [+] |  │ lista pedido │
| \  redonda  /   o Garlic Broccoli ....... ₹445 [+] |  │ total ₹2,340│
|  `---------'                                       |  │[ORDER WITH MY BOOKING (o)]│ amarillo
| (iconos de categorías: dumplings, wok, noodles..)  |  └──────────────┘
+---------------------------------------------------+
 fondo blanco; bandeja marrón-rosa (#CBA590) circular a la izq. 40%
```
- Interacción [VIDEO]: al pulsar [+] el plato aparece en la bandeja circular y en "YOUR TABLE"; el total sube (₹2,340 -> ₹3,085 con postres: Coconut Pudding ₹345, Sesame Balls ₹325, Mango Pancake ₹375).
- Chips (~): "The roast", "Noodles & rice", "Something sweet" ... Móvil: bandeja arriba, chips, filas en cuadrícula de 3, barra inferior "TOTAL ₹2,340 [ORDER WITH MY BOOKING]" amarilla fija.
- Total: etiqueta "TOTAL" pequeña, importe rojo oscuro.

### 4. Craving + banda "Clean flavours" [VIDEO 18-21 s]
```
| (iconos circulares: Dim sum, Wok, Noodles, Rice, Cocktails, Mocktails...) | fila de 10 miniaturas ilustradas
| "choose by *craving*"  (craving en cursiva roja)                          |
+--------------------------------------------------------------------------+
| [banda oscura 16:5, fondo azul petróleo, cocinero/humo]                  |
| CLEAN FLAVOURS,                                                           |
| FIERCE FIRE,  HONEST INGREDIENTS   (amarillo/blanco)                     |
+--------------------------------------------------------------------------+
```
Móvil: categorías = cuadrícula de 3 (Rice, Cocktails, Omelets...) con foto circular y precio "desde". Banda: titular sobre imagen de cuchillo/espátula con humo.

### 5. Dining at the Wok [VIDEO 21-25 s]
```
              FOOD & DRINKS (kicker)
          DINING AT THE WOK              (rojo #B31140, centrado)
   Una frase gris: "A concise kitchen menu: honest plates built around clean ingredients and careful fire."
 +--+--+---+--+--+--+---+--------------+--+
 |  |  |   |  |  |  |   |   PANEL      |  |   acordeón horizontal: tiras verticales estrechas
 |  |  |   |  |  |  |   |   ABIERTO    |  |   + 1 panel expandido (cóctel en copa)
 +--+--+---+--+--+--+---+--------------+--+   altura ~ 30% pantalla, esquinas 8px
```
Encima aparecen tarjetas de pack: "DIM SUM PARTY BOX ₹1,690" y "ROAST DUCK FEAST ₹2,75x" con botón "Add to my booking +", badges amarillos "CHEF'S PICK" / "CELEBRATE". Móvil: carrusel horizontal de tarjetas (foto 16:10, título, "3 baskets · 2 sauces", precio y botón).
Cada tira: foto oscura cálida (wok con llama, plato, copa, cocinero) con etiqueta vertical.

### 6. The Menu: Open the book [VIDEO 25-33 s]
```
      THE MENU  (kicker)
   OPEN THE BOOK   (OPEN rojo, BOOK amarillo)
 +----------------+----------------+
 | página izq.    | página der.    |   libro 3D abierto sobre fondo blanco, páginas crema #F1E7DB
 | foto: llama    | 铁锅 (caracteres)|   lomo con sombra; gira/pasa páginas
 | "From the Wok" | FROM THE WOK   |
 | (pie)          | lista de platos|
 +----------------+----------------+
   ← (○ 铁 ○ ○ ○ ○ ○) →  [RESERVE THE TASTING]   índice por caracteres chinos
```
- Páginas [VIDEO]: "From the Wok" (llama), "Long Tables"?, noodles & rice (fideos), "Bar & Tea" (bar rojo), "Roast". Fondo previo: texto fantasma rosa claro "菜单" (carta). El libro se abre desde cubierta negra con "The Menu" (25 s) y pasa páginas con efecto de volteo.
- Controles: flechas circulares rojas + 7 puntos con caracteres chinos; botón rojo "RESERVE THE TASTING". Marcapáginas rojo.
- Móvil: libro vertical mostrando una página a la vez (foto arriba, texto abajo).

### 7. Book a table [VIDEO 33-38 s]
```
+-------------------------------------------------------------+
| [foto mujer gafas] | BOOK A TABLE.   (BOOK blanco, TABLE amarillo)
|  ticket "YOUR TABLE"| DATE  [ 7 ][ 8 ][ 9 ][*10*][ 11 ]...   chips día
|  Tue 10 · 8 PM · 3  | TIME  [7 PM][7:30][8 PM*][8:30][9 PM]  chips hora
|  QR                 | WHERE [Bar counter][Terrace][Lounge][Sunset deck] tarjetas con foto
|                     | GUESTS [- 3 +]  NAME [____]  PHONE [____]
|                     | [nota pre-order: "Pre-order · ₹3,085 · 2 x Red oil wontons, Kung pao prawns..."]
|                     | [REQUEST MY TABLE >] amarillo   [BOOK IN 3D VIEW >] contorno
+-------------------------------------------------------------+
```
Panel granate (#3A0A14 -> #6B0F26) con bordes redondeados 16px; chips oscuros, activo amarillo #FFC21A. El "ticket" blanco muestra el resumen vivo (fecha, hora, mesa, invitados) con QR dibujado. Móvil: foto arriba recortada, todo apilado.

### 8. "Much too delicious." - carrusel de cócteles [VIDEO 38-45 s]
```
>>> LUXURY SPRITZ ◆ CHAMPAGNE NIGHTS ◆ SUNSET SESSIONS ◆ NEON FRIDAYS  (cinta inclinada vino, texto blanco)
MUCH TOO              (rojo, gigantesco; cambia: SERIOUSLY / DANGEROUSLY / WILDLY / DELICIOUS)
DELICIOUS.
  [01]       [02]        [03]        [04]        [05]      tarjetas fotográficas inclinadas con numeral rojo
 NEON SOUR  JASMINE     OOLONG      YUZU        (Sichuan Rita,
            NEGRONI     FASHIONED   SUNSET      Golden Coupe,
 "carrusel con scroll horizontal, tarjetas rotadas ±4°, nombre condensado blanco abajo"
```
Cócteles [VIDEO]: Neon Sour, Jasmine Negroni, Oolong Fashioned, Yuzu Sunset, Sichuan Rita, Golden Coupe, Lychee Spritz, Champagne Rain. Cada tarjeta: foto de persona/copa. Palabra del titular rota cada ~1 s con efecto de máquina de escribir/borrado. Contador "04 / 08" y línea de progreso abajo.

### 9. Carrusel de carteles [VIDEO 45-48 s]
Tarjetas tipo póster, 3:4 en móvil, 3:2 en escritorio, fondo granate #B2113D con franja amarilla diagonal:
- "Today's special · FOOD MENU" (plato de wontons)
- "Hand-Folded **DIM SUM** BRUNCH FEAST · Saturday & Sunday · botón amarillo ORDER NOW · sello circular "22" · 24/7" (cesta de dim sum cenital)
- "Duck Night · Every Friday" (~)
Navegación: flechas y puntos; arrastre horizontal.

### 10. "Every night has a mood." [VIDEO 48-53 s]
```
+--------------------------------------------------------------+
| AT THE BAR THIS WEEK        EVERY NIGHT HAS A MOOD.   (blanco)|  panel granate #B2113D, radio 16px
| [foto][ SUNSET SESSIONS ][ AFTER WORK ][ SLOW SUNDAYS ][ BOOK THE BAR ] |
| tarjetas blancas con foto 4:5, etiqueta amarilla arriba (CHEF'S CHOICE / SUNDAY), título condensado, flecha ○ |
+--------------------------------------------------------------+
 debajo: texto gigante "STEAM · WOK HEI · DIM SUM" contorno rojo-naranja, desplazándose
```
Móvil: tarjeta central grande con vecinas asomando (carrusel peek).

### 11. Banda gigante + mosaico [VIDEO 53-58 s]
Texto de contorno enorme que se desplaza: "…TO ORDER ◆ SINCE THE FIRST…", "STEAM ◆ WOK HEI ◆ DIM SUM". Encima, mosaico de vídeo/foto a sangre: cocina con wok (llama), carne asada, vapor. Etiquetas "STEAM", "FIRE". Botón amarillo "BOOK A RESERVATION" ~ sobre el mosaico.

### 12. Footer [VIDEO 57-60 s]
```
+------------------------------------------------------------+ panel granate #B31140 radio 16px
| Let's                                        [THE WOK logo] |
| Raise a *Glass* Together.   (Glass en cursiva amarilla)     |
| EXPLORE        RESERVATIONS     FIND US          HOURS     |
| Food menu      Book a table     Beach Road,      Mon: Closed|
| Drinks         Book in 3D view  Seafront Promenade, Tue-Thu: 6:30 PM-1 AM |
| Offers         Photo credits    Your City - 000 000        Fri-Sat: 6:30 PM-2 AM |
|                                 hello@thewok.example        Sun: 5 PM-1 AM |
|                                 +91 00000 00000 · Instagram ↗ |
| © 2026 The Wok. Bar & Kitchen. All rights reserved.   Please drink responsibly. |
+------------------------------------------------------------+
```
Datos de contacto: placeholders (~ ilegibles). Horarios [VIDEO, ~]: Mon Closed; Tue-Thu 6:30 PM-1 AM; Fri-Sat 6:30 PM-2 AM; Sun 5 PM-1 AM. En móvil: 2 columnas (Explore/Reservations) y bloques apilados.

## 3. Paleta (medida sobre fotogramas; aproximada por compresión)
| Rol | HEX |
|---|---|
| Preloader fondo / borde | #1A0C0A / #241615 |
| Preloader centro (brasa) | #46160C |
| Vino hero claro / oscuro | #801936 / #56041A |
| Header pastilla | #732233 |
| Carmesí marca (franjas, footer, tarjetas) | #B31140 |
| Rojo títulos | #7C0734 a #B31140 |
| Granate formulario | #3A0A14 -> #6B0F26 |
| Beige plato hero | #E5C8A6 |
| Bandeja menú | #CBA590 |
| Crema libro | #F1E7DB |
| Fondo página | #FFFFFF |
| Amarillo CTA/acentos | #FFC21A (estimado) |
| Naranja marquesina filo | #FF5A1F (estimado) |
| Texto sobre claro | #1A1A1A |
Reel (ignorar): fondo #E0E0E2.

## 4. Tipografías (Google Fonts, probables)
- Titulares condensados negro: **Anton** o **Bebas Neue** (alt. "League Gothic"); en carrusel de cócteles/mood "EVERY NIGHT…": **Archivo Black / Archivo Expanded** (ancho, tipo "BOOK A TABLE.").
- Acentos cursivos ("craving", "Glass", "Hand-Folded"): **Caveat Brush** o **Playfair Display Italic** / **Fraunces Italic**.
- Cuerpo y UI: **Inter** o **DM Sans** 400/500, tamaños 12-16 px; kickers 10-11 px, tracking 0.2em mayúsculas.
- Chino decorativo (菜单, 铁锅): **Noto Serif SC**.
- Tamaños: H1 hero clamp(44px, 9vw, 140px); H2 secciones clamp(32px, 6vw, 88px); "MUCH TOO DELICIOUS" clamp(48px, 12vw, 200px).

## 5. Efectos y animaciones (timing estimado del video)
| Efecto | Disparador | Detalle |
|---|---|---|
| Preloader | carga | Logo fade+scale 0.96->1, 800 ms ease-out; brasas canvas subiendo; texto "FIRING UP THE WOK..." parpadea; cortina sale 700 ms `cubic-bezier(.77,0,.18,1)` a los ~2,8 s |
| Hero carrusel | auto 2 s + flechas/arrastre | Rotación del círculo ±72°, 900 ms `cubic-bezier(.65,0,.35,1)`; título sale con máscara slide-up 500 ms, entra 600 ms; precio/botón fade 300 ms con retardo 150 ms; texto curvo rota en contrafase |
| Plato hero | mientras rota | leve flotación (translateY ±6 px, 4 s) y sombra |
| Marquesina | siempre | translateX infinito lineal 30 s |
| Banner texto gigante | scroll | movimiento horizontal ligado al scroll (parallax x), contorno -> relleno |
| Set your table | clic [+] | plato vuela a la bandeja (curva, 500 ms ease-in-out), total cuenta (count-up 400 ms), fila resalta |
| Craving | hover/clic | icono sube 6 px + escala 1.1, 200 ms |
| Dining acordeón | hover / auto | panel activo se expande `flex-grow` 600 ms `cubic-bezier(.22,1,.36,1)`; foto con zoom 1.1->1 |
| Libro | scroll fijado (pin) / flechas | rotateY 0->-180° de cada página, 900 ms ease-in-out, perspectiva 2000px; apertura de cubierta ~1 s; puntos con caracteres conmutan página |
| Book a table | clic chips | chip activo amarillo 150 ms; ticket resumen se actualiza con flip 300 ms |
| Palabra rotatoria | cada 1,2 s | borrado/escritura letra a letra 40 ms |
| Tarjetas cócteles | scroll horizontal | desplazamiento ligado al scroll, rotación ±4°, hover levantan -10 px y rotan a 0, 300 ms |
| Reveal general | scroll (IntersectionObserver) | fade + translateY 24 px, 700 ms `cubic-bezier(.22,1,.36,1)`, stagger 80 ms |
| Botón CTA | hover | fondo amarillo -> blanco, flecha desplaza 4 px, 200 ms |
| Efecto cursor | escritorio | cursor personalizado (aparece un puntero en el libro) opcional |
Respetar `prefers-reduced-motion`: desactivar rotaciones, marquesina y parallax.

## 6. Imágenes y gráficos: plan SIN stock ni IA
Principio: todo se genera con Python (PIL + numpy + opencv) offline a WebP/PNG, o con SVG/canvas en vivo. Textura común: función `grain(img, 0.04)` (ruido gaussiano), viñeta radial, `GaussianBlur` para sombras, `ImageChops.multiply/screen` para luces, `ImageDraw` con supermuestreo 3x para antialias. Fotos reales de personas y comida fotográfica son IMPOSIBLES; se sustituyen por ilustración/render estilizado coherente (decisión de diseño: estilo "ilustración vectorial con grano" en todas).

| id | sección | descripción y método | prop. | prior. |
|---|---|---|---|---|
| logo | preloader/header/footer | SVG: THE + WOK en Anton/pincel (trazo con `feTurbulence`+`feDisplacementMap` para borde irregular), "O" = wok de perfil + asa-palillos, llama en 3 trazos con degradado #FF5A1F->#FFC21A->#B31140. Versión crema y granate | 3:2 | alta |
| fx-embers | preloader | canvas 2D: 60 partículas, tamaño 1-3 px, ascenso con ruido, desvanecer, `globalCompositeOperation='lighter'` | pantalla | alta |
| bg-vignette | preloader | CSS radial-gradient #46160C -> #1A0C0A | pantalla | alta |
| hero-plate-bao | hero | PIL/SVG cenital: vaporera bambú (círculos concéntricos, anillos madera con grano y degradado), 5 bao con sombra y toque de brillo; halo verde con blur | 1:1 | alta |
| hero-plate-wonton | hero | cuenco crema + wontons (formas de gota plegada) en salsa roja con degradado y puntos de aceite brillante | 1:1 | alta |
| hero-plate-prawns | hero | cuenco con gambas (curvas en C, naranja) y chiles/cebolleta | 1:1 | alta |
| hero-plate-greens | hero | bok choy: hojas SVG verdes con nervaduras | 1:1 | media |
| hero-plate-duck | hero | lonchas de pato (elipses rojo-marrón con borde) en plato | 1:1 | media |
| hero-disc | hero | disco beige #E5C8A6 con ruido, anillo y texto curvo SVG `textPath` ("WOK HEI · BY THE SEA · FIRE & SMOKE") | 1:1 | alta |
| table-tray | set your table | bandeja circular marrón con borde de madera: degradado radial + ruido | 1:1 | alta |
| menu-icons x10 | craving | iconos ilustrados: dim sum, wok, fideos, arroz, cóctel, mocktail, té, postre... SVG 64px estilo plano con 2 tonos | 1:1 | media |
| dish-thumbs x12 | set your table | miniaturas circulares 96px de cada plato (reutilizar hero-plate-* recortadas con máscara) | 1:1 | media |
| band-clean | craving | banda azul petróleo con degradado, silueta SVG de manos/cuchillo y humo (ruido Perlin recortado) | 16:5 | baja |
| dining-strips x8 | dining | paneles verticales: ilustración de wok con llama, copa con cóctel, fideos, bar... degradado cálido + grano + viñeta | 3:5 | alta |
| dining-feature | dining | copa con cóctel ámbar (vector, reflejos) | 4:3 | media |
| card-box / card-duck | dining | packs ilustrados: cesta dim sum y pato laqueado (vector) | 16:10 | media |
| book-cover + pages | menú libro | libro 3D con CSS (perspective, rotateY); páginas crema con textura de papel (ruido + fibras); cubierta negra con caracteres 菜单 en dorado | 4:3 | alta |
| book-flame | menú | llama amarillo-naranja: SVG con 5 trazos orgánicos + `feTurbulence` animado + blur; fondo negro | 3:4 | alta |
| book-pages art x6 | menú | ilustraciones por página (fideos, bar de neón, rollo de asado, wok) | 3:4 | media |
| booking-portrait | reservas | IMPOSIBLE sin foto real (mujer con gafas). Sustituto: ilustración vectorial de silueta con gafas y neón (degradado magenta/cian + grano) | 4:5 | media |
| where-cards x4 | reservas | miniaturas 16:9 de zonas (barra, terraza, lounge, deck) ilustradas | 16:9 | baja |
| qr | reservas | QR falso con canvas (matriz aleatoria + 3 marcadores) | 1:1 | baja |
| cocktail-cards x8 | cócteles | cada uno: copa vector distinta (coupe, highball, old fashioned) sobre degradado de color de neón, con reflejos, rodajas de cítricos y grano; incluye persona -> IMPOSIBLE, se omite | 3:4 | alta |
| poster-special | carteles | composición PIL: fondo #B2113D, franja amarilla a 20°, plato de wontons vector, texto | 3:4 | media |
| poster-dimsum | carteles | idem con cesta de dim sum cenital y sello "22" | 3:4 | alta |
| poster-duck | carteles | idem con pato laqueado | 3:4 | baja |
| mood-cards x5 | mood | ilustraciones de escenas: mesa de brunch, copas, after-work, domingo... (vector + grano) | 4:5 | media |
| ribbon-text | cintas | SVG/CSS texto repetido con tipografía Anton; sin imagen | - | alta |
| mosaic-video | banda final | NO hay vídeo real: sustituto = canvas animado (llama + vapor Perlin sobre fondo oscuro) o loop CSS. Vídeo real de cocina es IMPOSIBLE | 16:9 | media |
| steam-fx | global | canvas de humo/vapor con ruido de valor, opacidad 0.15, `mix-blend-mode: screen` | pantalla | baja |
| footer-pattern | footer | patrón SVG sutil de nubes chinas/olas (seigaiha) a 6% de opacidad | tile | baja |
| og-image | meta | composición del logo sobre fondo granate | 1.91:1 | baja |
Retoque "tipo Photoshop" por código: degradados multi-parada, ruido de película, viñeta, halo/bloom (blur + screen), sombras proyectadas (blur + offset), duotono (mapa de gradiente sobre luminancia), máscaras de recorte circulares con borde suave, deformación de ola (`cv2.remap`).

## 7. Responsive
- El video muestra ambos [VIDEO]. Móvil 360-430 px: header con logo + hamburguesa que abre panel a pantalla completa vino (links grandes Anton, CTA "BOOK A TABLE" amarillo abajo); marquesina inferior fija; hero con círculo debajo del texto; "Set your table" con bandeja arriba + lista + barra TOTAL fija; menú libro de una página; reservas apiladas; carruseles con arrastre y "peek"; footer en 2 columnas.
- Escritorio [VIDEO] 1440 px, contenedor máx 1280 px, columnas 12. Hero 35/65; Set your table 40/40/20; reservas 40/60; footer 4 columnas.
- Tablet 768-1024 [PROPUESTA]: nav compacta (iconos), hero 45/55, libro a una página ancha, mosaico 2 columnas.
- Título del carrusel de cócteles ajusta con `clamp()` para no desbordar.

## 8. Supuestos y dudas
- La página real es muy larga; el video la recorre a velocidad de reel y muchos textos pequeños son ilegibles (~): descripciones de platos, chips, datos del footer. Se inventan en la maqueta.
- Los modos "Book in 3D / 3D view" aparecen como botones; no se ve qué hacen. [PROPUESTA]: omitir o abrir un plano de sala simple en canvas.
- Precios en ₹ y ciudad "Your City" son placeholders; confirmar con el cliente moneda, nombre del negocio (¿mantener "The Wok"?), carta real, horario y contacto.
- Sin backend: pedido y reserva solo simulados (confirmación en pantalla o enlace WhatsApp). Confirmar si el cliente quiere eso.
- Iconos/emblemas de los jugadores de cócteles incluyen personas: no se pueden sin fotos; se pide aprobación del enfoque ilustrado.
- Idioma: el video está en inglés; confirmar si el cliente quiere español.
- Color amarillo y naranja estimados (el video los comprime): se ajustarán en maqueta.
- Se ignoró el cromo del reel (@genz.webdeveloper, "repo", copyright 2026).
