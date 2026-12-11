import { createContext,useContext,useEffect,useMemo,useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext=createContext(null);
const localIds=()=>{try{const parsed=JSON.parse(localStorage.getItem('pe_wishlist'));return Array.isArray(parsed)?parsed.filter(id=>typeof id==='string'):[]}catch{return[]}};

export function WishlistProvider({children}){
  const {user}=useAuth();
  const [ids,setIds]=useState(localIds);
  useEffect(()=>{
    if(!user)return;
    api.get('/users/wishlist').then(({data})=>{
      setIds(current=>{
        const serverProducts=Array.isArray(data?.products)?data.products:[];const merged=[...new Set([...current,...serverProducts.filter(p=>p?._id).map(p=>p._id)])];
        localStorage.setItem('pe_wishlist',JSON.stringify(merged));
        return merged;
      });
    }).catch(()=>{});
  },[user?._id]);
  const toggle=async product=>{
    const active=!ids.includes(product._id);
    setIds(current=>{
      const next=active?[...current,product._id]:current.filter(id=>id!==product._id);
      localStorage.setItem('pe_wishlist',JSON.stringify(next));
      return next;
    });
    if(user)api.put(`/users/wishlist/${product._id}`).catch(()=>{});
    toast.success(active?'Saved to wishlist':'Removed from wishlist');
  };
  return <WishlistContext.Provider value={useMemo(()=>({ids,toggle}),[ids])}>{children}</WishlistContext.Provider>;
}
export const useWishlist=()=>useContext(WishlistContext);
