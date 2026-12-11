import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import { createOrderId } from '../utils/orderId.js';
import { demoStore, newId } from '../store/demoStore.js';

const totals=items=>{const subtotal=items.reduce((sum,i)=>sum+i.price*i.quantity,0),deliveryCharge=subtotal>=999?0:79;return{subtotal,deliveryCharge,discount:0,total:subtotal+deliveryCharge};};
const validateQuantity=value=>{const quantity=Number(value);if(!Number.isInteger(quantity)||quantity<1||quantity>20)throw new ApiError(400,'Invalid item quantity.');return quantity;};
function resolveVariant(product,line){
  const variants=(product.variants||[]).filter(v=>v.active!==false);
  if(!variants.length){if(line.variantId)throw new ApiError(409,`The selected option for ${product.name} is no longer available.`);return null;}
  const variant=variants.find(v=>String(v._id)===String(line.variantId));
  if(!variant)throw new ApiError(409,`Please select an available option for ${product.name}.`);
  return variant;
}
function orderLine(product,variant,quantity){return{product:product._id,name:product.name,image:product.images[0],sku:variant?.sku||product.sku,variantId:variant?String(variant._id):undefined,variantLabel:variant?.label,price:variant?.price??product.price,quantity};}

export async function createDemoOrder(userId,payload){
  const lineItems=[];
  for(const line of payload.items){const product=demoStore.products.find(p=>p._id===String(line.productId)&&p.active);if(!product)throw new ApiError(404,'A product in your cart is no longer available.');const quantity=validateQuantity(line.quantity),variant=resolveVariant(product,line),stock=variant?.stockQuantity??product.stockQuantity;if(stock<quantity)throw new ApiError(409,`${product.name}${variant?` (${variant.label})`:''} has only ${stock} item(s) available.`);lineItems.push(orderLine(product,variant,quantity));}
  lineItems.forEach(line=>{const product=demoStore.products.find(x=>x._id===String(line.product));if(line.variantId){const variant=product.variants.find(v=>String(v._id)===line.variantId);variant.stockQuantity-=line.quantity;product.stockQuantity=Math.max(0,product.stockQuantity-line.quantity);}else product.stockQuantity-=line.quantity;product.soldCount=(product.soldCount||0)+line.quantity;});
  const order={_id:newId('order'),orderId:createOrderId(),user:String(userId),items:lineItems,shippingAddress:payload.shippingAddress,...totals(lineItems),paymentMethod:'cod',paymentStatus:'pending',status:'Pending',statusHistory:[{status:'Pending',note:'Order placed',at:new Date().toISOString()}],orderDate:new Date().toISOString(),createdAt:new Date().toISOString()};demoStore.orders.unshift(order);return order;
}

export async function createMongoOrder(userId,payload){
  const session=await mongoose.startSession();let created;
  try{await session.withTransaction(async()=>{const ids=payload.items.map(i=>i.productId),products=await Product.find({_id:{$in:ids},active:true}).session(session),byId=new Map(products.map(p=>[String(p._id),p])),lineItems=[];
    for(const line of payload.items){const product=byId.get(String(line.productId)),quantity=validateQuantity(line.quantity);if(!product)throw new ApiError(404,'A product in your cart is no longer available.');const variant=resolveVariant(product,line),stock=variant?.stockQuantity??product.stockQuantity;if(stock<quantity)throw new ApiError(409,`${product.name}${variant?` (${variant.label})`:''} has only ${stock} item(s) available.`);if(variant){variant.stockQuantity-=quantity;product.stockQuantity=Math.max(0,product.stockQuantity-quantity);}else product.stockQuantity-=quantity;product.soldCount+=quantity;await product.save({session});lineItems.push(orderLine(product,variant,quantity));}
    [created]=await Order.create([{orderId:createOrderId(),user:userId,items:lineItems,shippingAddress:payload.shippingAddress,...totals(lineItems),paymentMethod:'cod',paymentStatus:'pending',status:'Pending',statusHistory:[{status:'Pending',note:'Order placed'}]}],{session});
  });return created;}finally{await session.endSession();}
}
