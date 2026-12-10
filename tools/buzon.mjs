// Buzón cifrado de Bocado (AES-256-GCM, clave PBKDF2-SHA256). La contraseña nunca va al repo.
// Uso:  BUZON_PASS='...' node tools/buzon.mjs show
//       BUZON_PASS='...' node tools/buzon.mjs add nuevos.json    (array de elementos)
//       BUZON_PASS='...' node tools/buzon.mjs seal claro.json    (cifra un {"items":[...]} completo)
// Borra solo elementos de más de 30 días. Nunca reutiliza ids.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as wc } from 'node:crypto';
const FILE = new URL('../inbox.json', import.meta.url);
const pw = process.env.BUZON_PASS;
if (!pw) { console.error('Falta BUZON_PASS'); process.exit(1); }
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u => Buffer.from(u).toString('base64'), ub = s => new Uint8Array(Buffer.from(s, 'base64'));
async function key(salt, it, use) {
  const base = await wc.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return wc.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: it, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, [use]);
}
async function open() {
  const j = JSON.parse(readFileSync(FILE, 'utf8'));
  if (!j.enc) return j;
  const k = await key(ub(j.enc.salt), j.enc.it, 'decrypt');
  return JSON.parse(dec.decode(await wc.subtle.decrypt({ name: 'AES-GCM', iv: ub(j.enc.iv) }, k, ub(j.enc.ct))));
}
async function seal(obj) {
  const cut = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  obj.items = (obj.items || []).filter(i => !i.d || i.d >= cut);
  const salt = wc.getRandomValues(new Uint8Array(16)), iv = wc.getRandomValues(new Uint8Array(12)), it = 210000;
  const k = await key(salt, it, 'encrypt');
  const ct = await wc.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(obj)));
  writeFileSync(FILE, JSON.stringify({ v: 2, enc: { alg: 'AES-256-GCM/PBKDF2-SHA256', it, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) } }) + '\n');
  return obj.items.length;
}
const [cmd, arg] = process.argv.slice(2);
if (cmd === 'show') console.log(JSON.stringify(await open(), null, 1));
else if (cmd === 'add') {
  const cur = await open(), add = JSON.parse(readFileSync(arg, 'utf8'));
  const ids = new Set(cur.items.map(i => i.id));
  for (const i of add) { if (!i.id || ids.has(i.id)) throw new Error('id repetido o vacío: ' + i.id); ids.add(i.id); }
  cur.items.push(...add); console.log('elementos en el buzón:', await seal(cur));
} else if (cmd === 'seal') console.log('elementos en el buzón:', await seal(JSON.parse(readFileSync(arg, 'utf8'))));
else console.error('Comandos: show | add <archivo> | seal <archivo>');
