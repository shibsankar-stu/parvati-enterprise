import Category from '../models/Category.js';
import { demoStore } from '../store/demoStore.js';
export async function listCategories(req,res){const rows=req.app.locals.demoMode?demoStore.categories.filter(c=>c.active):await Category.find({active:true}).sort({name:1}).lean();res.json({success:true,categories:rows});}
