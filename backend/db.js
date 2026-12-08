const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

async function connect() {
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI in the root .env file.');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
}

module.exports = { connect };
