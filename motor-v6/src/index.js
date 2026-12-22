/* Motor City 6 · la entrada estable (M2 del plan único, 22‑dic‑2026).
 * Un juego nuevo (Turno Cero) entra al motor solo por aquí: import { fisica, mundo, render } from '…/motor-v6/src/index.js'.
 * Cada grupo trae los módulos públicos con su nombre. Lo que no está aquí es interno y puede cambiar sin aviso.
 * Run City, que ya importa los módulos uno por uno, sigue igual: lo protege tests/contrato-run-city.mjs.
 * La versión está en motor-v6/VERSION.json y los cambios en motor-v6/CAMBIOS.md. */
import * as camara_camara from './camara/camara.js';
import * as camara_geometria from './camara/geometria.js';
import * as camara_three from './camara/three.js';
import * as entrada_controles from './entrada/controles.js';
import * as entrada_esquemas from './entrada/esquemas.js';
import * as entrada_preferencias from './entrada/preferencias.js';
import * as fisica_arcade from './fisica/arcade.js';
import * as fisica_carrera from './fisica/carrera.js';
import * as fisica_choquesTrafico from './fisica/choques-trafico.js';
import * as fisica_manejoCarrera from './fisica/manejo-carrera.js';
import * as fisica_redTrafico from './fisica/red-trafico.js';
import * as fisica_trafico from './fisica/trafico.js';
import * as fisica_trayectoriaVial from './fisica/trayectoria-vial.js';
import * as fisica_utileria from './fisica/utileria.js';
import * as mundo_ambiente from './mundo/ambiente.js';
import * as mundo_generico from './mundo/generico.js';
import * as mundo_gps from './mundo/gps.js';
import * as mundo_marcoTerritorial from './mundo/marco-territorial.js';
import * as mundo_redCiclo from './mundo/red-ciclo.js';
import * as mundo_sectores3d from './mundo/sectores-3d.js';
import * as mundo_superficie from './mundo/superficie.js';
import * as mundo_vidaUrbana from './mundo/vida-urbana.js';
import * as nucleo_bucle from './nucleo/bucle.js';
import * as nucleo_calidad from './nucleo/calidad.js';
import * as nucleo_escala from './nucleo/escala.js';
import * as nucleo_guardado from './nucleo/guardado.js';
import * as render_iluminacion from './render/iluminacion.js';
import * as render_oclusion from './render/oclusion.js';
import * as render_three from './render/three.js';
import * as render_utileria from './render/utileria.js';
import * as sonido_guardian from './sonido/guardian.js';
import * as sonido_rodar from './sonido/rodar.js';
export const camara = Object.freeze({ camara: camara_camara, geometria: camara_geometria, three: camara_three });
export const entrada = Object.freeze({ controles: entrada_controles, esquemas: entrada_esquemas, preferencias: entrada_preferencias });
export const fisica = Object.freeze({ arcade: fisica_arcade, carrera: fisica_carrera, choquesTrafico: fisica_choquesTrafico, manejoCarrera: fisica_manejoCarrera, redTrafico: fisica_redTrafico, trafico: fisica_trafico, trayectoriaVial: fisica_trayectoriaVial, utileria: fisica_utileria });
export const mundo = Object.freeze({ ambiente: mundo_ambiente, generico: mundo_generico, gps: mundo_gps, marcoTerritorial: mundo_marcoTerritorial, redCiclo: mundo_redCiclo, sectores3d: mundo_sectores3d, superficie: mundo_superficie, vidaUrbana: mundo_vidaUrbana });
export const nucleo = Object.freeze({ bucle: nucleo_bucle, calidad: nucleo_calidad, escala: nucleo_escala, guardado: nucleo_guardado });
export const render = Object.freeze({ iluminacion: render_iluminacion, oclusion: render_oclusion, three: render_three, utileria: render_utileria });
export const sonido = Object.freeze({ guardian: sonido_guardian, rodar: sonido_rodar });
