const { connect } = require('./db');
const express = require('express');
const cors = require('cors');
const app = express();

app.use(require('./middleware/requestLogger'));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', exposedHeaders: ['X-Cache'] }));
app.use(express.json({ limit: '32kb' }));
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/hubs', require('./routes/hubs'));
app.use('/api/v1/parcels', require('./routes/parcels'));
app.use(require('./middleware/notFound'));
app.use(require('./middleware/errorHandler'));
require('./listeners/notificationListener');

async function start() {
  if (!process.env.JWT_SECRET?.trim()) throw new Error('Set JWT_SECRET in the root .env file.');
  await connect();
  // Build the unique and query indexes before accepting the first write.
  await Promise.all(['Customer', 'Hub', 'Parcel'].map(name => require('./models/' + name).init()));
  const port = Number(process.env.PORT || 4100);
  app.listen(port, () => console.log('SwiftParcel API listening on port ' + port));
}
start().catch(err => { console.error(err.message); process.exit(1); });
