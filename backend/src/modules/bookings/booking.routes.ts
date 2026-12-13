import express from 'express';
import { bookEvent, getMyBookings, cancelBooking } from './booking.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.post('/:id/book', authenticate, bookEvent);
router.get('/me', authenticate, getMyBookings);
router.post('/:id/cancel', authenticate, cancelBooking);

export default router;