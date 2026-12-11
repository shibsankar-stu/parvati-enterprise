import { useEffect,useState } from 'react';
import { Heart } from 'lucide-react';
import api from '../services/api';
import ProductGrid from '../components/ProductGrid/ProductGrid';
import EmptyState from '../components/common/EmptyState';
import { ProductGridSkeleton } from '../components/Loading/ProductSkeleton';
import { useWishlist } from '../context/WishlistContext';
import useSEO from '../hooks/useSEO';

export default function Wishlist(){
  useSEO('Wishlist','Your saved Parvati Enterprise products.');
  const {ids}=useWishlist();
  const [products,setProducts]=useState([]);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    if(!ids.length){setProducts([]);setLoading(false);return;}
    setLoading(true);
    api.get('/products',{params:{ids:ids.join(','),limit:48}}).then(r=>setProducts(r.data.products)).finally(()=>setLoading(false));
  },[ids.join(',')]);
  return <div className="container-shell py-12"><p className="eyebrow">Saved for later</p><h1 className="mt-2 font-display text-4xl sm:text-5xl">Your wishlist</h1><div className="mt-9">{loading?<ProductGridSkeleton/>:products.length?<ProductGrid products={products}/>:<EmptyState icon={Heart} title="No saved products" text="Tap the heart on any product to keep it here."/>}</div></div>;
}
