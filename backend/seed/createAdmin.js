import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

const name=String(process.env.ADMIN_SETUP_NAME||'Parvati Enterprise Admin').trim();
const email=String(process.env.ADMIN_SETUP_EMAIL||'').trim().toLowerCase();
const password=String(process.env.ADMIN_SETUP_PASSWORD||'');
const phone=String(process.env.ADMIN_SETUP_PHONE||'').trim();
const strong=/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,72}$/;

if(!process.env.MONGO_URI){console.error('MONGO_URI is required.');process.exit(1);}
if(!email||!/^\S+@\S+\.\S+$/.test(email)){console.error('Set a valid ADMIN_SETUP_EMAIL.');process.exit(1);}
if(!strong.test(password)){console.error('ADMIN_SETUP_PASSWORD must be 12–72 characters and include uppercase, lowercase, number and symbol.');process.exit(1);}
if(phone&&!/^[6-9]\d{9}$/.test(phone)){console.error('ADMIN_SETUP_PHONE must be a valid 10-digit Indian mobile number.');process.exit(1);}
try{
  await connectDB();
  const existing=await User.findOne({email});
  if(existing){console.error(`A user with ${email} already exists. No changes were made.`);process.exitCode=1;}
  else{
    await User.create({name,email,password,phone:phone||undefined,role:'admin',isActive:true});
    console.log(`Production administrator created: ${email}`);
    console.log('Remove ADMIN_SETUP_PASSWORD from the environment immediately, then sign in and verify access.');
  }
}catch(error){console.error(error.message);process.exitCode=1;}finally{await mongoose.disconnect();}
