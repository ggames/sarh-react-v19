import { z } from 'zod';

export const credentialsSchema = z.object({
  accessToken: z.string().min(1),
  user: z.string().optional(),
  roles: z.array(
    z.enum(['ROLE_ADMIN', 'ROLE_USER', 'ROLE_ONLY_CONSULT'])
  ).optional(),
  mustChangePassword: z.boolean().optional(),
  status: z.union([z.string(), z.boolean()]).optional(),
});

export type Credentials = z.infer<typeof credentialsSchema>;
