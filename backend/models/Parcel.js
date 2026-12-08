const { Schema, model } = require('mongoose');
const { FLOW, SERVICES } = require('../parcelRules');

const schema = new Schema({
  trackingId: { type: String, required: true, unique: true },
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  originHubId: { type: Schema.Types.ObjectId, ref: 'Hub', required: true },
  destinationCity: { type: String, required: true, trim: true },
  weightKg: { type: Number, required: true, min: 0.1, max: 30 },
  serviceType: { type: String, enum: SERVICES, default: 'standard' },
  charge: { type: Number, required: true, min: 0 },
  status: { type: String, enum: [...FLOW, 'cancelled'], default: 'booked' }
}, { timestamps: true, collection: 'Parcel' });

schema.index({ customerId: 1, createdAt: -1 });
module.exports = model('Parcel', schema);
