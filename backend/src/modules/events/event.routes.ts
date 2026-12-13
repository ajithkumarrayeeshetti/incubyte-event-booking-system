import { Router } from 'express';
import { createEvent, getEvents, searchEvents, updateEvent, deleteEvent, addSeats } from './event.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/rbac.middleware.js';

const router = Router();

router.post('/', authenticate, authorize(['ADMIN']), createEvent);
router.get('/', authenticate, authorize(['ADMIN', 'USER']), getEvents);
router.get('/search', authenticate, authorize(['ADMIN', 'USER']), searchEvents);
router.put('/:id', authenticate, authorize(['ADMIN']), updateEvent);
router.delete('/:id', authenticate, authorize(['ADMIN']), deleteEvent);
router.post('/:id/add-seats', authenticate, authorize(['ADMIN']), addSeats);

export default router;
