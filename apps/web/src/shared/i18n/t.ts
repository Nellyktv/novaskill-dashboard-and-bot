import ru from './ru.json';

export type TextKey = keyof typeof ru;
export type Params = Record<string, string | number>;

export const t = (key: TextKey, params: Params = {}) =>
  ru[key].replace(/\{(\w+)\}/g, (placeholder, name: string) => String(params[name] ?? placeholder));
