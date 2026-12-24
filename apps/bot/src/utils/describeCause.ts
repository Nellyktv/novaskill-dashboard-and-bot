// Текст сообщения внешней ошибки может содержать данные пользователя, поэтому
// в лог попадают только тип, HTTP-статус и машинные коды.
const MACHINE_CODE = /^[A-Z0-9_]+$/;

interface CauseFields {
  status?: unknown;
  code?: unknown;
  response?: { status?: unknown; data?: { error?: { status?: unknown } } };
}

const asCode = (value: unknown) =>
  (typeof value === 'number' && Number.isInteger(value)) ||
  (typeof value === 'string' && MACHINE_CODE.test(value))
    ? String(value)
    : undefined;

export const describeCause = (cause: unknown): string[] => {
  if (!(cause instanceof Error)) return [];
  const { status, code, response } = cause as Error & CauseFields;
  const parts = [
    asCode(status ?? response?.status),
    asCode(response?.data?.error?.status),
    asCode(code),
  ];
  return [cause.name, ...new Set(parts.filter((part) => part !== undefined))];
};
