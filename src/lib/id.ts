export function uid(prefix = ''): string {
  const value =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}-${Math.random()
          .toString(36)
          .slice(2, 10)}`;
  return prefix ? `${prefix}_${value}` : value;
}

export function shortId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '');
}
