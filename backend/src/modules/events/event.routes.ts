import express from 'express';
import { createEvent, getEvents, searchEvents } from './event.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';

const router = express.Router();

router.post('/', authenticate, authorize(['ADMIN']), createEvent);
router.get('/', authenticate, authorize(['ADMIN', 'USER']), getEvents);
router.get('/search', authenticate, authorize(['ADMIN', 'USER']), searchEvents);

export default router;
