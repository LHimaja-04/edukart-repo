import Order from '../models/Order.js';

export async function createOrder(req,res){
  const { items = [], address = '', paymentMethod = 'COD' } = req.body;
  const total = items.reduce((s,it)=> s + (it.price||0) * (it.qty||0), 0);
  const order = await Order.create({ userId:req.user.id, items, total, address, paymentMethod });
  res.status(201).json(order);
}

export async function myOrders(req,res){
  const orders = await Order.find({ userId:req.user.id }).sort({ createdAt:-1 }).lean();
  res.json(orders);
}
