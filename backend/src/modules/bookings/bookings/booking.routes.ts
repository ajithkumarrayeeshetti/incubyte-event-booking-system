import express from 'express';
import { bookEvent, getMyBookings } from './booking.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = express.Router();

router.post('/:id/book', authenticate, bookEvent);
router.get('/me', authenticate, getMyBookings);

export default router;
