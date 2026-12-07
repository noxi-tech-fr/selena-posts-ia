// Logique partagée navigateur + fonction Vercel : le code calcule et vérifie, l'IA restitue.

export const FICHE = `Titre : Séléna ~ Captive de la tempête ~, tome 1 (fantasy romance, autrice Justine Combeau, auto-édition, version de lecture novembre 2026, tome 2 à paraître).
Pitch : le jour de ses douze ans fêtés en avance, Séléna (surnommée Léna) perd le contrôle de sa magie du vent. Une tornade ravage la fête, emporte ses parents et Nick, le garçon qu'elle aime. Convaincue d'être un monstre, elle grandit enfermée dans une forteresse autour de son cœur et écrit ses secrets à Dies, son journal. Mais la tempête n'a pas dit son dernier mot, et les mensonges des adultes non plus.
Personnages : Séléna / Léna (héroïne, magie du vent, culpabilité, journal à Dies) ; Nick Fenrir, dit Nono (disparu dans la tempête, lien avec les loups) ; Maëlys (celle qui la recueille, magie tiède et apaisante) ; Elowen (la plus puissante magicienne, vit à Lunareth) ; Elyra (jeune fille de son âge, n'aime pas James) ; James et Liam (amis de Solvane) ; NoX (une présence liée à son ombre).
Lieux : l'allée des Saules, Solvane, Lunareth, Harmonia et ses canaux, les Portes d'Elenmyr, Ulvaren le pays des loups, Nyxhal le pays des vampires.
Thèmes : culpabilité, deuil, peur de soi-même, magie qui naît de l'émotion, vérité cachée, romance qui prend son temps, se battre contre ses démons.
Ton : poétique, émouvant, sombre puis lumineux, journal intime à la première personne en ouverture de chapitre.`;

export const SPOILERS = ['mariage', 'mari', 'noces', 'épouse', 'la demande', 'velmorra', 'retrouvé vivant', 'est vivant', 'revient', 'mensonge de', 'la savante'];

export const CITATIONS = [
  { texte: "Si quelqu'un lit ça un jour : c'est moi qui ai fait la tempête.", qui: 'Séléna' },
  { texte: 'Au lieu de s’apaiser, le vent répondit à son effroi.', qui: 'Prologue' },
  { texte: 'Tu as érigé une forteresse autour de ton cœur, mais ta magie fait partie de toi.', qui: 'Maëlys' },
  { texte: "Maëlys dit que ce n'est pas la magie qui veut tout détruire, que c'est ma peur.", qui: 'Séléna' },
  { texte: 'Tu es la seule chose à moi qui soit sortie intacte des décombres.', qui: 'Séléna, à Dies' },
  { texte: 'Et le silence retomba, lourd, suffocant.', qui: 'Prologue' },
  { texte: 'Le vent retomba aussitôt, comme un chien qu’on rappelle.', qui: 'Chapitre II' },
  { texte: "L'âge où la magie s'ancre dans l'âme et cherche à s'exprimer, quoi qu'il en coûte.", qui: 'Elowen' },
];

export const TYPES = {
  citation: { nom: 'Citation teaser', consigne: 'Mets en valeur la citation fournie, sans la modifier, et donne envie de connaître la suite.' },
  personnage: { nom: 'Portrait de personnage', consigne: 'Présente le personnage choisi : ce qu’il veut, ce qu’il cache, sans spoiler.' },
  univers: { nom: 'Lieu de l’univers', consigne: 'Fais voyager dans un lieu de l’univers, avec des sensations (vent, odeurs, lumière).' },
  question: { nom: 'Question aux lecteurs', consigne: 'Pose une question qui fait réagir en commentaire (dilemme, “et toi ?”).' },
  coulisses: { nom: 'Coulisses d’écriture', consigne: 'Raconte un moment vrai d’autrice (écriture, doutes, Ayla la chatte qui ronronne), lié au livre.' },
  lecture: { nom: 'Appel à la lecture', consigne: 'Donne envie de lire le tome 1 et invite à suivre le compte pour le tome 2.' },
};

const BASE_TAGS = ['#selena', '#captivedelatempete', '#romanfantasy', '#fantasyromance', '#autoedition', '#autricefrancaise'];
const TAGS = {
  citation: ['#citationlivre', '#booktokfrance', '#extraitdelivre'],
  personnage: ['#personnage', '#characterart', '#bookstagramfrance'],
  univers: ['#worldbuilding', '#mondeimaginaire', '#fantasy'],
  question: ['#bookstagramfrance', '#lecturedujour', '#booktokfrance'],
  coulisses: ['#ecriture', '#autrice', '#writingcommunity', '#chatdecrivain'],
  lecture: ['#pal', '#avislecture', '#nouveaute', '#livreaddict'],
};
const TON_TAGS = { romantique: ['#romance', '#slowburn'], sombre: ['#darkfantasy', '#magie'], mysterieux: ['#mystere', '#magie'] };

