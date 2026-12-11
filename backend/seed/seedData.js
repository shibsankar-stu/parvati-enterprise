import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Order from '../models/Order.js';
import { sampleUsers } from '../data/catalog.js';
import { buildRasoiyaCategories,buildRasoiyaDrafts } from '../data/rasoiyaCatalog.js';

if(!process.env.MONGO_URI){console.error('MONGO_URI is required to seed MongoDB.');process.exit(1);}
try{
  await connectDB();
  await Promise.all([Order.deleteMany({}),Product.deleteMany({}),Category.deleteMany({}),User.deleteMany({})]);
  const categories=buildRasoiyaCategories(),drafts=buildRasoiyaDrafts();
  await Category.insertMany(categories.map(({_id,...category})=>category));
  const createdProducts=await Product.insertMany(drafts.map(({_id,...product})=>product));
  const users=[];
  for(const user of sampleUsers){const{_id,...plain}=user;users.push(await User.create({...plain,password:user.role==='admin'?'Admin@12345':'Customer@123'}));}
  console.log(`Seed complete: ${createdProducts.length} Rasoiya/Kiran Ganga product drafts, ${categories.length} categories, ${users.length} users, 0 sample orders.`);
  console.log('Development admin: admin@parvatienterprise.in / Admin@12345');
  console.log('Add real prices, stock and approved images in Admin before publishing products.');
}catch(error){console.error(error);process.exitCode=1;}finally{await mongoose.disconnect();}
