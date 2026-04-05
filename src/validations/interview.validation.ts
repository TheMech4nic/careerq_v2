import { z } from "zod";

export const addInterviewSchema = z.object({
  userid: z.string().min(1, "User ID is required"),
  yoe: z.string().min(1, "Years of experience is required"),
  stack: z.string().min(1, "Tech stack is required"),
  description: z.string().min(1, "Job description is required"),
  role: z.string().min(1, "Job role is required"),
});

export const submitInterviewSchema = z.object({
  userid: z.string().min(1, "User ID is required"),
  jobid: z.string().min(1, "Job ID is required"),
  answers: z.string().min(1, "Answers are required"),
});

export type AddInterviewInput = z.infer<typeof addInterviewSchema>;
export type SubmitInterviewInput = z.infer<typeof submitInterviewSchema>;