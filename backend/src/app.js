const express = require('express');
const cors = require('cors');
const healthRoutes = require('./routes/health.routes');
const ndrRoutes = require('./routes/ndr.routes');
const shipmentRoutes = require('./routes/shipment.routes');
const pincodeRoutes = require('./routes/pincode.routes');
const reattemptRoutes = require('./routes/reattempt.routes'); 
const addressRoutes = require('./routes/address.routes');
const paymentRoutes = require('./routes/payment.routes');
const rtoRoutes = require('./routes/rto.routes');
const optoutRoutes = require('./routes/optout.routes');
const webhookRoutes = require('./routes/webhook.routes');
const evalRoutes = require('./routes/eval.routes');
const opsRoutes = require('./routes/ops.routes');
const voiceRoutes = require('./routes/voice.routes');

const app = express();

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      origin === 'http://localhost:5173' ||
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin)
    ) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  allowedHeaders: ['Content-Type', 'Authorization', 'x-ops-api-key']
}));

app.use(express.json({ limit: '1mb' }));

app.use('/api/health', healthRoutes);
app.use('/api/ndr', ndrRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/pincodes', pincodeRoutes);
app.use('/api/reattempt', reattemptRoutes);
app.use('/api/address', addressRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/rto', rtoRoutes);
app.use('/api/optout', optoutRoutes);
app.use('/api/webhooks', webhookRoutes);

if (process.env.ENABLE_EVAL_ENDPOINTS !== 'false') app.use('/api/eval', evalRoutes);

app.use('/api/ops', opsRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((error, req, res, next) => {
  console.error('Unhandled API error:', error.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
});
app.use('/api/voice', voiceRoutes);


module.exports = app;