import express from 'express';
import { createEvent, getEvents, searchEvents } from './event.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';

const router = express.Router();

router.post('/', authenticate, authorize(['ADMIN']), createEvent);
router.get('/', authenticate, authorize(['USER', 'ADMIN']), getEvents);
router.get('/search', authenticate, authorize(['USER', 'ADMIN']), searchEvents);

export default router;
