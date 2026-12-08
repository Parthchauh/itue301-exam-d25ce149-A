const { connect } = require('./db');
const mongoose = require('mongoose');
const Hub = require('./models/Hub');

const hubs = [
  { name: 'Anand Central', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Surat Gateway', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Vadodara East', city: 'Vadodara', pincode: '390001', isOperational: false }
];

async function seed() {
  await connect();
  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name, pincode: hub.pincode }, { $setOnInsert: hub }, { upsert: true, runValidators: true });
  }
  console.log('Three SwiftParcel hubs are available in the seed dataset.');
}
seed().catch(err => { console.error(err.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
