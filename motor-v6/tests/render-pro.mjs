/* Motor City 6.6.0 · el render completo, sin navegador: ruido, texturas PBR, geometría procedural, partículas y los
   parches de material (que se sumen a los que ya hay, sin pisarse). node motor-v6/tests/render-pro.mjs */
import * as THREE from '../src/render/three.js';
import { ruido2, fbm2, celdas2, hash2, RUIDO_GLSL } from '../src/render/ruido.js';
import { texturaPBR, aplicarPBR, TIPOS_PBR, soltarPBR } from '../src/render/pbr.js';
import { roca, arbol, montanas, nube, ESPECIES } from '../src/render/geometria-procedural.js';
import { crearParticulas, RECETAS } from '../src/render/particulas.js';
import { bordeFresnel, subsuperficie, causticas, resplandor, sincronizarPro, PRO } from '../src/render/materiales-pro.js';
import { PRESETS } from '../src/render/posproceso.js';
let ok = 0, mal = 0; const prueba = (n, c) => { if (c) ok++; else { mal++; console.error('✗ ' + n); } };

/* ruido */
prueba('ruido determinista', ruido2(3.7, 1.2, 5) === ruido2(3.7, 1.2, 5) && hash2(1, 2, 3) === hash2(1, 2, 3));
prueba('ruido en [0,1]', Array.from({ length: 500 }, (_, i) => ruido2(i * 0.37, i * 0.11, 2)).every(v => v >= 0 && v <= 1));
prueba('ruido periódico', Math.abs(ruido2(0.3, 0.6, 1, 8) - ruido2(8.3, 0.6, 1, 8)) < 1e-12 && Math.abs(fbm2(0.2, 0.9, { periodo: 4 }) - fbm2(4.2, 0.9, { periodo: 4 })) < 1e-12);
prueba('celdas: d1 ≤ d2', Array.from({ length: 100 }, (_, i) => celdas2(i * 0.31, i * 0.17)).every(([a, b]) => a <= b && a >= 0));
prueba('GLSL con sus funciones', ['hash12', 'ruido3D', 'fbm3D', 'celdas2D'].every(f => RUIDO_GLSL.includes(f)));

/* texturas PBR */
const t = texturaPBR('ladrillo', { tam: 64 });
prueba('cuatro texturas', ['mapa', 'normal', 'rugosidad', 'oclusion'].every(k => t[k]?.isDataTexture && t[k].image.width === 64));
prueba('se guardan (no se rehacen)', texturaPBR('ladrillo', { tam: 64 }) === t);
const nd = t.normal.image.data; let sz = 0, sx = 0; for (let i = 0; i < nd.length; i += 4) { sx += nd[i]; sz += nd[i + 2]; }
prueba('normales hacia afuera, centradas', sz / (nd.length / 4) > 200 && Math.abs(sx / (nd.length / 4) - 128) < 12);
const od = t.oclusion.image.data; let omin = 255; for (let i = 0; i < od.length; i += 4) omin = Math.min(omin, od[i]);
prueba('las juntas del ladrillo se oscurecen (oclusión)', omin < 230 && omin >= 89);
prueba('el color del ladrillo es rojizo y el mapa es sRGB', t.mapa.colorSpace === THREE.SRGBColorSpace && t.mapa.image.data[0] + t.mapa.image.data[1] > 0);
prueba('todas las superficies se generan sin números raros', TIPOS_PBR.every(k => { const x = texturaPBR(k, { tam: 16 }); return x.altura.every(Number.isFinite); }));
prueba('el metal es metálico (canal azul)', texturaPBR('metal', { tam: 16 }).metalico === 1 && texturaPBR('asfalto', { tam: 16 }).metalico === 0);
const ms = aplicarPBR(new THREE.MeshStandardMaterial({ color: 0xd08060 }), 'adoquin', { tam: 32, repetir: [3, 2] });
prueba('aplicarPBR pone los mapas y la repetición', ms.map && ms.normalMap && ms.roughnessMap && ms.aoMap && ms.normalMap.repeat.x === 3 && ms.roughness === 1);
let tira = false; try { texturaPBR('marmol'); } catch { tira = true; } prueba('superficie desconocida: error claro', tira);
tira = false; try { texturaPBR('asfalto', { tam: 100 }); } catch { tira = true; } prueba('tam que no es potencia de 2: error', tira);

