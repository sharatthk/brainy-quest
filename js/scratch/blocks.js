// Scratch-style block pictures for lessons and questions, drawn with HTML and CSS (no images).
// A script is an array of lines: "<category> <block text>", indented by 2 spaces per level for blocks inside a
// C-block (repeat, forever, if). Inside the text:
//   (10)            a round number or text input
//   [hello]         a square text input
//   [edge v]        a dropdown
//   (x position :: motion)        a round reporter block of another category
//   <touching [edge v]? :: sensing>  a pointed true/false block
// Categories: see CATEGORIES. Pure string functions, unit tested in tests/content.test.mjs.

export const CATEGORIES = {
  motion: 'Motion', looks: 'Looks', sound: 'Sound', events: 'Events', control: 'Control', sensing: 'Sensing',
  operators: 'Operators', variables: 'Variables', lists: 'Lists', myblocks: 'My Blocks', pen: 'Pen', music: 'Music',
  extension: 'Extension',
};
const HATS = /^(when |define )/;
const CAPS = /^(stop \[all|stop \[this script|delete this clone)/;

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const OPEN = { '(': ')', '[': ']', '<': '>' };

// Splits text into plain words and bracketed parts, keeping nested brackets together.
function parts(text) {
  const out = [];
  let buf = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (OPEN[ch] && !(ch === '<' && text[i + 1] === ' ') && !(ch === '<' && /\d/.test(text[i + 1] || ''))) {
      if (buf) out.push({ text: buf });
      buf = '';
      let depth = 0, j = i;
      for (; j < text.length; j++) {
        if (OPEN[text[j]] && !(text[j] === '<' && text[j + 1] === ' ')) depth++;
        else if (text[j] === ')' || text[j] === ']' || (text[j] === '>' && text[j - 1] !== ' ')) depth--;
        if (depth === 0) break;
      }
      if (j >= text.length) throw new Error(`unclosed ${ch} in "${text}"`);
      out.push({ kind: ch, inner: text.slice(i + 1, j) });
      i = j;
    } else buf += ch;
  }
  if (buf) out.push({ text: buf });
  return out;
}

function inline(text) {
  return parts(text).map(p => {
    if (p.text !== undefined) return esc(p.text);
    const m = /^(.*?)\s*::\s*(\w+)$/.exec(p.inner), body = m ? m[1] : p.inner, cat = m ? m[2] : '';
    if (cat && !CATEGORIES[cat]) throw new Error(`unknown block category "${cat}"`);
    if (p.kind === '[') {
      if (/ v$/.test(body)) return `<span class="sb-drop">${esc(body.slice(0, -2))} ▾</span>`;
      return `<span class="sb-text">${esc(body)}</span>`;
    }
    if (p.kind === '<') return `<span class="sb-bool sb-${cat || 'operators'}">${inline(body)}</span>`;
    // ( ... ): a reporter block when it names a category, else a round input.
    if (cat) return `<span class="sb-rep sb-${cat}">${inline(body)}</span>`;
    return `<span class="sb-num">${esc(body)}</span>`;
  }).join('');
}

// One block as HTML.
export function block(cat, text, { hat = HATS.test(text), cap = CAPS.test(text) } = {}) {
  if (!CATEGORIES[cat]) throw new Error(`unknown block category "${cat}"`);
  return `<span class="sb sb-${cat}${hat ? ' sb-hat' : ''}${cap ? ' sb-cap' : ''}">${inline(text)}</span>`;
}

// A whole script (array of lines) as HTML. C-blocks wrap the more indented lines after them.
export function script(lines, label = '') {
  const items = lines.map(l => {
    const m = /^( *)(\w+) (.*)$/.exec(l);
    if (!m) throw new Error(`bad block line "${l}"`);
    return { depth: m[1].length / 2, cat: m[2], text: m[3] };
  });
  let i = 0;
  const level = depth => {
    let html = '';
    while (i < items.length && items[i].depth === depth) {
      const it = items[i++];
      if (it.text === 'else') throw new Error('"else" must follow an if block with blocks inside');
      const isC = /^(repeat|forever|if )/.test(it.text);
      const kids = i < items.length && items[i].depth > depth ? level(depth + 1) : '';
      if (!isC && kids) throw new Error(`only C-blocks hold blocks inside: "${it.text}"`);
      if (!isC) { html += `<div>${block(it.cat, it.text)}</div>`; continue; }
      let inner = `<div class="sb-inner">${kids}</div>`;
      if (items[i]?.depth === depth && items[i].text === 'else') {
        const e = items[i++];
        inner += `<span class="sb sb-${e.cat} sb-else">else</span><div class="sb-inner">${i < items.length && items[i].depth > depth ? level(depth + 1) : ''}</div>`;
      }
      html += `<div class="sb-c">${block(it.cat, it.text)}${inner}<span class="sb sb-foot sb-${it.cat}${/^forever/.test(it.text) ? ' sb-cap' : ''}"></span></div>`;
    }
    return html;
  };
  const html = level(0);
  if (i < items.length) throw new Error(`bad indentation at "${lines[i]}"`);
  return `<div class="sb-script"${label ? ` role="img" aria-label="${esc(label)}"` : ''}>${html}</div>`;
}

// Plain words for read-aloud and checks: brackets and :: markers removed.
export const scriptText = lines => lines.map(l => l.trim().replace(/^\w+ /, '').replace(/\s*::\s*\w+/g, '').replace(/ v\]/g, ']').replace(/[()[\]<>]/g, '')).join('. ');

// A shared Scratch project link, cleaned to https://scratch.mit.edu/projects/<number>/, or null for anything else
// (the editor or fullscreen URL is cleaned too; other sites or scripts give null). Used for "Make it in Scratch" so grown-ups can open the project.
export function scratchLink(text) {
  const m = /^\s*(?:https?:\/\/)?(?:www\.)?scratch\.mit\.edu\/projects\/(\d{1,12})\/?(?:(?:editor|fullscreen)\/?)?(?:[#?].*)?\s*$/i.exec(text || '');
  return m ? `https://scratch.mit.edu/projects/${m[1]}/` : null;
}

// True when every line is a Scratch block line ("<category> <text>"), false for lines of code.
export const isScript = lines => lines.every(l => /^ *(\w+) /.test(l) && CATEGORIES[l.trim().split(' ')[0]]);
