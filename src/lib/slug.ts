export function slugifyTeamId(name: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'team';
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}
