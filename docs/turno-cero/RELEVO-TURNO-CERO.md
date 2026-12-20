# Turno Cero · el relevo (al día: 20‑dic‑2026)

## 1. El prompt para quien siga
> Eres el Claude a cargo de **Turno Cero**, el juego de carreras 3D de Medellín sobre Motor City 6. Tu repositorio es `juanfeliperico369-stack/motorcity` (el código en `turno-cero/`, el motor en `motor-v6/`); `Run-City` es de solo lectura y de ahí sale el mundo. Lee la skill `turno-cero` (`.claude/skills/turno-cero/SKILL.md`), luego este relevo, `docs/turno-cero/PLAN-T1.md` y `docs/turno-cero/BIBLIA-TURNO-CERO.md`, y sigue con la primera fase del plan que no esté **Completado**. Trabaja el código a fondo y verifícalo por la sintaxis y la conexión de los archivos; las pruebas largas, solo cuando el autor las pida. Nada de chat de avance ni capturas. Cada versión, profesional y completa, con diseño original y divertida. Al cerrar, actualiza los estados del plan, la bitácora, el buzón y este relevo.

## 2. Lo último (20‑dic‑2026, el Claude de Turno Cero)
| Lo pedido | Estado |
|---|---|
| Tomar el mando de Turno Cero y comprender el proyecto | Completado |
| Estabilizar: el motor sano (`dist/` reconstruido en 5.10.0; 146 de 146 en `node motor.mjs prueba`; las 36 de Node de `motor-v6` en verde, y las 4 de Orbe corren en la CI con los datos de Run City) | Completado |
| El mundo de la T1 en `turno-cero/mundo/valle/` (353 sectores, 7,3 MB), validado con el cargador del motor | Completado |
| Las preguntas T‑1 a T‑7: el autor dijo «haz lo que mejor convenga»; las propuestas quedan adoptadas (`PLAN-T1.md` § 1) | Completado |
| El plan vivo de la T1 y la skill `turno-cero` (también en `.agents/skills/`) | Completado |
| Compartir las skills a los demás repositorios (lo hace la sección del motor, `docs/PLAN-FASES.md` fase E) e investigar juegos parecidos | En proceso · No completado |
| La T1.1, la escena jugable en El Poblado (`turno-cero/index.html`, `src/`): adaptada, verificada por sintaxis, ids, importaciones y el GPS real | En proceso: falta jugarla a 412 × 860 |

## 3. Lo siguiente, en orden
1. **T1.1, cerrar:** el tráfico y la gente de Run City en la escena (`motor-v6/src/fisica/trafico.js` y `mundo/vida-urbana.js`); jugarla cuando el autor lo pida.
2. **T1.2:** las cuatro vistas en el motor, como perfiles nuevos de la cámara, sin cambiar la cámara única que usa Run City.
3. Lo demás del `PLAN-T1.md` § 3.
