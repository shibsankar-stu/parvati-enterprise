import bcrypt from 'bcryptjs';
import { sampleUsers } from '../data/catalog.js';
import { buildRasoiyaCategories,buildRasoiyaDrafts } from '../data/rasoiyaCatalog.js';

const clone=value=>JSON.parse(JSON.stringify(value));
export const demoStore={products:clone(buildRasoiyaDrafts()),categories:clone(buildRasoiyaCategories()),users:clone(sampleUsers),orders:[]};

export async function initializeDemoStore(){
  const admin=demoStore.users.find(u=>u.role==='admin');admin.password=await bcrypt.hash('Admin@12345',10);
  for(const user of demoStore.users.filter(u=>u.role==='customer'))user.password=await bcrypt.hash('Customer@123',10);
}
export const newId=prefix=>`${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
