import { Router } from 'express';
import {
createProject,
getWebhookConfig,
listProjects,
} from '../controllers/projects.controller';
import { listRunsForProject } from '../controllers/runs.controller';
const router = Router();
router.get('/', listProjects);
router.post('/', createProject);
router.get('/:id/runs', listRunsForProject);
router.get('/:id/webhook', getWebhookConfig);
export default router;