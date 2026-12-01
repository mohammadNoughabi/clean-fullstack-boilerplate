import type { z } from 'zod';
import { loginRequestSchema, registerRequestSchema } from '@app/contracts';

export const registerBodySchema = registerRequestSchema;
export const loginBodySchema = loginRequestSchema;

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
