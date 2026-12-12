import { Request, Response } from "express";
import { Project } from "../models/Project";
import { ingestWorkflowRun } from "../services/github.service";
import { AppError } from "../utils/AppError";
import { verifySignature } from "../utils/signature";
import { workflowRunPayloadSchema } from "../validators/github";
import { objectIdSchema } from "../validators/schemas";
export async function receiveGithubWebhook(req: Request, res: Response) {
  const projectId = objectIdSchema.parse(req.params.projectId);
  const rawBody: unknown = req.body;
  if (!Buffer.isBuffer(rawBody)) {
    throw new AppError(415, "Set the webhook content type to application/json");
  }
  const project = await Project.findById(projectId).select("+webhookSecret");
  if (!project || !project.webhookSecret) {
    throw new AppError(404, "Webhook endpoint not found");
  }
  console.log('Webhook debug:', {
  signaturePresent: !!req.get('x-hub-signature-256'),
  isBuffer: Buffer.isBuffer(rawBody),
  secretPresent: !!project.webhookSecret,
  event: req.get('x-github-event'),
});

  if (
    !verifySignature(
      rawBody,
      project.webhookSecret,
      req.get("x-hub-signature-256"),
    )
  ) {
    throw new AppError(401, "Invalid signature");
  }
  // From here on the request is trusted.
  const event = req.get("x-github-event");
  if (event === "ping") {
    res.json({ ok: true, result: "pong" });
    return;
  }
  if (event !== "workflow_run") {
    res.status(202).json({ ok: true, result: "ignored event" });
    return;
  }
  let json: unknown;
  try {
    json = JSON.parse(rawBody.toString("utf8"));
  } catch {
    throw new AppError(400, "Body is not valid JSON");
  }
  const payload = workflowRunPayloadSchema.parse(json);
  console.log("Repository debug:", {
  githubRepo: payload.repository.full_name,
  storedRepo: project.repoFullName,
});
  if (
    payload.repository.full_name.toLowerCase() !==
    project.repoFullName.toLowerCase()
  ) {
    throw new AppError(400, "Repository does not match this project");
  }
  const result = await ingestWorkflowRun(project._id, payload);
  res.json({ ok: true, result });
}
