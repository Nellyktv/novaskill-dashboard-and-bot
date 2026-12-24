import { ApiError, ERROR_CODES } from '../errors/ApiError.ts';
import { emailSchema } from '../schemas/email.schema.ts';
import type { Email, SaveEmail, SaveEmailResult } from '../types/email.ts';
import type { GoogleSheets, SheetRow } from '../types/googleSheets.ts';
import { formatMoscowDate } from '../utils/formatMoscowDate.ts';

export const parseEmail = (text: string): Email | undefined => {
  const parsed = emailSchema.safeParse(text);
  return parsed.success ? parsed.data : undefined;
};

const callSheets = <T>(operation: () => Promise<T>) =>
  Promise.resolve()
    .then(operation)
    .catch((cause: unknown) => {
      throw ApiError.unavailable(ERROR_CODES.SHEETS_UNAVAILABLE, cause);
    });

export const createEmailService = (sheets: GoogleSheets) => {
  let queue: Promise<SaveEmailResult | void> = Promise.resolve();

  const saveUnique = async (email: Email): Promise<SaveEmailResult> => {
    if (await callSheets(() => sheets.findEmail(email))) return 'duplicate';
    const row: SheetRow = [formatMoscowDate(new Date()), email];
    await callSheets(() => sheets.appendRow(row));
    return 'saved';
  };

  const saveEmail: SaveEmail = async (text) => {
    const email = parseEmail(text);
    if (!email) return 'invalid';

    // Новая запись ждёт завершения предыдущей при любом её исходе.
    const save = () => saveUnique(email);
    const result = queue.then(save, save);
    queue = result;
    return result;
  };

  return { saveEmail };
};
