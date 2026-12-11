import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { demoStore, newId } from '../store/demoStore.js';
import ApiError from '../utils/ApiError.js';
import { signToken, cookieOptions } from '../utils/auth.js';

const safeUser = user => { const plain=user.toJSON ? user.toJSON() : {...user}; delete plain.password; return plain; };
const issue = (res,user) => { const token=signToken(user); res.cookie('pe_token',token,cookieOptions()); return token; };

export async function register(req,res) {
  const {name,email,phone,password}=req.body; const normalized=email.toLowerCase(); let user;
  if (req.app.locals.demoMode) {
    if (demoStore.users.some(u=>u.email===normalized)) throw new ApiError(409,'An account with this email already exists.');
    user={_id:newId('user'),name,email:normalized,phone,password:await bcrypt.hash(password,10),role:'customer',wishlist:[],cart:[],isActive:true,createdAt:new Date().toISOString()}; demoStore.users.push(user);
  } else user=await User.create({name,email:normalized,phone,password});
  const token=issue(res,user); res.status(201).json({success:true,user:safeUser(user),...(req.app.locals.demoMode?{previewToken:token}:{})});
}
export async function login(req,res) {
  const {email,password}=req.body; let user; let valid=false;
  if (req.app.locals.demoMode) { user=demoStore.users.find(u=>u.email===email.toLowerCase()); valid=user ? await bcrypt.compare(password,user.password):false; }
  else { user=await User.findOne({email:email.toLowerCase()}).select('+password'); valid=user ? await user.comparePassword(password):false; }
  if (!user || !valid) throw new ApiError(401,'Incorrect email or password.');
  if (user.isActive === false) throw new ApiError(403,'This account has been disabled.');
  const token=issue(res,user); res.json({success:true,user:safeUser(user),...(req.app.locals.demoMode?{previewToken:token}:{})});
}
export async function adminLogin(req,res) {
  const {email,password}=req.body; let user; let valid=false;
  if (req.app.locals.demoMode) { user=demoStore.users.find(u=>u.email===email.toLowerCase()&&u.role==='admin'); valid=user?await bcrypt.compare(password,user.password):false; }
  else { user=await User.findOne({email:email.toLowerCase(),role:'admin'}).select('+password'); valid=user?await user.comparePassword(password):false; }
  if (!user||!valid) throw new ApiError(401,'Invalid administrator credentials.');
  const token=issue(res,user); res.json({success:true,user:safeUser(user),...(req.app.locals.demoMode?{previewToken:token}:{})});
}
export async function changePassword(req,res) {
  const {currentPassword,newPassword}=req.body;if(currentPassword===newPassword)throw new ApiError(400,'New password must be different from the current password.');let user,valid;
  if(req.app.locals.demoMode){user=demoStore.users.find(item=>String(item._id)===String(req.user._id));valid=user?await bcrypt.compare(currentPassword,user.password):false;if(valid)user.password=await bcrypt.hash(newPassword,12);}
  else{user=await User.findById(req.user._id).select('+password');valid=user?await user.comparePassword(currentPassword):false;if(valid){user.password=newPassword;await user.save();}}
  if(!valid)throw new ApiError(401,'Current password is incorrect.');
  issue(res,user);res.json({success:true,message:'Password changed successfully.'});
}
export function logout(_req,res) { res.clearCookie('pe_token',{...cookieOptions(),maxAge:0}); res.json({success:true,message:'Logged out successfully.'}); }
export function me(req,res) { res.json({success:true,user:req.user?safeUser(req.user):null}); }
