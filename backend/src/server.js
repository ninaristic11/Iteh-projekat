import { app } from './app.js';
import { env } from './config/env.js';
import cron from 'node-cron';
import { processExpiredOffers } from './modules/loans/loans.service.js';

let processingExpiredOffers = false;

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

app.listen(env.port, () => {
  console.log(`API radi na http://localhost:${env.port}`);
});
