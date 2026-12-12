import { Request, Response } from 'express';
import { getUserId } from '../middleware/auth';
import { Project } from '../models/Project';
import { AppError } from '../utils/AppError';
import { generateWebhookSecret } from '../utils/tokens';
import { createProjectSchema, idParamSchema } from '../validators/schemas';
export async function createProject(req: Request, res: Response) {
const userId = getUserId(req);
const input = createProjectSchema.parse(req.body);
const project = await Project.create({
...input,
owner: userId,
webhookSecret: generateWebhookSecret(),
});
res.status(201).json({
_id: project._id,
name: project.name,
repoFullName: project.repoFullName,
createdAt: project.createdAt,
});
}
export async function listProjects(req: Request, res: Response) {
const userId = getUserId(req);
const projects = await Project.find({ owner: userId }).sort({ createdAt: -1
}).lean();
res.json({ data: projects });
}
export async function getWebhookConfig(req: Request, res: Response) {
const userId = getUserId(req);
const { id } = idParamSchema.parse(req.params);
const project = await Project.findOne({ _id: id, owner: userId
}).select('+webhookSecret');
if (!project) {
throw new AppError(404, 'Project not found');
}
// Projects created before this phase have no secret yet, so make one on first request.
if (!project.webhookSecret) {
project.webhookSecret = generateWebhookSecret();
await project.save();
}
res.json({
path: `/api/webhooks/github/${project._id}`,
secret: project.webhookSecret,
events: ['workflow_run'],
contentType: 'application/json',
});
}