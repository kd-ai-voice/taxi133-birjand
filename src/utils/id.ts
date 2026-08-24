let counter = 0;

/** Generates a reasonably-unique id, prefixed for readability in mock data. */
export function generateId(prefix = 'id'): string {
  counter += 1;
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${counter}${rand}`;
}
