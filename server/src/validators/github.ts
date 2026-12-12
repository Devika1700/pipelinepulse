import { z } from 'zod';
export const workflowRunPayloadSchema = z.object({
action: z.string(),
workflow_run: z.object({
id: z.number(),
name: z.string().nullable().optional(),
head_branch: z.string().nullable().optional(),
head_sha: z.string().min(7),
run_number: z.number(),
run_attempt: z.number().optional(),
status: z.string(),
conclusion: z.string().nullable().optional(),
created_at: z.string(),
run_started_at: z.string().nullable().optional(),
updated_at: z.string(),
at: z.string(),
html_url: z.string().optional(),
head_commit: z.object({ message: z.string().optional()
}).nullable().optional(),
actor: z.object({ login: z.string() }).nullable().optional(),
}),
repository: z.object({ full_name: z.string() }),
});
export type WorkflowRunPayload = z.infer<typeof workflowRunPayloadSchema>;