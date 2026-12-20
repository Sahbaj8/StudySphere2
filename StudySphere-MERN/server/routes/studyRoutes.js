import {Router} from 'express';
import {requireAuth} from '../middleware/auth.js';
import {dashboard,updateProgress,submitQuiz} from '../controllers/studyController.js';
const router=Router();
router.use(requireAuth);
router.get('/dashboard',dashboard);
router.patch('/progress',updateProgress);
router.post('/quiz',submitQuiz);
export default router;
