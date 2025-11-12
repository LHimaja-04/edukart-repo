import mongoose from 'mongoose';
const productSchema = new mongoose.Schema({
  title: { type: String, required: true, index: 'text' },
  desc: String,
  price: { type: Number, required: true, min: 0 },
  category: { type: String, index: true },
  img: String,
  rating: { type: Number, default: 0, min: 0, max: 5 },
  stock: { type: Number, default: 10 }
}, { timestamps: true });
export default mongoose.model('Product', productSchema);
