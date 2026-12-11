import { Router } from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import crypto from 'crypto';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { validate } from '../middleware/validate.js';
import { dashboard,customers } from '../controllers/adminController.js';
import { createProduct,updateProduct,deleteProduct,listProducts,getAdminProduct } from '../controllers/productController.js';
import { listAllOrders,updateOrderStatus } from '../controllers/orderController.js';
import ApiError from '../utils/ApiError.js';

const router=Router();router.use(protect,adminOnly);
const productRules=[
  body('name').trim().isLength({min:3,max:160}),body('description').trim().isLength({min:10,max:5000}),body('shortDescription').trim().isLength({min:5,max:300}),
  body('price').isFloat({min:0}),body('stockQuantity').isInt({min:0}),body('category').notEmpty(),body('images').isArray({min:1,max:8}),
  body('variants').optional().isArray({max:50}),body('variants.*.label').optional().trim().notEmpty(),
  body('variants.*.price').optional().isFloat({min:0}),body('variants.*.originalPrice').optional().isFloat({min:0}),body('variants.*.stockQuantity').optional().isInt({min:0})
];
const imageExtensions=new Map([['image/jpeg','.jpg'],['image/png','.png'],['image/webp','.webp']]);
const storage=multer.diskStorage({destination:'uploads/',filename:(_req,file,cb)=>cb(null,`${Date.now()}-${crypto.randomBytes(5).toString('hex')}${imageExtensions.get(file.mimetype)}`)});
const upload=multer({storage,limits:{fileSize:5*1024*1024,files:6},fileFilter:(_req,file,cb)=>imageExtensions.has(file.mimetype)?cb(null,true):cb(new ApiError(400,'Only JPG, PNG and WebP images are allowed.'))});
router.get('/dashboard',dashboard);router.get('/analytics',dashboard);router.get('/customers',customers);
router.get('/products',(req,res,next)=>{req.query.includeInactive='true';return listProducts(req,res,next);});
router.get('/products/:id',getAdminProduct);router.post('/products',productRules,validate,createProduct);router.put('/products/:id',productRules,validate,updateProduct);router.delete('/products/:id',deleteProduct);
router.get('/orders',listAllOrders);router.patch('/orders/:id/status',body('status').isIn(['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled']),validate,updateOrderStatus);
router.post('/uploads',upload.array('images',6),(req,res)=>{const base=String(process.env.PUBLIC_API_URL||`${req.protocol}://${req.get('host')}`).replace(/\/$/,'');res.status(201).json({success:true,urls:req.files.map(file=>`${base}/uploads/${file.filename}`)});});
export default router;
