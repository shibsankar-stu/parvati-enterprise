import { Router } from 'express';
import { body } from 'express-validator';
import { placeOrder,myOrders,getOrder } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';import { validate } from '../middleware/validate.js';import { orderLimiter } from '../middleware/rateLimitMiddleware.js';
const router=Router();router.use(protect);
const address=[body('shippingAddress.fullName').trim().isLength({min:2,max:80}),body('shippingAddress.phone').matches(/^[6-9]\d{9}$/),body('shippingAddress.email').isEmail().normalizeEmail(),body('shippingAddress.address').trim().isLength({min:8,max:240}),body('shippingAddress.city').trim().isLength({min:2,max:80}),body('shippingAddress.state').trim().isLength({min:2,max:80}),body('shippingAddress.pincode').matches(/^\d{6}$/)];
router.post('/',orderLimiter,[body('items').isArray({min:1,max:30}),body('items.*.productId').notEmpty(),body('items.*.quantity').isInt({min:1,max:20}),...address],validate,placeOrder);
router.get('/',myOrders);router.get('/:id',getOrder);export default router;
