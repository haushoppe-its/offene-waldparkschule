// Letzte Sicherung für den Text eines Beitrags, unabhängig von der Prüfung der Pull-Requests: Vom HTML, das der
// Markdown-Parser erzeugt, bleiben nur die Tags, die der Editor anbietet (Absätze, fett, kursiv, Links, Listen),
// und Links nur zu Seiten der Website, https, Mail und Telefon. Alles andere wird als Text ausgegeben oder
// verliert sein Ziel. Die Prüfung arbeitet auf dem Markdown, dieser Schritt auf dem fertigen HTML; so greift er
// auch bei Schreibweisen, die der Parser erst übersetzt (etwa „javascript&#58;“).

const TAGS = new Set(['p', 'br', 'strong', 'em', 'b', 'i', 'a', 'ul', 'ol', 'li']);
const LINK = /^(\/(?!\/)|#|\.{1,2}\/|https:\/\/|mailto:|tel:)/i;

const entschluessele = (s) => s
  .replace(/&#x([0-9a-f]+);?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);?/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&colon;/gi, ':').replace(/&tab;|&newline;/gi, '').replace(/&amp;/g, '&');

/** Ob ein Linkziel erlaubt ist; Entitäten, Steuer- und Leerzeichen zählen wie im Browser nicht. */
export const linkErlaubt = (ziel) => LINK.test(entschluessele(ziel).replace(/[\u0000- ]/g, ''));

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function saeubereHtml(html) {
  return html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g, (ganz, zu, tag, attribute) => {
    const name = tag.toLowerCase();
    if (!TAGS.has(name)) return escape(ganz);
    if (zu) return `</${name}>`;
    if (name !== 'a') return `<${name}>`;
    const href = attribute.match(/\shref="([^"]*)"/)?.[1];
    return href !== undefined && linkErlaubt(href) ? `<a href="${href}">` : '<a>';
  });
}
