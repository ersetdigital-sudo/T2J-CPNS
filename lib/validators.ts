import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email("Email tidak valid");

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  email: emailSchema,
  password: z.string().min(8, "Password minimal 8 karakter").max(72),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password wajib diisi"),
});

export const forgotSchema = z.object({ email: emailSchema });

export const resetSchema = z.object({
  password: z.string().min(8, "Password minimal 8 karakter").max(72),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{6,20}$/, "Nomor telepon tidak valid")
    .optional()
    .or(z.literal("")),
});

export const answerSchema = z.object({
  attemptId: z.string().uuid(),
  questionId: z.string().uuid(),
  selectedOptionId: z.string().uuid().nullable(),
  isFlagged: z.boolean(),
});

export const attemptIdSchema = z.object({ attemptId: z.string().uuid() });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type AnswerInput = z.infer<typeof answerSchema>;