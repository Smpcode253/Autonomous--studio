import { scheduler } from './scheduler/scheduler';

console.log('Autonomous Studio v1 starting...');

// Allow a manual immediate run via CLI: RUN_NOW=true npm start
if (process.env.RUN_NOW === 'true') {
  scheduler.runNow();
} else {
  scheduler.start();
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received — shutting down');
  scheduler.stop();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received — shutting down');
  scheduler.stop();
  process.exit(0);
});