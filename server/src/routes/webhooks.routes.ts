import { Router } from 'express';
import { receiveGithubWebhook } from '../controllers/webhooks.controller';
const router = Router();
router.post('/github/:projectId', receiveGithubWebhook);
export default router;