const express = require('express');
const healthRoutes = require('./routes/health.routes');
const ndrRoutes = require('./routes/ndr.routes');
const shipmentRoutes = require('./routes/shipment.routes');
const pincodeRoutes = require('./routes/pincode.routes');
const reattemptRoutes = require('./routes/reattempt.routes');
const adressRoutes = require('./routes/address.routes');
const paymentRoutes = require('./routes/payment.routes');
const rtoRoutes = require('./routes/rto.routes');
const optoutRoutes = require('./routes/optout.routes');
const webhookRoutes = require('./routes/webhook.routes');

const app = express();

app.use(express.json());

// Health route
app.use('/api/health', healthRoutes);
app.use('/api/ndr', ndrRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/pincodes', pincodeRoutes);
app.use('/api/reattempt', reattemptRoutes);
app.use('/api/address', adressRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/rto', rtoRoutes);
app.use('/api/optout', optoutRoutes);
app.use('/api/webhooks', webhookRoutes);

module.exports = app;