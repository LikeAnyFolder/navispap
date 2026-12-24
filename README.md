# Hasta el fin

Regalo navideño para celular y escritorio. Incluye cartas, poemas, preguntas y concursos de música chilena.

## Probar en tu PC

Ejecuta `node server.js` y abre http://localhost:3000. Puedes elegir otro puerto con la variable `PORT`. En **Nosotros**, toca una respuesta para compartirla. El botón «Invitar a mi amor» crea un enlace para entrar a la misma sala. El servidor guarda las respuestas en `respuestas-privadas.json`.

Un enlace localhost solo funciona en el dispositivo que ejecuta el servidor. Para jugar a distancia, publica la web y conecta la base de datos como se indica abajo.

## Publicar con GitHub Pages y Cloudflare D1

GitHub Pages aloja archivos estáticos. Para compartir respuestas sin mantener el PC encendido, el proyecto incluye un servidor de Cloudflare Workers conectado a D1 en la carpeta `cloud/`. Cloudflare ofrece un plan gratuito con límites de uso. Consulta https://developers.cloudflare.com/d1/platform/pricing/ .

1. Crea una cuenta de Cloudflare y abre una terminal en `cloud`.
2. Ejecuta `npx wrangler login` para iniciar sesión.
3. Ejecuta `npx wrangler d1 create hasta-el-fin`.
4. Copia el identificador de la base creada en `database_id` de `cloud/wrangler.jsonc`.
5. Ejecuta `npx wrangler d1 execute hasta-el-fin --remote --file=./schema.sql`.
6. Ejecuta `npx wrangler deploy`. Copia la dirección HTTPS que muestra.
7. Al comienzo de `contenido.js`, asigna esa dirección a `salaServidorPredeterminado`. La dirección queda configurada para ambos dispositivos.
8. Publica los archivos estáticos en GitHub Pages. Abre **Nosotros** y comparte el enlace de invitación.

El código de sala permite leer y escribir a quien lo conozca. Compártelo solo con tu pareja. Las respuestas quedan almacenadas en la base de datos de Cloudflare. Eviten incluir información que no quieran guardar allí. El código no sustituye una cuenta personal.

Guía oficial de D1 https://developers.cloudflare.com/d1/get-started/

## Música incluida

La lista está en `regaloPlaylist` al comienzo de `contenido.js`. Los archivos se leen desde la carpeta `musica/`. Empieza con «Un amor violento», «Este donde esté» y «Esta noche». El reproductor avanza automáticamente y permite elegir cualquier tema desde la lista.

La música intenta comenzar al abrir la web. Si el navegador bloquea el audio automático, comienza con el primer toque o pulsación de tecla en la página. Los controles permiten pausar, reanudar, avanzar y retroceder. Para publicar, incluye la carpeta `musica/` con los archivos que tengas permiso de compartir.

## Personalizar

Las cartas están en `cartas.js` y los poemas en `amor.js`. La ilustración de portada está en `carretera.svg`.

## Archivos de la web

Publica `index.html`, `regalo.html`, `amor.js`, `cartas.js`, `contenido.js`, `diario.js`, `diario.css`, `escena.js`, `carretera.svg`. Incluye también la carpeta `musica/`. No publiques archivos de respuestas privadas. La portada utiliza una ilustración SVG adaptable. Las preguntas musicales enlazan las fichas de MúsicaPopular.cl.
