import type { z } from 'zod';

import type { emailSchema } from '../schemas/email.schema.ts';

export type Email = z.infer<typeof emailSchema>;
export type SaveEmailResult = 'saved' | 'invalid' | 'duplicate';
export type SaveEmail = (text: string) => Promise<SaveEmailResult>;
