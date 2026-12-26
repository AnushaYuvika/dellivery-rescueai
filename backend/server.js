require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/database');
const { startNdrPolling, stopNdrPolling } = require('./src/services/ndrPolling.service');
const { startReminderScheduler, stopReminderScheduler } = require('./src/services/reminder.service');

const PORT = Number(process.env.PORT) || 5000;

let server;

async function startServer() {
  await connectDB();
  server = app.listen(PORT, () => {
    console.log(`Dellivery RescueAI backend listening on port ${PORT}`);
    if (process.env.ENABLE_NDR_POLLING !== 'false') startNdrPolling();
    if (process.env.ENABLE_REMINDERS !== 'false') startReminderScheduler();
  });
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`);
  stopNdrPolling();
  stopReminderScheduler();
  if (server) server.close(() => process.exit(0));
  else process.exit(0);
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch(error => { console.error('Server startup failed:', error.message); process.exit(1); });
