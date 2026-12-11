import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { loginHandler, meHandler } from './auth.controller';
import { loginSchema } from './auth.schema';

const router = Router();

router.post('/login', validate(loginSchema), loginHandler);
router.get('/me', authenticate, meHandler);

export default router;
