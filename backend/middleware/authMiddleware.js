import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { demoStore } from '../store/demoStore.js';
import ApiError from '../utils/ApiError.js';

export async function protect(req, _res, next) {
  const bearer = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null;
  const previewFallback = req.headers['x-preview-token'] || req.body?._previewToken || req.query?._previewToken;
  const token = req.cookies?.pe_token || bearer || previewFallback;
  if(req.body?._previewToken)delete req.body._previewToken;
  if (!token) throw new ApiError(401, 'Please log in to continue.');
  const decoded = jwt.verify(token, process.env.JWT_SECRET || 'demo-only-secret-change-me');
  let user;
  if (req.app.locals.demoMode) user = demoStore.users.find(u => String(u._id) === String(decoded.sub));
  else user = await User.findById(decoded.sub).select('+password');
  if (!user || user.isActive === false) throw new ApiError(401, 'This account is unavailable.');
  req.user=user; next();
}
export function optionalAuth(req, res, next) {
  if (!req.cookies?.pe_token && !req.headers.authorization && !req.headers['x-preview-token'] && !req.body?._previewToken && !req.query?._previewToken) return next();
  return protect(req,res,next);
}
