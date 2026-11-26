import { z } from "zod";

export const percentageSchema = z.object({
  percentage: z.coerce.number().finite().min(0.01).max(100),
});
