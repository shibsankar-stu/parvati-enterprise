import { createContext,useCallback,useContext,useEffect,useMemo,useRef,useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext=createContext(null);
const itemKey=item=>`${item.product._id}:${item.product.selectedVariant?._id||''}`;
const getLocal=()=>{try{const parsed=JSON.parse(localStorage.getItem('pe_cart'));if(!Array.isArray(parsed))return[];return parsed.filter(item=>item?.product?._id&&Number.isFinite(Number(item.quantity))&&Number(item.quantity)>0).map(item=>({...item,quantity:Math.max(1,Math.floor(Number(item.quantity)))}));}catch{return[]}};

export function CartProvider({children}){
  const {user}=useAuth();const[items,setItems]=useState(getLocal);const[drawerOpen,setDrawerOpen]=useState(false);const hydrated=useRef(false);
  useEffect(()=>{try{localStorage.setItem('pe_cart',JSON.stringify(items))}catch{}if(user&&hydrated.current){const timer=setTimeout(()=>api.put('/users/cart',{items:items.map(i=>({productId:i.product._id,variantId:i.product.selectedVariant?._id||undefined,quantity:i.quantity}))}).catch(()=>{}),500);return()=>clearTimeout(timer)}},[items,user]);
  useEffect(()=>{if(!user){hydrated.current=false;return}api.get('/users/cart').then(r=>{const server=Array.isArray(r.data.items)?r.data.items:[];setItems(current=>{const map=new Map(server.filter(i=>i?.product?._id).map(i=>[itemKey(i),i]));current.filter(i=>i?.product?._id).forEach(i=>{const key=itemKey(i),old=map.get(key);map.set(key,{product:i.product,quantity:Math.min(i.product.stockQuantity,Math.max(old?.quantity||0,i.quantity))})});return[...map.values()].filter(i=>i.quantity>0)})}).finally(()=>{hydrated.current=true})},[user?._id]);
  const addItem=useCallback((product,quantity=1,open=true)=>{if(!product?.stockQuantity)return toast.error('Selected option is currently unavailable.');setItems(current=>{const key=`${product._id}:${product.selectedVariant?._id||''}`,found=current.find(i=>itemKey(i)===key),nextQty=Math.min(product.stockQuantity,(found?.quantity||0)+quantity);return found?current.map(i=>itemKey(i)===key?{...i,product,quantity:nextQty}:i):[...current,{product,quantity:Math.min(quantity,product.stockQuantity)}]});toast.success(`${product.name}${product.selectedVariant?.label?` (${product.selectedVariant.label})`:''} added to cart`);if(open)setDrawerOpen(true)},[]);
  const updateQuantity=(key,q)=>setItems(current=>current.map(i=>itemKey(i)===key?{...i,quantity:Math.max(1,Math.min(Number(q),i.product.stockQuantity))}:i));
  const removeItem=key=>setItems(current=>current.filter(i=>itemKey(i)!==key));const clearCart=()=>setItems([]);
  const count=items.reduce((sum,item)=>sum+Number(item.quantity||0),0),subtotal=items.reduce((sum,item)=>sum+Number(item.product?.price||0)*Number(item.quantity||0),0);
  const value=useMemo(()=>({items,count,subtotal,drawerOpen,setDrawerOpen,addItem,updateQuantity,removeItem,clearCart,itemKey}),[items,count,subtotal,drawerOpen,addItem]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export const useCart=()=>useContext(CartContext);
