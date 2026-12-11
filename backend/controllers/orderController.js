import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { demoStore } from '../store/demoStore.js';
import ApiError from '../utils/ApiError.js';
import { createDemoOrder,createMongoOrder } from '../services/orderService.js';
import { sendOrderEmails,sendOrderStatusEmail } from '../services/emailService.js';

export async function placeOrder(req,res){const order=req.app.locals.demoMode?await createDemoOrder(req.user._id,req.body):await createMongoOrder(req.user._id,req.body);sendOrderEmails(order.toObject?order.toObject():order).catch(err=>console.error('Order email error:',err.message));res.status(201).json({success:true,order});}
export async function myOrders(req,res){let orders;if(req.app.locals.demoMode)orders=demoStore.orders.filter(o=>String(o.user)===String(req.user._id)).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));else orders=await Order.find({user:req.user._id}).sort({createdAt:-1}).lean();res.json({success:true,orders});}
export async function getOrder(req,res){let order;if(req.app.locals.demoMode)order=demoStore.orders.find(o=>o._id===req.params.id||o.orderId===req.params.id);else order=await Order.findOne({$or:[{orderId:req.params.id},...(req.params.id.match(/^[0-9a-fA-F]{24}$/)?[{_id:req.params.id}]:[])]}).lean();if(!order)throw new ApiError(404,'Order not found.');if(req.user.role!=='admin'&&String(order.user)!==String(req.user._id))throw new ApiError(403,'You cannot view this order.');res.json({success:true,order});}
export async function listAllOrders(req,res){const{status,search}=req.query;let orders;if(req.app.locals.demoMode){orders=demoStore.orders.filter(o=>(!status||o.status===status)&&(!search||`${o.orderId} ${o.shippingAddress.fullName} ${o.shippingAddress.phone}`.toLowerCase().includes(search.toLowerCase())));}else{const q={};if(status)q.status=status;if(search)q.$or=[{orderId:new RegExp(search,'i')},{'shippingAddress.fullName':new RegExp(search,'i')},{'shippingAddress.phone':new RegExp(search,'i')}];orders=await Order.find(q).sort({createdAt:-1}).limit(200).lean();}res.json({success:true,orders});}
export async function updateOrderStatus(req,res){
  const{status,note}=req.body;let order;
  if(req.app.locals.demoMode){order=demoStore.orders.find(o=>o._id===req.params.id);if(!order)throw new ApiError(404,'Order not found.');if(status==='Cancelled'&&order.status!=='Cancelled'){for(const line of order.items){const p=demoStore.products.find(x=>x._id===String(line.product));if(p){if(line.variantId){const v=(p.variants||[]).find(x=>String(x._id)===String(line.variantId));if(v)v.stockQuantity+=line.quantity;}p.stockQuantity+=line.quantity;p.soldCount=Math.max(0,(p.soldCount||0)-line.quantity);}}}order.status=status;order.statusHistory.push({status,note:note||'',at:new Date().toISOString()});}
  else{order=await Order.findById(req.params.id);if(!order)throw new ApiError(404,'Order not found.');if(status==='Cancelled'&&order.status!=='Cancelled'){for(const line of order.items){const product=await Product.findById(line.product);if(!product)continue;if(line.variantId){const variant=product.variants.id(line.variantId);if(variant)variant.stockQuantity+=line.quantity;}product.stockQuantity+=line.quantity;product.soldCount=Math.max(0,(product.soldCount||0)-line.quantity);await product.save();}}order.status=status;order.statusHistory.push({status,note:note||''});await order.save();}
  sendOrderStatusEmail(order.toObject?order.toObject():order).catch(error=>console.error('Order status email error:',error.message));
  res.json({success:true,order});
}