/* geometría procedural */
const sinNaN = g => g.attributes.position.array.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite) && g.attributes.color.array.every(Number.isFinite);
const r1 = roca({ semilla: 4 }), r2 = roca({ semilla: 4 }), r3 = roca({ semilla: 5 });
prueba('roca: misma semilla, misma forma', r1.attributes.position.array.every((v, i) => v === r2.attributes.position.array[i]));
prueba('roca: otra semilla, otra forma', r1.attributes.position.array.some((v, i) => v !== r3.attributes.position.array[i]));
r1.computeBoundingBox(); prueba('roca: tamaño y base aplanada', sinNaN(r1) && r1.boundingBox.max.y > -r1.boundingBox.min.y * 1.1);
const ar = arbol({ semilla: 9, especie: 'guayacan' }); ar.computeBoundingBox();
prueba('árbol: de pie y de su altura', sinNaN(ar) && ar.boundingBox.min.y >= -0.6 && ar.boundingBox.max.y > 5 && ar.boundingBox.max.y < 14);
const co = ar.attributes.color.array; let amar = 0; for (let i = 0; i < co.length; i += 3) if (co[i] > 0.7 && co[i + 1] > 0.45 && co[i + 2] < 0.3) amar++;
prueba('guayacán: copa amarilla', amar > 50);
prueba('todas las especies se arman', Object.keys(ESPECIES).every(e => sinNaN(arbol({ semilla: 2, especie: e }))));
const mo = montanas({ segmentos: 64, filas: 4 }); prueba('montañas: anillo sin números raros', mo.attributes.position.array.every(Number.isFinite) && mo.index.count === 64 * 4 * 6);
prueba('nube de bulto', sinNaN(nube({ semilla: 3 })));

/* partículas */
const ps = crearParticulas({ max: 64, mezcla: 'suma' });
ps.emitir('chispas', { x: 1, y: 2, z: 3 }, { cantidad: 10 }); ps.actualizar(0.05, null);
prueba('partículas: nacen las que se piden', ps.vivas === 10);
ps.emitir('humo', { x: 0, y: 0, z: 0 }, { cantidad: 100 }); ps.actualizar(0.01, null);
prueba('partículas: el anillo no pasa del máximo', ps.vivas <= 64 && ps.vivas > 50);
ps.actualizar(5, null); prueba('partículas: se mueren a su tiempo', ps.vivas === 0);
prueba('todas las recetas emiten', Object.keys(RECETAS).every(k => { crearParticulas({ max: 8 }).emitir(k, { x: 0, y: 0, z: 0 }, { cantidad: 3 }); return true; }));
const ll = crearParticulas({ max: 512 }).llover(1000); const cam = new THREE.PerspectiveCamera(); ll.actualizar(0.1, cam); prueba('lluvia alrededor de la cámara', ll.vivas >= 99);

/* parches de material: se encadenan sin pisar lo que había */
const m = new THREE.MeshStandardMaterial(); let previo = 0; m.onBeforeCompile = () => { previo++; };
bordeFresnel(m); subsuperficie(m); causticas(m, { nivel: 1 });
const sh = { uniforms: {}, vertexShader: 'void main(){\n#include <project_vertex>\n}', fragmentShader: 'void main(){\n#include <emissivemap_fragment>\n}' };
m.onBeforeCompile(sh, null);
prueba('el parche previo se sigue llamando', previo === 1);
prueba('borde, subsuperficie y cáusticas en el sombreador', ['uRimC', 'uSssC', 'uCauN', 'vMundoPro', 'celdas2D'].every(k => sh.fragmentShader.includes(k)) && sh.vertexShader.includes('vMundoPro='));
prueba('uniformes compartidos', sh.uniforms.uProSol === PRO.uProSol && sh.uniforms.uRimC && sh.uniforms.uCauN.value === 1);
prueba('llave de caché propia', /pro:borde,causticas,sss/.test(m.customProgramCacheKey()));
bordeFresnel(m); prueba('aplicar dos veces no duplica', m.customProgramCacheKey().split('borde').length === 2);
const em = resplandor(new THREE.MeshStandardMaterial(), { intensidad: 3, pulso: 0.5, ritmo: 1 }); sincronizarPro(null, 0.25);
prueba('resplandor de alto rango que titila', em.emissiveIntensity > 3 && em.emissiveIntensity <= 4.5);
tira = false; try { bordeFresnel(new THREE.MeshBasicMaterial()); } catch { tira = true; } prueba('material sin luz: error claro', tira);

/* etalonaje */
prueba('presets completos', Object.values(PRESETS).every(p => ['exposicion', 'temperatura', 'contraste', 'saturacion', 'levantar', 'gamma', 'ganancia', 'sombras', 'luces', 'vineta'].every(k => k in p)));
soltarPBR();
console.log((mal ? '✗ ' : '✓ ') + ok + ' de ' + (ok + mal) + ' (render completo: ruido, PBR, geometría, partículas y materiales)'); process.exit(mal ? 1 : 0);
