import { Router } from 'express';
import {
createProject,
getWebhookConfig,
listProjects,
} from '../controllers/projects.controller';
import { listRunsForProject } from '../controllers/runs.controller';
import { dailyStats, projectStats } from '../controllers/stats.controller';
const router = Router();
router.get('/', listProjects);
router.post('/', createProject);
router.get('/:id/runs', listRunsForProject);
router.get('/:id/webhook', getWebhookConfig);
router.get('/:id/stats', projectStats);
router.get('/:id/stats/daily', dailyStats);
export default router;