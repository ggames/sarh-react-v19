import { z } from "zod";
import { Roles } from "../../constants/Roles";
import { validatePassword } from "../../utilities/passwordValidator";

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3)
      .max(64)
      .regex(/^[A-Za-z0-9_.-]+$/),
    email: z.string().trim().email().max(254),
    password: z.string().min(1),
    confirmPassword: z.string(),
    roles: z.array(z.nativeEnum(Roles)).min(1),
  })
  .superRefine((value, ctx) => {
    if (value.password !== value.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Las contraseñas no coinciden",
      });
    }

    const passwordError = validatePassword(value.password);
    if (passwordError) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: passwordError,
      });
    }
  });
