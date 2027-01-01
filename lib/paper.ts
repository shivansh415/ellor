const light = new Set<string>();
const photo = new Set<string>();

const apply = () => document.documentElement.toggleAttribute('data-paper', light.size > 0 && photo.size === 0);

/** Turns the header dark while any light section sits behind it. */
export function paperBehindHeader(section: string, on: boolean) {
  if (on) light.add(section);
  else light.delete(section);
  apply();
}

/** A photograph or dark block that covers a light section turns the header white again. */
export function photoBehindHeader(section: string, on: boolean) {
  if (on) photo.add(section);
  else photo.delete(section);
  apply();
}
