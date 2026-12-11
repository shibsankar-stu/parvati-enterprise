import { createContext,useContext,useEffect,useMemo,useState } from 'react';
import api from '../services/api';

const ProductContext=createContext(null);
export function ProductProvider({children}){
  const [categories,setCategories]=useState([]);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    api.get('/categories')
      .then(response=>setCategories(Array.isArray(response.data?.categories)?response.data.categories:[]))
      .catch(()=>setCategories([]))
      .finally(()=>setLoading(false));
  },[]);
  const value=useMemo(()=>({categories,loading}),[categories,loading]);
  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
}
export const useProducts=()=>useContext(ProductContext);
