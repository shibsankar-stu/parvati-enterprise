import rateLimit from 'express-rate-limit';
export const apiLimiter = rateLimit({ windowMs:15*60*1000, limit:300, standardHeaders:'draft-7', legacyHeaders:false, message:{success:false,message:'Too many requests. Please try again shortly.'} });
export const authLimiter = rateLimit({ windowMs:15*60*1000, limit:20, skipSuccessfulRequests:true, standardHeaders:'draft-7', legacyHeaders:false, message:{success:false,message:'Too many login attempts. Please wait 15 minutes.'} });
export const orderLimiter = rateLimit({ windowMs:10*60*1000, limit:20, standardHeaders:'draft-7', legacyHeaders:false, message:{success:false,message:'Too many order attempts. Please try again shortly.'} });
