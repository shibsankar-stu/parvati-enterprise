import jwt from 'jsonwebtoken';

export const signToken = user => jwt.sign({ sub:String(user._id), role:user.role }, process.env.JWT_SECRET || 'demo-only-secret-change-me', { expiresIn:process.env.JWT_EXPIRES_IN || '7d' });
export const cookieOptions = () => ({
  httpOnly:true,
  secure:process.env.NODE_ENV === 'production',
  sameSite:process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge:7*24*60*60*1000,
  path:'/',
  ...(process.env.COOKIE_DOMAIN ? { domain:process.env.COOKIE_DOMAIN } : {})
});
