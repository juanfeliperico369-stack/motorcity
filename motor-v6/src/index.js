/* Motor City 6 · la entrada estable (M2, 22-dic-2026).
   Turno Cero y los juegos nuevos entran al motor por aquí. Cada módulo va con su nombre de carpeta y archivo:
   import { fisica_manejoCarrera } from "./motor/src/index.js". Lo que exporta cada uno está en ../API.json.
   Run City puede seguir importando por ruta: el contrato (API.json) cubre las dos formas. */
export const VERSION = '6.5.0';
export * as nucleo_bucle from './nucleo/bucle.js';
export * as nucleo_calidad from './nucleo/calidad.js';
export * as nucleo_guardado from './nucleo/guardado.js';
export * as nucleo_escala from './nucleo/escala.js';
export * as camara_camara from './camara/camara.js';
export * as camara_geometria from './camara/geometria.js';
export * as camara_three from './camara/three.js';
export * as entrada_controles from './entrada/controles.js';
export * as entrada_esquemas from './entrada/esquemas.js';
export * as entrada_preferencias from './entrada/preferencias.js';
export * as fisica_arcade from './fisica/arcade.js';
export * as fisica_carrera from './fisica/carrera.js';
export * as fisica_manejoCarrera from './fisica/manejo-carrera.js';
export * as fisica_trafico from './fisica/trafico.js';
export * as fisica_redTrafico from './fisica/red-trafico.js';
export * as fisica_redPorPartes from './fisica/red-por-partes.js';
export * as fisica_choquesTrafico from './fisica/choques-trafico.js';
export * as fisica_trayectoriaVial from './fisica/trayectoria-vial.js';
export * as fisica_utileria from './fisica/utileria.js';
export * as mundo_gps from './mundo/gps.js';
export * as mundo_sectores3d from './mundo/sectores-3d.js';
export * as mundo_marcoTerritorial from './mundo/marco-territorial.js';
export * as mundo_vidaUrbana from './mundo/vida-urbana.js';
export * as mundo_superficie from './mundo/superficie.js';
export * as mundo_redCiclo from './mundo/red-ciclo.js';
export * as mundo_generico from './mundo/generico.js';
export * as mundo_ambiente from './mundo/ambiente.js';
export * as render_utileria from './render/utileria.js';
export * as render_oclusion from './render/oclusion.js';
export * as render_iluminacion from './render/iluminacion.js';
export * as sonido_rodar from './sonido/rodar.js';
export * as sonido_guardian from './sonido/guardian.js';
export * as grabado from './grabado/grabado.js';
export * as fisica_moto from './fisica/moto.js';
export * as fisica_vuelo from './fisica/vuelo.js';
export * as sonido_emisoras from './sonido/emisoras.js';
export * as grabado_entradas from './grabado/entradas.js';
export * as nucleo_medidor from './nucleo/medidor.js';
export * as render_lod from './render/lod.js';
export * as render_sol from './render/sol.js';
export * as render_fachadas from './render/fachadas.js';
export * as render_vias from './render/vias.js';
