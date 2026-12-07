import test from 'node:test';
import assert from 'node:assert/strict';
import { hashtags, normaliser, verifier, secours, construirePrompt, choisirCitation } from '../public/posts.js';

test('hashtags sans doublon et 15 max', () => {
  const h = hashtags('question', 'romantique');
  assert.equal(new Set(h).size, h.length);
  assert.ok(h.length <= 15 && h.includes('#selena'));
});

test('le post de secours passe tous les contrôles', () => {
  const d = { type: 'citation', format: 'carrousel', ton: 'sombre', citation: choisirCitation(2) };
  const c = verifier(secours(d), d);
  assert.deepEqual(c.filter((x) => !x.ok), []);
});

test('détecte un spoiler et enlève les tirets cadratins', () => {
  const p = normaliser({ accroche: 'Le jour des noces — enfin', legende: 'Elle épouse son mari. Et toi ?' }, { type: 'citation', ton: 'romantique' });
  assert.ok(!p.accroche.includes('—'));
  assert.equal(verifier(p).find((x) => x.txt.startsWith('Spoiler')).ok, false);
});

test('le prompt contient la citation et demande des slides en carrousel', () => {
  const pr = construirePrompt({ type: 'citation', format: 'carrousel', ton: 'sombre', objectif: 'x', citation: choisirCitation(0) });
  assert.match(pr, /c'est moi qui ai fait la tempête/);
  assert.match(pr, /"slides"/);
});
