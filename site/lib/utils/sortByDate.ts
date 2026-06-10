export function sortByDate<T extends Record<K, string>, K extends keyof T>(items: T[], field: K = 'date' as K) {
  return [...items].sort((a, b) => new Date(b[field]).getTime() - new Date(a[field]).getTime());
}
