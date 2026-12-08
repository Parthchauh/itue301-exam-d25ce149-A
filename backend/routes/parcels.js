const { randomUUID } = require('node:crypto');
const router = require('express').Router();
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const events = require('../events/parcelEvents');
const { FLOW, chargeFor } = require('../parcelRules');

router.use(authGuard);
router.post('/', authorize('customer'), validateParcel, async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;
  const hub = await Hub.findOne({ _id: originHubId, isOperational: true });
  if (!hub) return res.status(400).json({ success: false, message: 'Origin hub is unavailable.' });
  const customer = await Customer.findById(req.user.id).select('email');
  if (!customer) return res.status(401).json({ success: false, message: 'Account no longer exists.' });
  const parcel = await Parcel.create({
    trackingId: 'SP-' + randomUUID(), customerId: customer.id,
    originHubId, destinationCity, weightKg, serviceType, charge: chargeFor(weightKg, serviceType)
  });
  events.emit('parcel-booked', { trackingId: parcel.trackingId, destinationCity: parcel.destinationCity, email: customer.email });
  res.status(201).json(parcel);
});

router.get('/my', authorize('customer'), async (req, res) => {
  res.json(await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 }).populate('originHubId', 'name city'));
});

router.patch('/:id/cancel', async (req, res) => {
  const parcel = await Parcel.findById(req.params.id).select('customerId');
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
  if (parcel.customerId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Only the owner may cancel.' });
  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel.id, customerId: req.user.id, status: 'booked' }, { status: 'cancelled' }, { new: true });
  if (!updated) return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' });
  res.json(updated);
});

router.patch('/:id/status', authorize('agent'), async (req, res) => {
  const status = req.body?.status;
  const nextIndex = FLOW.indexOf(status);
  if (nextIndex < 1) return res.status(400).json({ success: false, message: 'Choose a forward delivery status.' });
  const updated = await Parcel.findOneAndUpdate(
    { _id: req.params.id, status: FLOW[nextIndex - 1] }, { status }, { new: true });
  if (updated) return res.json(updated);
  if (!await Parcel.exists({ _id: req.params.id })) return res.status(404).json({ success: false, message: 'Parcel not found.' });
  res.status(400).json({ success: false, message: 'Move forward exactly one delivery stage.' });
});
module.exports = router;
