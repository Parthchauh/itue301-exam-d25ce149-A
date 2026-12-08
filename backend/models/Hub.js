const { Schema, model } = require('mongoose');

const schema = new Schema({
  name: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, match: /^\d{6}$/ },
  isOperational: { type: Boolean, default: true }
}, { timestamps: true, collection: 'Hub' });

module.exports = model('Hub', schema);
