import mongoose from 'mongoose';
const itemSchema = new mongoose.Schema({
  productId:{ type: mongoose.Schema.Types.ObjectId, ref:'Product', required:true },
  title:String,
  price:Number,
  qty:{ type:Number, default:1 }
});
const orderSchema = new mongoose.Schema({
  userId:{ type: mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  items:[itemSchema],
  total:Number,
  status:{ type:String, enum:['Pending','Paid','Shipped', 'Delivered', 'Cancelled'], default:'Pending' },
  address:String,
  payment:{ method:{ type:String, default:'COD' } }
},{ timestamps:true });
export default mongoose.model('Order', orderSchema);
