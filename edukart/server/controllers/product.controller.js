import Product from '../models/Product.js';

export async function list(req,res){
  const { search = '', category, page=1, limit=12 } = req.query;
  const q = {};
  if(category) q.category = category;
  if(search) q.title = { $regex: search, $options: 'i' }; // Use regex for partial, case-insensitive search on title
  const skip = (Number(page)-1) * Number(limit);
  const [items, total] = await Promise.all([
    Product.find(q).sort({ createdAt:-1 }).skip(skip).limit(Number(limit)),
    Product.countDocuments(q)
  ]);
  res.json({ items, total });
}

export async function getOne(req,res){
  const p = await Product.findById(req.params.id);
  if(!p) return res.status(404).json({ error:'Not found' });
  res.json(p);
}

export async function create(req,res){
  const p = await Product.create(req.body);
  res.status(201).json(p);
}

export async function update(req,res){
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new:true });
  res.json(p);
}

export async function remove(req,res){
  await Product.findByIdAndDelete(req.params.id);
  res.status(204).end();
}
