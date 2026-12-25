const mongoose = require('mongoose');

const ndrSchema = new mongoose.Schema(
  {
    ndrId: {
      type: String,
      required: true
    },

    awb: {
      type: String,
      required: true
    },

    brand: {
      type: String,
      default: null
    },

    reasonCode: {
      type: String,
      required: true
    },

    courierRemark: {
      type: String,
      default: null
    },

    attemptNo: {
      type: Number,
      default: 1
    },

    paymentMode: {
      type: String,
      enum: ['COD', 'PREPAID'],
      default: 'COD'
    },

    preferredLanguage: {
      type: String,
      enum: ['English', 'Hinglish', 'Hindi', 'Tamil'],
      default: 'English'
    },

    status: {
      type: String,
      default: 'OPEN'
    },

    lastSyncedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

ndrSchema.index(
  { ndrId: 1 },
  { unique: true}
);

module.exports = mongoose.model('NDR', ndrSchema);