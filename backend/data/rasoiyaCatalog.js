import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import slugify from 'slugify';

const __dirname=path.dirname(fileURLToPath(import.meta.url));
export const rasoiyaSource=JSON.parse(fs.readFileSync(path.join(__dirname,'rasoiya_products.json'),'utf8'));
const categoryImages={
  'Pressure Cookers':'/images/category-cooker.jpg','Combo Offers':'/images/category-cookware.jpg',
  'Non-Stick Cookware':'/images/category-cookware.jpg','Stainless Steel Cookware':'/images/product-utility.jpg',
  'LPG Stoves':'/images/category-stove.jpg','Small Appliances':'/images/category-induction.jpg',
  'Hot Pots':'/images/product-utility.jpg','Accessories':'/images/category-accessories.jpg'
};
const clean=value=>value===null||value===undefined?'':String(value).trim();
export function buildRasoiyaCategories(){return rasoiyaSource.categories.map((name,index)=>({
  _id:`ras-cat-${index+1}`,name,slug:slugify(name,{lower:true,strict:true}),
  description:`Explore ${name.toLowerCase()} from the Rasoiya and Kiran Ganga catalogue.`,
  image:categoryImages[name]||'/images/category-cookware.jpg',active:true
}));}
export function buildRasoiyaDrafts(){return rasoiyaSource.products.map((source,index)=>{
  const features=(source.features||[]).filter(Boolean);
  const variants=(source.variants||[]).map((v,i)=>({
    _id:`${source.id}-variant-${i+1}`,label:v.label||`Option ${i+1}`,
    sku:`RH-${String(index+1).padStart(3,'0')}-${String(i+1).padStart(2,'0')}`,
    price:0,originalPrice:0,stockQuantity:0,active:true,
    specifications:Object.fromEntries(Object.entries(v).filter(([key,value])=>key!=='label'&&value!=null).map(([key,value])=>[key,clean(value)]))
  }));
  const specs={Brand:source.brand||'Rasoiya','Sub category':source.subCategory||'','Series':source.series||'',Material:source.material||'',Warranty:source.warranty||'','Induction compatible':source.inductionCompatible===true?'Yes':source.inductionCompatible===false?'No':'Not specified','Country of Origin':rasoiyaSource.company.madeIn||'India'};
  if(source.certifications?.length)specs.Certifications=source.certifications.join(', ');
  return {
    _id:`ras-${index+1}`,name:source.name,slug:source.id,category:source.category,brand:source.brand||'Rasoiya',
    sku:`RH-${String(index+1).padStart(3,'0')}`,price:0,originalPrice:0,discountPercentage:0,stockQuantity:0,
    shortDescription:[source.series,source.material,source.subCategory].filter(Boolean).join(' · ').slice(0,300)||`${source.brand||'Rasoiya'} kitchen product`,
    description:[`${source.name} from the ${source.brand||'Rasoiya'} catalogue.`,source.notes,features.length?`Key features: ${features.join(', ')}.`:''].filter(Boolean).join(' '),
    images:[categoryImages[source.category]||'/images/category-cookware.jpg'],specifications:Object.fromEntries(Object.entries(specs).filter(([,v])=>v)),features,
    tags:[source.brand,source.category,source.subCategory,source.series,source.material].filter(Boolean).map(v=>String(v).toLowerCase()),variants,
    rating:0,reviewCount:0,reviews:[],featured:false,bestSeller:false,newArrival:false,active:false,soldCount:0,
    sourceCatalog:'Rasoiya 2026',sourceId:source.id,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()
  };
});}
