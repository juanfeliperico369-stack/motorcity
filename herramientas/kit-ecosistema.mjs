#!/usr/bin/env node
/* Reparte el kit común del autor a todos sus repositorios (los que estén clonados junto a motorcity):
     · PROTOCOLO-AUTOR.md en la raíz · docs/SKILLS-ECOSISTEMA.md · .cursor/rules/ecosistema.mdc
     · las skills del ecosistema en .claude/skills/ y .agents/skills/ (cada una desde su repositorio de origen)
     · una línea que apunta al protocolo en CLAUDE.md, AGENTS.md y GEMINI.md (los crea si el repositorio no tiene ninguno)
   Uso: node herramientas/kit-ecosistema.mjs [carpeta-con-los-repositorios]   (por defecto, la carpeta de arriba de motorcity)
   Es idempotente: correrlo dos veces no cambia nada. Edita las skills en su origen, nunca en las copias. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const KIT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'kit-ecosistema');
const BASE = path.resolve(process.argv[2] || path.join(KIT, '..', '..', '..'));
const ORIGEN = {   /* repositorio de origen → skills que reparte (por prefijo o nombre exacto) */
  motorcity: [/^motor-city-/], 'Run-City': [/^run-city-/, /^plan-vivo-y-relevo$/], RunRunZero: [/^run-scooter-/],
  MetroZero: [/^el-metro-(desarrollo|arte|calidad-movil)$/, /^medellin-fiel$/, /^coordinacion-multi-ia$/],
  doczero: [/^doc-element-desarrollo$/, /^metodo-del-autor$/], RobloxPower: [/^nucleo-unico-3d-roblox$/], unonexus: [/^industry-art$/], Planet: [/^planets-at-war-/], Duo: [/^duo-blaster-/],
  mazmorra: [/^mazmorra-desarrollo$/]
};
const repoDir = n => fs.readdirSync(BASE).find(d => d.toLowerCase() === n.toLowerCase());
const skills = [['protocolo-autor', path.join(KIT, 'protocolo-autor')]];
for (const [repo, pats] of Object.entries(ORIGEN)) {
  const d = repoDir(repo); if (!d) { console.warn('aviso: no está clonado', repo); continue; }
  const s = path.join(BASE, d, '.claude', 'skills'); if (!fs.existsSync(s)) continue;
  for (const k of fs.readdirSync(s)) if (pats.some(p => p.test(k)) && fs.existsSync(path.join(s, k, 'SKILL.md'))) skills.push([k, path.join(s, k)]);
}
const LINEA = '> **Protocolo del autor (vale para toda IA y manda sobre lo viejo): `PROTOCOLO-AUTOR.md`.** Las skills del ecosistema están en `.claude/skills/` y `.agents/skills/`; cómo instalarlas en cada IA: `docs/SKILLS-ECOSISTEMA.md`.';
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.cpSync(a, b, { recursive: true, force: true }); };
const repos = fs.readdirSync(BASE).filter(d => fs.existsSync(path.join(BASE, d, '.git')));
for (const r of repos) {
  const R = path.join(BASE, r);
  cp(path.join(KIT, 'PROTOCOLO-AUTOR.md'), path.join(R, 'PROTOCOLO-AUTOR.md'));
  cp(path.join(KIT, 'SKILLS-ECOSISTEMA.md'), path.join(R, 'docs', 'SKILLS-ECOSISTEMA.md'));
  cp(path.join(KIT, 'cursor.mdc'), path.join(R, '.cursor', 'rules', 'ecosistema.mdc'));
  for (const [k, src] of skills) for (const dst of ['.claude', '.agents']) { const to = path.join(R, dst, 'skills', k); if (path.resolve(to) !== path.resolve(src)) { fs.rmSync(to, { recursive: true, force: true }); cp(src, to); } }
  const docs = ['CLAUDE.md', 'AGENTS.md', 'GEMINI.md'].filter(f => fs.existsSync(path.join(R, f)));
  if (!docs.length) for (const f of ['CLAUDE.md', 'AGENTS.md']) { fs.writeFileSync(path.join(R, f), `# Instrucciones para agentes (Claude, Codex, Gemini, Cursor…) · ${r}\n\n${LINEA}\n\n- Lee primero \`README.md\` y, si existen, \`docs/PLAN-VIVO.md\` y el relevo vigente en \`docs/\`.\n`); docs.push(f + ' (nuevo)'); }
  else for (const f of docs) {
    const p = path.join(R, f); let t = fs.readFileSync(p, 'utf8'); if (t.includes('PROTOCOLO-AUTOR.md')) continue;
    const i = t.indexOf('\n\n'); t = i > 0 && t.startsWith('#') ? t.slice(0, i) + '\n\n' + LINEA + t.slice(i) : LINEA + '\n\n' + t; fs.writeFileSync(p, t);
  }
  console.log('✓', r.padEnd(14), skills.length, 'skills ·', docs.join(', '));
}
