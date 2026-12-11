import 'dotenv/config';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { initializeDemoStore } from './store/demoStore.js';

if(process.env.NODE_ENV==='production'){
  const missing=['MONGO_URI','JWT_SECRET','CLIENT_URL'].filter(key=>!process.env[key]);
  if(missing.length){console.error(`Missing required production environment variables: ${missing.join(', ')}`);process.exit(1);}
  if(process.env.JWT_SECRET.length<32){console.error('JWT_SECRET must contain at least 32 characters in production.');process.exit(1);}
  const origins=process.env.CLIENT_URL.split(',').map(value=>value.trim());
  if(origins.some(origin=>!origin.startsWith('https://'))){console.error('Every production CLIENT_URL origin must use HTTPS.');process.exit(1);}
}
const port=Number(process.env.PORT||5000);
const connected=await connectDB().catch(error=>{console.error('MongoDB connection failed:',error.message);process.exit(1);});
if(!connected)await initializeDemoStore();
const app=createApp({demoMode:!connected});
const server=app.listen(port,'0.0.0.0',()=>console.log(`Parvati Enterprise API listening on ${port}`));
const shutdown=()=>server.close(()=>process.exit(0));
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
process.on('unhandledRejection',error=>{console.error(error);server.close(()=>process.exit(1));});
