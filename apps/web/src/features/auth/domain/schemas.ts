import { z } from 'zod';
import {
  emailSchema,
  loginRequestSchema,
  nameSchema,
  passwordSchema,
  registerRequestSchema,
} from '@app/contracts';

/** Field rules come from the shared contracts. The web app only adds the form-only fields below. */
export { emailSchema, nameSchema, passwordSchema };

export const loginSchema = loginRequestSchema;

/** The form collects confirmation and terms acceptance; neither is sent to the API. */
export const registerSchema = z
  .object({
    ...registerRequestSchema.shape,
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((accepted) => accepted, {
      message: 'You must accept the terms to continue',
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
