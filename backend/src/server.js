import { app } from './app.js';
import { env } from './config/env.js';
import cron from 'node-cron';
import { processExpiredOffers, processLoanEmailReminders } from './modules/loans/loans.service.js';

let processingExpiredOffers = false;
let processingLoanEmailReminders = false;

cron.schedule('* * * * *', async () => {
  if (processingExpiredOffers) return;
  processingExpiredOffers = true;
  try {
    await processExpiredOffers();
  } catch (error) {
    console.error('Obrada isteklih ponuda nije uspela:', error);
  } finally {
    processingExpiredOffers = false;
  }
});

cron.schedule('0 9 * * *', async () => {
  if (processingLoanEmailReminders) return;
  processingLoanEmailReminders = true;
  try {
    await processLoanEmailReminders();
  } catch (error) {
    console.error('Slanje podsetnika za pozajmice nije uspelo:', error);
  } finally {
    processingLoanEmailReminders = false;
  }
}, { timezone: 'Europe/Belgrade' });

app.listen(env.port, () => {
  console.log(`API radi na http://localhost:${env.port}`);
});
