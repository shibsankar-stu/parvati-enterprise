import User from '../models/User.js';
import { demoStore } from '../store/demoStore.js';
import ApiError from '../utils/ApiError.js';

const safe=u=>{const v=u.toJSON?u.toJSON():{...u};delete v.password;return v;};
const withVariant=(product,variantId)=>{if(!product)return null;const plain=product.toObject?product.toObject():{...product};if(!variantId)return plain;const variant=(plain.variants||[]).find(v=>String(v._id)===String(variantId)&&v.active!==false);if(!variant)return null;return {...plain,price:variant.price,originalPrice:variant.originalPrice||variant.price,stockQuantity:variant.stockQuantity,sku:variant.sku,selectedVariant:{_id:variant._id,label:variant.label,sku:variant.sku}};};
export async function profile(req,res){res.json({success:true,user:safe(req.user)});}
export async function updateProfile(req,res){const allowed=['name','phone','address'];const patch=Object.fromEntries(Object.entries(req.body).filter(([k])=>allowed.includes(k)));let user;if(req.app.locals.demoMode){user=demoStore.users.find(u=>u._id===String(req.user._id));Object.assign(user,patch);}else user=await User.findByIdAndUpdate(req.user._id,patch,{new:true,runValidators:true});res.json({success:true,user:safe(user)});}
export async function getCart(req,res){
  let items=[];
  if(req.app.locals.demoMode){const user=demoStore.users.find(u=>u._id===String(req.user._id));items=(user.cart||[]).map(i=>({product:withVariant(demoStore.products.find(p=>p._id===String(i.product||i.productId)),i.variantId),quantity:i.quantity})).filter(i=>i.product);}
  else{const user=await User.findById(req.user._id).populate('cart.product');items=user.cart.map(i=>({product:withVariant(i.product,i.variantId),quantity:i.quantity})).filter(i=>i.product);}
  res.json({success:true,items});
}
export async function saveCart(req,res){
  const items=req.body.items||[];
  if(items.some(i=>!i.productId||!Number.isInteger(Number(i.quantity))||i.quantity<1||i.quantity>20))throw new ApiError(400,'Invalid cart contents.');
  const mapped=items.map(i=>({product:String(i.productId),variantId:i.variantId?String(i.variantId):undefined,quantity:Number(i.quantity)}));
  if(req.app.locals.demoMode){const user=demoStore.users.find(u=>u._id===String(req.user._id));user.cart=mapped;}else await User.findByIdAndUpdate(req.user._id,{cart:mapped},{runValidators:true});
  res.json({success:true,message:'Cart saved.'});
}
export async function getWishlist(req,res){let products;if(req.app.locals.demoMode){const user=demoStore.users.find(u=>u._id===String(req.user._id));products=demoStore.products.filter(p=>(user.wishlist||[]).includes(p._id));}else{const user=await User.findById(req.user._id).populate('wishlist');products=user.wishlist;}res.json({success:true,products});}
export async function toggleWishlist(req,res){let active;if(req.app.locals.demoMode){const user=demoStore.users.find(u=>u._id===String(req.user._id));user.wishlist=user.wishlist||[];const idx=user.wishlist.indexOf(req.params.productId);if(idx>=0){user.wishlist.splice(idx,1);active=false;}else{user.wishlist.push(req.params.productId);active=true;}}else{const user=await User.findById(req.user._id);const exists=user.wishlist.some(id=>String(id)===req.params.productId);await User.findByIdAndUpdate(req.user._id,exists?{$pull:{wishlist:req.params.productId}}:{$addToSet:{wishlist:req.params.productId}});active=!exists;}res.json({success:true,active});}
