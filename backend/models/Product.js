import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, required: true, maxlength: 800 },
  verified: { type: Boolean, default: false }
}, { timestamps: true });

const variantSchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true, maxlength: 100 },
  sku: { type: String, required: true, trim: true, uppercase: true, maxlength: 80 },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 },
  stockQuantity: { type: Number, required: true, min: 0, default: 0 },
  active: { type: Boolean, default: true },
  specifications: { type: Map, of: String, default: {} }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160, index: 'text' },
  slug: { type: String, required: true, unique: true, lowercase: true, index: true },
  description: { type: String, required: true, maxlength: 5000 },
  shortDescription: { type: String, required: true, maxlength: 300 },
  price: { type: Number, required: true, min: 0, index: true },
  originalPrice: { type: Number, min: 0 },
  discountPercentage: { type: Number, min: 0, max: 95, default: 0, index: true },
  category: { type: String, required: true, index: true },
  brand: { type: String, default: 'Parvati Select', trim: true, index: true },
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
  stockQuantity: { type: Number, required: true, min: 0, default: 0, index: true },
  images: [{ type: String, required: true }],
  variants: { type: [variantSchema], default: [] },
  specifications: { type: Map, of: String, default: {} },
  features: [{ type: String, maxlength: 180 }],
  tags: [{ type: String, lowercase: true, trim: true }],
  rating: { type: Number, min: 0, max: 5, default: 0, index: true },
  reviewCount: { type: Number, min: 0, default: 0 },
  reviews: [reviewSchema],
  featured: { type: Boolean, default: false, index: true },
  bestSeller: { type: Boolean, default: false, index: true },
  newArrival: { type: Boolean, default: false, index: true },
  active: { type: Boolean, default: true, index: true },
  soldCount: { type: Number, default: 0, min: 0 },
  sourceCatalog: { type: String, trim: true },
  sourceId: { type: String, trim: true, sparse: true, unique: true }
}, { timestamps: true });

productSchema.index({ name: 'text', category: 'text', brand: 'text', sku: 'text', tags: 'text' });
productSchema.index({ category: 1, price: 1, rating: -1 });
productSchema.index({ 'variants.sku': 1 });

export default mongoose.model('Product', productSchema);
