/** Case- and accent-insensitive form of a text, so "elevacao" matches "Elevação". */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}
