// Folds the WebAssembly, the browser layer and the font into one page.
import fs from 'node:fs'; const d = new URL('.', import.meta.url).pathname, r = (f, e) => fs.readFileSync(d + f, e);
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], win = +r('src/game.blood', 'utf8').match(/NEEDS: \[u32; 6\] = \[.*?(\d+)\]/)[1];
const put = { __WINWORD__: WORDS[win] || String(win), __WIN__: String(win), __FONT__: r('web/dela.woff2', 'base64'), __LINES__: JSON.stringify(JSON.parse(r('web/lines.json', 'utf8')).map(l => [l.when, l.text])), __VOICE__: fs.existsSync(d + 'web/voice.json') ? r('web/voice.json', 'utf8') : '{}', __HITS__: r('web/hits.json', 'utf8'), __SHIM__: r('web/shim.js', 'utf8').replace('export function', 'function'), __WASM__: r('out/game.wasm', 'base64') };
let h = r('web/page.html', 'utf8'); for (const k in put) { if (k !== '__WIN__' && h.split(k).length !== 2) throw Error(k); h = h.replace(k, () => put[k]); }
fs.writeFileSync(d + 'out/index.html', h); console.log('out/index.html', (h.length / 1024).toFixed(0) + ' KB');