/** Hashtags calculés par le code (pas par l'IA) : base + type + ton, sans doublon, 15 maximum. */
export function hashtags(type, ton) {
  return [...new Set([...BASE_TAGS, ...(TAGS[type] || []), ...(TON_TAGS[ton] || [])])].slice(0, 15);
}

/** Citation tirée de la banque, choisie par le code (seed = numéro pour varier). */
export function choisirCitation(seed = 0) {
  return CITATIONS[Math.abs(seed) % CITATIONS.length];
}

export function construirePrompt(d, fiche = FICHE) {
  const t = TYPES[d.type] || TYPES.citation;
  const cit = d.citation ? `\nCitation à utiliser telle quelle : « ${d.citation.texte} » (${d.citation.qui})` : '';
  const slides = d.format === 'carrousel' ? '"slides": ["4 textes de slide courts (max 120 caractères), la dernière = appel à l’action"],' : '';
  return `Tu es la community manager de Justine Combeau, autrice du roman ci-dessous. Tu écris UN post Instagram (tutoiement, français, émojis sobres : ⛈️🌙🐺📖🖤).
${fiche}
Type de post : ${t.nom}. ${t.consigne}
Personnage ou lieu mis en avant : ${d.focus || 'au choix'}. Ton : ${d.ton}. Objectif : ${d.objectif}.${cit}
Règles : aucun spoiler (ne révèle rien de la fin, de mariages, de retours de disparus), n'invente aucun fait absent de la fiche, pas de tiret cadratin, pas de hashtags (le code les ajoute), légende de 400 à 900 caractères avec une accroche forte en première ligne et une question ou un appel à l'action à la fin.
Réponds en JSON : {"accroche": "texte du visuel, max 90 caractères", ${slides} "legende": "...", "idee_visuel": "une idée d'image ou de photo à faire, 1 phrase"}`;
}

const str = (v, max) => String(v ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, max);

/** Nettoie la réponse de l'IA et ajoute les éléments calculés par le code. */
export function normaliser(r, d) {
  return {
    accroche: str(r.accroche, 120).replace(/—/g, ','),
    slides: Array.isArray(r.slides) ? r.slides.map((s) => str(s, 160).replace(/—/g, ',')).filter(Boolean).slice(0, 6) : [],
    legende: str(r.legende, 2000).replace(/—/g, ','),
    idee_visuel: str(r.idee_visuel, 240),
    hashtags: hashtags(d.type, d.ton),
    citation: d.citation || null,
  };
}

/** Contrôles faits par le code avant publication : l'humain valide ensuite. */
export function verifier(p, d = {}) {
  const tout = `${p.accroche} ${p.slides.join(' ')} ${p.legende}`.toLowerCase();
  const total = p.legende.length + 2 + p.hashtags.join(' ').length;
  const spoil = SPOILERS.filter((m) => new RegExp(`(^|[^a-zà-ÿ])${m}([^a-zà-ÿ]|$)`).test(tout));
  const c = [
    { ok: !!p.accroche && p.accroche.length <= 90, txt: `Accroche du visuel : ${p.accroche.length}/90 caractères` },
    { ok: total <= 2200, txt: `Légende + hashtags : ${total}/2200 caractères` },
    { ok: p.hashtags.length <= 30, txt: `${p.hashtags.length} hashtags (max 30)` },
    { ok: spoil.length === 0, txt: spoil.length ? `Spoiler possible : ${spoil.join(', ')}` : 'Aucun mot spoiler détecté' },
    { ok: /\?|commente|dis-moi|abonne|suis/i.test(p.legende.slice(-220)), txt: 'Appel à l’action en fin de légende' },
  ];
  if (d.format === 'carrousel') c.push({ ok: p.slides.length >= 3, txt: `${p.slides.length} slides de carrousel` });
  if (p.citation) c.push({ ok: tout.includes(p.citation.texte.toLowerCase().slice(0, 30)), txt: 'Citation reprise mot pour mot' });
  return c;
}

/** Post de secours écrit par le code (mode démo ou IA indisponible). */
export function secours(d) {
  const cit = d.citation || choisirCitation(0);
  const r = {
    accroche: d.type === 'citation' ? `« ${cit.texte} »` : `Et si ta magie naissait de ta peur ?`,
    slides: ['Elle avait onze ans.', 'Le vent a répondu à sa peur.', 'Depuis, elle se croit un monstre.', 'Séléna, tome 1. Le lien est en bio 📖'],
    legende: `⛈️ « ${cit.texte} »\n\nSéléna avait onze ans quand le vent a répondu à sa peur. Depuis, elle écrit ses secrets à Dies, son journal, et se bat contre ses propres démons.\n\nSéléna ~ Captive de la tempête ~, une fantasy romance qui prend son temps, entre deuil, magie et vérités cachées. 🌙\n\nEt toi, tu pardonnerais à quelqu'un qui a déclenché la tempête ? Dis-moi en commentaire 🖤`,
    idee_visuel: 'Un livre ouvert près d’une fenêtre sous la pluie, lumière bleue, une plume posée sur la page.',
  };
  return normaliser(r, { ...d, citation: cit });
}
