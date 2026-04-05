import { Router } from 'express';
import { addInterview, submitInterview, listInterviews } from '../controllers/interviews.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post("/addInterview", authenticate, addInterview);
router.post("/submitInterview", authenticate, submitInterview);
router.get("/list", authenticate, listInterviews);

export default router;