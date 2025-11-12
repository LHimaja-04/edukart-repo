import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import './config/db.js';

import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import orderRoutes from './routes/order.routes.js';

dotenv.config();
const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());
app.use(rateLimit({ windowMs: 15*60*1000, max: 300 }));

app.get('/health', (_,res)=> res.json({ ok:true }));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes); // This line is already correct, no change needed.
app.use('/api/orders', orderRoutes);

const port = process.env.PORT || 5000;
app.listen(port, ()=> console.log('API on :' + port));
