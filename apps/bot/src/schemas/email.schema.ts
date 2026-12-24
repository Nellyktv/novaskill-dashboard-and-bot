import { z } from 'zod';

const MAX_EMAIL_LENGTH = 254;

export const emailSchema = z.string().trim().max(MAX_EMAIL_LENGTH).toLowerCase().pipe(z.email());
