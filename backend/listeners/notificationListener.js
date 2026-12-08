const { setTimeout: delay } = require('node:timers/promises');
const events = require('../events/parcelEvents');

events.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId}`);
    await delay(2000);
    console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId} simulated notice for ${email} to ${destinationCity}`);
  } catch (error) {
    console.error('[NOTIFY] failed', trackingId, error.message);
  }
});
