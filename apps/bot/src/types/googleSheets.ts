import type { Email } from './email.ts';

export type SheetRow = [date: string, email: Email];

export interface GoogleSheets {
  findEmail: (email: Email) => Promise<boolean>;
  appendRow: (row: SheetRow) => Promise<void>;
}
