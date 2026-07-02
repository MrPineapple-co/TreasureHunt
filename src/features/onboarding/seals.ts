/**
 * Mocked wax-seal choices for team identity. Purely cosmetic — swap/extend
 * this list freely, nothing else in the app depends on specific ids beyond
 * "one of these exists".
 */
export interface SealOption {
  id: string;
  label: string;
  color: string; // hex, matches a token from app/theme/tokens.ts
}

export const sealOptions: SealOption[] = [
  { id: 'oxblood', label: 'Oxblood', color: '#712c26' },
  { id: 'gold', label: 'Antique Gold', color: '#b8913e' },
  { id: 'teal', label: 'Muted Teal', color: '#3b615d' },
  { id: 'umber', label: 'Umber', color: '#5c4a35' },
];
