import mongoose from 'mongoose';

const deliveryAgentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  vehicleType: {
    type: String,
    enum: ['bike', 'scooter', 'car', 'bicycle'],
    required: true
  },
  vehicleNumber: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'busy', 'offline'],
    default: 'offline'
  },
  currentLocation: {
    latitude: Number,
    longitude: Number,
    updatedAt: Date
  },
  activeDeliveries: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Delivery'
  }],
  completedDeliveries: {
    type: Number,
    default: 0
  },
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  earnings: {
    today: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  documents: {
    license: {
      number: String,
      expiryDate: Date,
      verified: { type: Boolean, default: false }
    },
    insurance: {
      number: String,
      expiryDate: Date,
      verified: { type: Boolean, default: false }
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for geospatial queries
deliveryAgentSchema.index({ 'currentLocation': '2dsphere' });
deliveryAgentSchema.index({ status: 1 });

export default mongoose.model('DeliveryAgent', deliveryAgentSchema);
