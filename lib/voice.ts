/** What a component needs to speak the visitor's language: `t` for text, `to` for links inside the site. */
export type Voice = { ar: boolean; t: (text: string) => string; to: (path: string) => string };

export const english: Voice = { ar: false, t: (text) => text, to: (path) => path };
export const arabic = (words: Record<string, string>): Voice => ({
  ar: true,
  t: (text) => {
    if (!words[text] && /[a-z]{2}/.test(text)) console.warn('No Arabic for:', text);
    return words[text] ?? text;
  },
  to: (path) => (path === '/' ? '/ar' : `/ar${path}`),
});

export const isHome = (path: string) => path === '/' || path === '/ar';
/** The same page in the other language. */
export const twin = (path: string) => (/^\/ar(\/|$)/.test(path) ? path.slice(3) || '/' : path === '/' ? '/ar' : `/ar${path}`);
