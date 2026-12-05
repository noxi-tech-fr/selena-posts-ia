import { TYPES, CITATIONS, FICHE, secours, verifier } from './posts.js';

const $ = (id) => document.getElementById(id);
const demo = new URLSearchParams(location.search).has('demo');
let post = null, page = 0;

$('type').innerHTML = Object.entries(TYPES).map(([k, t]) => `<option value="${k}">${t.nom}</option>`).join('');
$('citation').innerHTML = CITATIONS.map((c, i) => `<option value="${i}">${c.texte.slice(0, 60)}…</option>`).join('');
$('fiche').value = localStorage.getItem('selena-fiche') || FICHE;
$('fiche').oninput = () => localStorage.setItem('selena-fiche', $('fiche').value);
$('reset').onclick = () => { $('fiche').value = FICHE; localStorage.removeItem('selena-fiche'); };
const majCit = () => { $('lab-cit').hidden = $('type').value !== 'citation'; };
$('type').onchange = majCit; majCit();

$('form').onsubmit = async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const d = { ...f, fiche: $('fiche').value, citation: f.type === 'citation' ? CITATIONS[+f.citation] : null };
  $('go').disabled = true; $('go').textContent = '🌙 La tempête écrit…';
  try {
    if (demo) { await new Promise((r) => setTimeout(r, 900)); post = secours(d); post.controles = verifier(post, d); post.source = 'demo'; }
    else post = await (await fetch('/api/generer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })).json();
    if (post.error) throw new Error(post.error);
    afficher(d);
  } catch (err) { alert('Oups : ' + err.message); }
  $('go').disabled = false; $('go').textContent = '⛈️ Générer le post';
};

function afficher(d) {
  $('resultat').hidden = false;
  $('source').textContent = post.source === 'ia' ? '✨ Écrit par l’IA (Gemini), à relire avant de publier' : `🛟 Post de secours écrit par le code${post.raison ? ' (' + post.raison + ')' : ''}`;
  $('legende').value = post.legende;
  $('tags').textContent = post.hashtags.join(' ');
  $('idee').textContent = post.idee_visuel;
  $('controles').innerHTML = post.controles.map((c) => `<li>${c.ok ? '✅' : '⚠️'} ${c.txt}</li>`).join('');
  post.pages = d.format === 'carrousel' && post.slides.length ? [post.accroche, ...post.slides] : [post.accroche];
  page = 0; dessiner();
}

$('prev').onclick = () => { page = Math.max(0, page - 1); dessiner(); };
$('next').onclick = () => { page = Math.min(post.pages.length - 1, page + 1); dessiner(); };
$('copier').onclick = async () => { await navigator.clipboard.writeText(`${$('legende').value}\n\n${post.hashtags.join(' ')}`); $('copier').textContent = 'Copié ✓'; setTimeout(() => ($('copier').textContent = 'Copier légende + hashtags'), 1500); };
$('png').onclick = () => { const a = document.createElement('a'); a.download = `selena-post-${page + 1}.png`; a.href = $('visuel').toDataURL('image/png'); a.click(); };

function lignes(ctx, texte, max) {
  const out = []; let l = '';
  for (const m of texte.split(' ')) { if (ctx.measureText(l + m).width > max && l) { out.push(l.trim()); l = ''; } l += m + ' '; }
  return [...out, l.trim()];
}

function dessiner() {
  const c = $('visuel'), ctx = c.getContext('2d'), W = 1080, H = 1350;
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1d2558'); g.addColorStop(.6, '#0b1026'); g.addColorStop(1, '#2a1640');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(207,214,234,.10)'; ctx.lineWidth = 2;
  for (let i = 0; i < 90; i++) { const x = (i * 137) % W, y = (i * 251) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 30, y + 90); ctx.stroke(); }
  ctx.fillStyle = '#f2d98b'; ctx.beginPath(); ctx.arc(860, 220, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#18204c'; ctx.beginPath(); ctx.arc(900, 195, 82, 0, Math.PI * 2); ctx.fill();
  const t = post.pages[page];
  let size = 76; ctx.font = `italic ${size}px Georgia, serif`;
  let ls = lignes(ctx, t, 860);
  while (ls.length > 7 && size > 44) { size -= 6; ctx.font = `italic ${size}px Georgia, serif`; ls = lignes(ctx, t, 860); }
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  const y0 = H / 2 - ((ls.length - 1) * size * 1.3) / 2;
  ls.forEach((l, i) => ctx.fillText(l, W / 2, y0 + i * size * 1.3));
  ctx.fillStyle = '#f2d98b'; ctx.fillRect(W / 2 - 60, H - 210, 120, 4);
  ctx.font = '600 40px Georgia, serif'; ctx.fillText('Séléna', W / 2, H - 140);
  ctx.font = '28px Georgia, serif'; ctx.fillStyle = '#cfd6ea'; ctx.fillText('~ Captive de la tempête ~ · Justine Combeau', W / 2, H - 92);
  const n = post.pages.length; $('nav').hidden = n < 2; $('num').textContent = `${page + 1} / ${n}`;
  if (n > 1) { ctx.font = '26px system-ui'; ctx.textAlign = 'right'; ctx.fillText(`${page + 1}/${n}`, W - 50, 70); }
}
