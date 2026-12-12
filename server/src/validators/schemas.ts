import { z } from "zod";
import { RUN_STATUSES } from "../models/Run";
export const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalidid");
export const idParamSchema = z.object({
  id: objectIdSchema,
});
export const createProjectSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  repoFullName: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_.-]+[/][A-Za-z0-9_.-]+$/, "Use the formatowner/repo"),
});
export const listRunsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(RUN_STATUSES).optional(),
  branch: z.string().trim().min(1).max(100).optional(),
});
export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters"),
});
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required").max(72),
});
function isValidTimeZone(timeZone: string): boolean {
try {
new Intl.DateTimeFormat('en-US', { timeZone });
return true;
} catch {
return false;
}
}
export const statsQuerySchema = z.object({
days: z.coerce.number().int().min(1).max(90).default(7),
});
export const dailyStatsQuerySchema = z.object({
days: z.coerce.number().int().min(1).max(90).default(14),
tz: z.string().default('UTC').refine(isValidTimeZone, 'Unknown time zone'),
});
