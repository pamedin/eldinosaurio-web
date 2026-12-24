# Web de eldinosaurio

Sitio estático, sin compilación. Todo lo que se publica está en `web/`.

- `web/canciones.js`: canciones, dónde se esconde cada una y fechas de la gira
- `web/letras.js`: letras, con el segundo en que empieza cada verso
- `web/habitacion.js`: navegación, sonido y museo
- `web/pintura.js`: los efectos de las pinturas (WebGL)
- `web/pulso.json`: intensidad de cada canción, diez veces por segundo; hay que añadir una entrada al sumar un audio
- `web/audio/`, `web/img/`: mp3 a 112 kbps e imágenes

- `functions/audio/`: entrega los mp3 por trozos, necesario para iPhone

En Cloudflare Pages: rama `main`, sin comando de compilación, directorio de salida `web`.

Música e imágenes © eldinosaurio. Todos los derechos reservados.
