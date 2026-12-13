import { Router } from 'express';
import { postLogin } from '../controllers/auth.controller.js';

const router = Router();

router.post('/auth/login', postLogin);

export default router;
