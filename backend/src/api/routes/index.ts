import { Router } from 'express';
import { reminderRouter } from './reminders.js';

const router = Router();

// Mount route modules
router.use('/reminders', reminderRouter);

// API info endpoint
router.get('/', (_req, res) => {
  res.json({
    name: 'Professional Network Tracker API',
    version: '1.0.0',
    endpoints: {
      reminders: '/api/v1/reminders',
    },
  });
});

export { router as apiRouter };
