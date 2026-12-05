// L'IA restitue : écrit le post à partir de la fiche du roman. Le code choisit la citation, calcule les hashtags et vérifie.
import { generateJson } from './_gemini.js';
import { TYPES, FICHE, construirePrompt, normaliser, verifier, secours } from '../public/posts.js';

const hits = new Map();
const str = (v, max) => String(v ?? '').trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST uniquement' });
  const ip = String(req.headers['x-forwarded-for'] || 'local').split(',')[0];
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  if (recent.length >= 30) return res.status(429).json({ error: 'Trop de posts cette heure-ci.' });
  hits.set(ip, [...recent, now]);

  const b = req.body || {};
  const d = {
    type: TYPES[b.type] ? b.type : 'citation',
    format: b.format === 'carrousel' ? 'carrousel' : 'post',
    ton: ['romantique', 'sombre', 'mysterieux'].includes(b.ton) ? b.ton : 'mysterieux',
    objectif: str(b.objectif, 120) || 'faire découvrir le roman',
    focus: str(b.focus, 80),
    citation: b.citation?.texte ? { texte: str(b.citation.texte, 300), qui: str(b.citation.qui, 60) } : null,
  };
  const fiche = str(b.fiche, 6000) || FICHE;

  try {
    const p = normaliser(await generateJson(construirePrompt(d, fiche), { temperature: 0.85 }), d);
    if (!p.legende || !p.accroche) throw new Error('réponse incomplète');
    res.status(200).json({ ...p, controles: verifier(p, d), source: 'ia' });
  } catch (e) {
    const p = secours(d);
    res.status(200).json({ ...p, controles: verifier(p, d), source: 'secours', raison: e.code === 'no_key' ? 'Clé Gemini absente' : 'IA indisponible' });
  }
}
