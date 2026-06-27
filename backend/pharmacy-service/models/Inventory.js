import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema({
  pharmacyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pharmacy',
    required: true
  },
  medicineName: {
    type: String,
    required: true,
    trim: true
  },
  genericName: {
    type: String,
    trim: true
  },
  manufacturer: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Pain Relief', 'Antibiotics', 'Vitamins', 'Cardiovascular', 'Diabetes', 'Respiratory', 'Digestive', 'Other']
  },
  dosage: {
    strength: String,
    form: { type: String, enum: ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Cream', 'Drops', 'Inhaler'] }
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  minStockLevel: {
    type: Number,
    default: 10
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  prescriptionRequired: {
    type: Boolean,
    default: false
  },
  expiryDate: {
    type: Date
  },
  batchNumber: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastRestocked: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
inventorySchema.index({ pharmacyId: 1, medicineName: 1 });
inventorySchema.index({ pharmacyId: 1, category: 1 });
inventorySchema.index({ medicineName: 'text', genericName: 'text' });

// Virtual for stock status
inventorySchema.virtual('stockStatus').get(function() {
  if (this.quantity === 0) return 'out-of-stock';
  if (this.quantity <= this.minStockLevel) return 'low-stock';
  return 'in-stock';
});

inventorySchema.set('toJSON', { virtuals: true });

export default mongoose.model('Inventory', inventorySchema);
