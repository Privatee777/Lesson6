import { z } from "zod";

export const quizSchema = z.object({
  answer: z.string().min(1, "Please select an option before proceeding"),
});