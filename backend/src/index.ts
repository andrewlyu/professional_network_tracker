import { app } from './api/app.js';
import { scheduleNotificationJob } from './jobs/notificationJob.js';

const PORT = parseInt(process.env.PORT || '3000', 10);

// Start the notification job scheduler
scheduleNotificationJob();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`API: http://localhost:${PORT}/api/v1`);
});
