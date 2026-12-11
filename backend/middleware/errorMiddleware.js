import ApiError from '../utils/ApiError.js';

export function notFound(req, _res, next) { next(new ApiError(404, `Route ${req.originalUrl} not found`)); }
export function errorHandler(err, _req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong.';
  if (err.name === 'ValidationError') { status=400; message=Object.values(err.errors).map(e=>e.message).join(', '); }
  if (err.code === 11000) { status=409; message=`${Object.keys(err.keyPattern || {})[0] || 'Record'} already exists.`; }
  if (err.name === 'CastError') { status=400; message='Invalid resource identifier.'; }
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') { status=401; message='Your session is invalid or expired.'; }
  const payload = { success:false, message:status===500?'Something went wrong.':message };
  if (err.details) payload.errors=err.details;
  if(status===500)console.error(err);
  res.status(status).json(payload);
}
