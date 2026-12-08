const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const SERVICES = ['standard', 'express'];

function chargeFor(weightKg, serviceType) {
  return Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
}

module.exports = { FLOW, SERVICES, chargeFor };
