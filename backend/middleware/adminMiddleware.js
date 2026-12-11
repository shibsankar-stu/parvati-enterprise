import ApiError from '../utils/ApiError.js';
export function adminOnly(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') throw new ApiError(403, 'Administrator access required.');
  next();
}
