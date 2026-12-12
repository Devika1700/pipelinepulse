import { Types, UpdateQuery } from "mongoose";
import { Run, RunDoc, RunStatus } from "../models/Run";
import type { WorkflowRunPayload } from "../validators/github";
function mapStatus(
  status: string,
  conclusion: string | null | undefined,
): RunStatus {
  if (status === "completed") {
    switch (conclusion) {
      case "success":
        return "success";
      case "failure":
      case "timedout":
      case "startup_failure":
        return "failure";
      default:
        return "cancelled"; // cancelled, skipped, neutral, stale, action_required
    }
  }
  if (status === "in_progress") {
    return "in_progress";
  }
  return "queued"; // queued, requested, waiting, pending
}
export type IngestResult = "saved" | "stale";
export async function ingestWorkflowRun(
  projectId: Types.ObjectId,
  payload: WorkflowRunPayload,
): Promise<IngestResult> {
  const run = payload.workflow_run;
  const finished = run.status === "completed";
  const startedAt = new Date(run.run_started_at ?? run.created_at);
  const updatedAt = new Date(run.updated_at);
  const fields = {
    runNumber: run.run_number,
    runAttempt: run.run_attempt ?? 1,
    workflowName: run.name ?? "Workflow",
    branch: run.head_branch ?? "unknown",
    commitSha: run.head_sha,
    commitMessage: (run.head_commit?.message ?? "")
      .split("\n")[0]
      .slice(0, 200),
    actor: run.actor?.login ?? "unknown",
    status: mapStatus(run.status, run.conclusion),
    startedAt,
    githubUpdatedAt: updatedAt,
    htmlUrl: run.html_url,
    ...(finished
      ? {
          completedAt: updatedAt,
          durationMs: Math.max(0, updatedAt.getTime() - startedAt.getTime()),
        }
      : {}),
  };
  const update: UpdateQuery<RunDoc> = { $set: fields };
  if (!finished) {
    // A re-run starts again, so clear the previous attempt's end time and duration.
    update.$unset = { completedAt: "", durationMs: "" };
  }
  try {
    await Run.findOneAndUpdate(
      {
        project: projectId,
        githubRunId: run.id,
        $or: [
          { githubUpdatedAt: { $exists: false } },
          {
            githubUpdatedAt: {
              $lte: updatedAt,
            },
          },
        ],
      },
      update,
      { upsert: true, runValidators: true },
    );
    return "saved";
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      return "stale";
    }
    throw err;
  }
}
