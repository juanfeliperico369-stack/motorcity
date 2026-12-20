# Turno Cero · el código del juego

El juego de carreras de Medellín sobre **Motor City 6** (`../motor-v6/`). El estado y lo siguiente: `../docs/turno-cero/PLAN-VIVO.md`.

## La estructura (se llena por bloques de la T1)
```text
turno-cero/
├── index.html        la página (B1), importa ../motor-v6/src/
├── src/
│   ├── main.js       arranque, bucle y pausa
│   ├── carreras/     pique, sprint, circuito, derrape (B3)
│   ├── vehiculos/    los carros y la moto, formas propias (B5)
│   ├── taller/       el taller y la colección (B5)
│   ├── hud/          HUD pixel y minimapa (B6)
│   └── radio/        las emisoras (B7)
├── datos/            rutas, carreras y fichas en JSON
└── pruebas/          pruebas cortas en Node
```
- Lo genérico (vistas, grabado, motos, vuelo) va en `motor-v6/src/`, con su prueba.
- Guardado: `turnocero.v1`.
