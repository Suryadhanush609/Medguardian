import mongoose from 'mongoose';

const deliverySchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  orderNumber: {
    type: String,
    required: true
  },
  deliveryAgentId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  pickupLocation: {
    pharmacyId: mongoose.Schema.Types.ObjectId,
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  deliveryLocation: {
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  status: {
    type: String,
    enum: ['assigned', 'picked-up', 'in-transit', 'delivered', 'cancelled', 'failed'],
    default: 'assigned'
  },
  estimatedDistance: {
    type: Number, // in kilometers
    default: 0
  },
  actualDistance: {
    type: Number
  },
  estimatedTime: {
    type: Number, // in minutes
    default: 0
  },
  currentLocation: {
    latitude: Number,
    longitude: Number,
    updatedAt: Date
  },
  route: [{
    latitude: Number,
    longitude: Number,
    timestamp: { type: Date, default: Date.now }
  }],
  pickedUpAt: {
    type: Date
  },
  deliveredAt: {
    type: Date
  },
  deliveryProof: {
    signature: String,
    photo: String,
    notes: String
  },
  rating: {
    stars: { type: Number, min: 1, max: 5 },
    feedback: String,
    ratedAt: Date
  }
}, {
  timestamps: true
});

// Indexes
deliverySchema.index({ deliveryAgentId: 1, status: 1 });
deliverySchema.index({ orderId: 1 }, { unique: true });
deliverySchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Delivery', deliverySchema);
