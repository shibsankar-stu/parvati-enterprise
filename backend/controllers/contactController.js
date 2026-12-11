import { sendContactEmail } from '../services/emailService.js';
export async function contact(req,res){await sendContactEmail(req.body);res.status(202).json({success:true,message:'Your message has been received.'});}
