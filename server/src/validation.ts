import { z } from "zod";
export const STATUSES = ["todo", "doing", "done"] as const;
export const taskSchema = z.object({
  title: z.string({ required_error: "Title is required" }).trim().min(1, "Title is required").max(80, "Title must be at most 80 characters"),
  assignee: z.string().trim().max(50, "Assignee must be at most 50 characters").nullish().transform(v => v || null),
  status: z.enum(STATUSES, { errorMap: () => ({ message: "Status must be todo, doing or done" }) }).default("todo"),
});
export type TaskInput = z.infer<typeof taskSchema>;

export const taskQuerySchema = z.object({
  assignee: z.string().trim().max(50, "Assignee filter must be at most 50 characters").optional().transform(v => v || undefined),
  q: z.string().trim().max(80, "Search query must be at most 80 characters").optional().transform(v => v || undefined),
});
