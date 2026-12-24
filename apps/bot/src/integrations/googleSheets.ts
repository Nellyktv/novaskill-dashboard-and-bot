import { auth, sheets } from 'googleapis/build/src/apis/sheets/index.js';

import type { Env } from '../types/env.ts';
import type { GoogleSheets, SheetRow } from '../types/googleSheets.ts';

const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
type SheetConfig = Pick<
  Env,
  'SPREADSHEET_ID' | 'SHEET_NAME' | 'GOOGLE_SERVICE_ACCOUNT_EMAIL' | 'GOOGLE_PRIVATE_KEY'
>;

export const createGoogleSheets = (config: SheetConfig): GoogleSheets => {
  const spreadsheetId = config.SPREADSHEET_ID;
  const sheet = "'" + config.SHEET_NAME.replaceAll("'", "''") + "'";
  const credentials = new auth.JWT({
    email: config.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: config.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    scopes: [SHEETS_SCOPE],
  });
  const values = sheets({ version: 'v4', auth: credentials }).spreadsheets.values;

  const findEmail = async (email: string) => {
    const { data } = await values.get({ spreadsheetId, range: `${sheet}!B2:B` });
    return (
      data.values?.some(
        ([value]) => typeof value === 'string' && value.trim().toLowerCase() === email,
      ) ?? false
    );
  };

  const appendRow = async (row: SheetRow) => {
    await values.append({
      spreadsheetId,
      range: `${sheet}!A:B`,
      valueInputOption: 'RAW',
      requestBody: { values: [row] },
    });
  };

  return { findEmail, appendRow };
};
