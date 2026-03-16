import cron from 'node-cron';
import { config } from '../config/config';
import { enqueue } from '../queue/jobQueue';

let task: cron.ScheduledTask | null = null;

export const scheduler = {
  start(): void {
    if (task) {
      console.warn('Scheduler already running');
      return;
    }

    console.log(`Scheduler starting with cron: "${config.cronSchedule}"`);

    if (!cron.validate(config.cronSchedule)) {
      throw new Error(`Invalid cron schedule: "${config.cronSchedule}"`);
    }

    task = cron.schedule(config.cronSchedule, () => {
      console.log('Cron fired — enqueuing new video job');
      enqueue();
    });

    console.log('Scheduler running. Waiting for next cron tick...');
  },

  stop(): void {
    if (task) {
      task.stop();
      task = null;
      console.log('Scheduler stopped');
    }
  },

  /** Trigger a job immediately, outside the cron schedule. Useful for testing. */
  runNow(): void {
    console.log('Manual trigger — enqueuing video job now');
    enqueue();
  },
};