const router = require('express').Router();
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const cache = new NodeCache({ stdTTL: 60 });
const key = 'hubs:all';
let revision = 0;

router.get('/', async (req, res) => {
  const cached = cache.get(key);
  if (cached !== undefined) return res.set('X-Cache', 'HIT').json(cached);
  const atRead = revision;
  const hubs = await Hub.find().sort({ name: 1 }).lean();
  // A read started before a concurrent toggle must not repopulate a stale cache.
  if (atRead === revision) cache.set(key, hubs);
  res.set('X-Cache', 'MISS').json(hubs);
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findByIdAndUpdate(req.params.id,
    [{ $set: { isOperational: { $not: ['$isOperational'] } } }], { new: true });
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found.' });
  revision++;
  cache.del(key);
  res.json(hub);
});
module.exports = router;
