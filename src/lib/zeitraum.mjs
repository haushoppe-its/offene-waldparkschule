// Ordnen nach Jahr und Schuljahr, für das Archiv der Beiträge, die Presse und die bisherigen Termine.

/** Kalenderjahr, etwa 2026. */
export const jahr = (d) => d.getUTCFullYear();

/** Schuljahr, etwa „2026/27“. Es beginnt am 1. August, wie im Schulgesetz von Baden-Württemberg. */
export function schuljahr(d) {
  const beginn = d.getUTCMonth() >= 7 ? jahr(d) : jahr(d) - 1;
  return `${beginn}/${String((beginn + 1) % 100).padStart(2, '0')}`;
}

/** Fasst eine sortierte Liste zu Gruppen zusammen: [{ name, eintraege }], in der Reihenfolge der Liste. */
export function gruppiere(liste, name) {
  const gruppen = new Map();
  for (const eintrag of liste) {
    const n = String(name(eintrag));
    gruppen.set(n, [...(gruppen.get(n) ?? []), eintrag]);
  }
  return [...gruppen].map(([n, eintraege]) => ({ name: n, eintraege }));
}
