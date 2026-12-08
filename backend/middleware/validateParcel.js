const { isObjectIdOrHexString } = require('mongoose');
const { SERVICES } = require('../parcelRules');

module.exports = function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body || {};
  let message;
  if (!isObjectIdOrHexString(originHubId)) message = 'Select a valid origin hub.';
  else if (typeof destinationCity !== 'string' || !destinationCity.trim()) message = 'Enter the destination city.';
  else if (!Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30) message = 'Weight must be a number between 0.1 and 30 kg.';
  else if (!SERVICES.includes(serviceType)) message = 'Choose standard or express service.';
  if (message) return res.status(400).json({ success: false, message });
  next();
};
