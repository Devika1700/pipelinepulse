import { Request, Response } from 'express';
import { getUserId } from '../middleware/auth';
import { Project } from '../models/Project';
import { getDailyStats, getProjectStats } from '../services/stats.service';
import { AppError } from '../utils/AppError';
import { dailyStatsQuerySchema, idParamSchema, statsQuerySchema } from
'../validators/schemas';
async function requireOwnedProject(req: Request) {
const userId = getUserId(req);
const { id } = idParamSchema.parse(req.params);
const project = await Project.exists({ _id: id, owner: userId });
if (!project) {
throw new AppError(404, 'Project not found');
}
return project._id;
}
export async function projectStats(req: Request, res: Response) {
const projectId = await requireOwnedProject(req);
const { days } = statsQuerySchema.parse(req.query);
res.json(await getProjectStats(projectId, days));
}
export async function dailyStats(req: Request, res: Response) {
const projectId = await requireOwnedProject(req);
const { days, tz } = dailyStatsQuerySchema.parse(req.query);
const data = await getDailyStats(projectId, days, tz);
res.json({ days, timezone: tz, data });
}