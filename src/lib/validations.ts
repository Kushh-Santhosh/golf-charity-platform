import { z } from "zod";

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(2).max(80),
    email: z.string().email(),
    password: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const scoreSchema = z.object({
  score: z.coerce.number().int().min(1).max(45),
  scoreDate: z.string().date(),
});

export const charityPreferenceSchema = z.object({
  charityId: z.string().uuid(),
  contributionPercentage: z.coerce.number().int().min(10).max(100),
});

export const claimSchema = z.object({
  winnerId: z.string().uuid(),
  declarationAccepted: z.literal("on"),
});

export const drawSimulationSchema = z.object({
  drawId: z.string().uuid(),
  mode: z.enum(["random", "most_frequent", "least_frequent"]),
  iterations: z.coerce.number().int().min(1).max(10000).default(1000),
});
