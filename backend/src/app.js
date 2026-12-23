const express = require('express');
const healthRoutes = require('./routes/health.routes');
const ndrRoutes = require('./routes/ndr.routes');
const shipmentRoutes = require('./routes/shipment.routes');
const pincodeRoutes = require('./routes/pincode.routes');

const app = express();

app.use(express.json());

// Health route
app.use('/api/health', healthRoutes);
app.use('/api/ndr', ndrRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/pincodes', pincodeRoutes);

module.exports = app;