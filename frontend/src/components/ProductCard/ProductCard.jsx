import { motion,useReducedMotion } from 'framer-motion';
import { ArrowUpRight,Heart,ShoppingBag,Zap } from 'lucide-react';
import { Link,useNavigate } from 'react-router-dom';
import { money } from '../../utils/format';
import Rating from '../common/Rating';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function ProductCard({product,index=0}){
  const {addItem}=useCart(),{ids,toggle}=useWishlist(),navigate=useNavigate(),reduce=useReducedMotion();
  const discount=product.originalPrice>product.price?(product.discountPercentage||Math.round((1-product.price/product.originalPrice)*100)):0;
  const hasVariants=(product.variants||[]).filter(v=>v.active!==false).length>0;
  const add=()=>hasVariants?navigate(`/product/${product.slug}`):addItem(product);
  const buy=()=>{if(hasVariants)return navigate(`/product/${product.slug}`);addItem(product,1,false);navigate('/checkout')};
  return <motion.article initial={reduce?false:{opacity:0,y:22}} whileInView={{opacity:1,y:0}} viewport={{once:true,margin:'-50px'}} transition={{duration:.55,delay:Math.min(index*.045,.18),ease:[.2,.75,.25,1]}} whileHover={reduce?{}:{y:-7}} className="group min-w-0 rounded-[1.8rem] border border-transparent p-2 transition duration-500 hover:border-saffron-200/70 hover:bg-white hover:shadow-lift">
    <div className="image-zoom relative aspect-square overflow-hidden rounded-[1.45rem] bg-cream shadow-sm">
      <Link to={`/product/${product.slug}`} aria-label={`View ${product.name} details`} className="block h-full w-full"><img src={product.images?.[0]} alt={product.name} loading="lazy" className="product-media"/></Link>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/20 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100"/>
      <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">{discount>0&&<span className="badge bg-gold-sheen text-white">{discount}% OFF</span>}{product.newArrival&&<span className="badge bg-burgundy-600 text-white">NEW</span>}{product.stockQuantity>0&&product.stockQuantity<=5&&<span className="badge bg-red-100/95 text-red-700">Only {product.stockQuantity} left</span>}</div>
      <button onClick={()=>toggle(product)} className={`absolute right-3 top-3 z-20 grid size-10 place-items-center rounded-full border border-white/60 bg-white/85 shadow-card backdrop-blur-xl transition duration-300 hover:scale-110 ${ids.includes(product._id)?'text-red-500':'text-stone-600'}`} aria-label="Toggle wishlist"><Heart size={18} fill={ids.includes(product._id)?'currentColor':'none'}/></button>
      <div className="absolute bottom-3 left-3 right-3 z-20 translate-y-4 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 max-sm:hidden"><button disabled={!product.stockQuantity} onClick={add} className="btn-primary w-full border border-white/10 bg-ink/95"><ShoppingBag size={16}/>{product.stockQuantity?(hasVariants?'Choose option':'Add to cart'):'Out of stock'}</button></div>
    </div>
    <div className="px-1 pb-2 pt-4">
      <div className="flex items-center justify-between gap-2"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-saffron-600">{product.category}</p><ArrowUpRight size={14} className="text-stone-300 transition group-hover:text-saffron-600"/></div>
      <Link to={`/product/${product.slug}`} className="mt-1 line-clamp-2 min-h-12 font-semibold leading-6 transition hover:text-burgundy-600">{product.name}</Link>
      <div className="mt-2"><Rating value={product.rating} count={product.reviewCount}/></div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2"><strong className="font-display text-xl">{money(product.price)}</strong>{hasVariants&&<span className="text-[10px] font-semibold text-stone-400">onwards</span>}{product.originalPrice>product.price&&<del className="text-sm text-stone-400">{money(product.originalPrice)}</del>}</div>
      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2 sm:hidden"><button disabled={!product.stockQuantity} onClick={add} className="btn-primary min-h-10 px-3 py-2 text-xs"><ShoppingBag size={15}/>{hasVariants?'Options':'Add'}</button><button onClick={buy} disabled={!product.stockQuantity} className="icon-btn size-10" aria-label="Buy now"><Zap size={16}/></button></div>
    </div>
  </motion.article>;
}
