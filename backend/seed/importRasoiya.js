import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { buildRasoiyaCategories,buildRasoiyaDrafts } from '../data/rasoiyaCatalog.js';
if(!process.env.MONGO_URI){console.error('MONGO_URI is required to import the production catalogue.');process.exit(1);}
try{
  await connectDB();
  const categories=buildRasoiyaCategories(),products=buildRasoiyaDrafts();
  for(const category of categories){const {_id,...data}=category;await Category.findOneAndUpdate({name:data.name},{$set:data},{upsert:true,new:true,setDefaultsOnInsert:true});}
  let created=0,updated=0;
  for(const product of products){const {_id,...data}=product;const existing=await Product.findOne({$or:[{sourceId:data.sourceId},{slug:data.slug}]});if(existing){
      // Preserve all commerce data already entered by an admin during repeat imports.
      const commerce={price:existing.price,originalPrice:existing.originalPrice,stockQuantity:existing.stockQuantity,images:existing.images,active:existing.active,featured:existing.featured,bestSeller:existing.bestSeller,newArrival:existing.newArrival,variants:existing.variants};
      Object.assign(existing,data,commerce);await existing.save();updated++;
    }else{await Product.create(data);created++;}
  }
  console.log(`Rasoiya catalogue import complete: ${created} created, ${updated} updated, ${products.length} total drafts.`);
  console.log('Products remain inactive until an admin adds real variant prices, stock and approved images, then publishes them.');
}catch(error){console.error(error);process.exitCode=1;}finally{await mongoose.disconnect();}
