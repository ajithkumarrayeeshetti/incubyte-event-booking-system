import express from 'express';
import { register, login } from './auth.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

export { router };

