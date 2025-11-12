import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function register(req,res){
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if(exists) return res.status(409).json({ error:'Email already in use' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  const token = jwt.sign({ id:user._id, role:user.role }, process.env.JWT_SECRET || 'devsecret', { expiresIn:'7d' });
  res.json({ token, user:{ id:user._id, name:user.name, email:user.email, role:user.role } });
}

export async function login(req,res){
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if(!user || !(await bcrypt.compare(password, user.passwordHash || '')))
    return res.status(401).json({ error:'Invalid credentials' });
  const token = jwt.sign({ id:user._id, role:user.role }, process.env.JWT_SECRET || 'devsecret', { expiresIn:'7d' });
  res.json({ token, user:{ id:user._id, name:user.name, email:user.email, role:user.role } });
}
