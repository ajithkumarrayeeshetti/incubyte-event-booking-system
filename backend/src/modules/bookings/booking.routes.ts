import express from 'express';
import { bookEvent } from './booking.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = express.Router();

router.post('/:id/book', authenticate, bookEvent);

export default router;
