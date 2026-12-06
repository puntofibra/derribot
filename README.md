# DERRIBOT 🤏🚀

Juego tipo tirachinas: lanza a Lucas y sus amigos robots con **las manos** (cámara) y derriba las torres de los virus.
Usa el motor de manos de [HOLOMANOS](https://puntofibra.github.io/holomanos/) y física real Box2D (planck.js).

Jugar: https://puntofibra.github.io/derribot/

| Gesto | Acción |
|---|---|
| 🤏 Pellizcar y tirar hacia atrás | Tensar el tirachinas |
| 🖐️ Abrir los dedos | Lanzar |
| ✊ Puño (o pellizco) en el aire | Poder del robot |
| 🙌 Juntar las manos | Reiniciar nivel |

Robots: LUCAS (golpe), TRIPLE (se divide en 3), BOMBA (explota), TURBO (acelerón).

## Imágenes propias
Las imágenes están en `img/` (webp, separadas de las tiras de ChatGPT). Se cargan desde `IMAGENES` en `index.html`:
`tiro_n`, `tiro_t`, `tiro_b`, `tiro_v`, `malo`, `jefe`, `nucleo`, `tirachinas`.

## Niveles
Se definen en `niveles.js` con piezas (`marco`, `poste`, `tabla`, `caja`, `malo`, `jefe`, `nucleo`, `base`).
