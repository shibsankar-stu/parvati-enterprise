import { createContext,useContext,useEffect,useMemo,useState } from 'react';
import api,{setPreviewToken} from '../services/api';

const AuthContext=createContext(null);
export function AuthProvider({children}){
  const [user,setUser]=useState(null);
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    api.get('/auth/me')
      .then(response=>setUser(response.data?.user&&typeof response.data.user==='object'?response.data.user:null))
      .catch(error=>{setUser(null);if(error.status===401)setPreviewToken(null)})
      .finally(()=>setLoading(false));
  },[]);

  const login=async(values,admin=false)=>{
    const {data}=await api.post(admin?'/auth/admin/login':'/auth/login',values);
    if(data.previewToken)setPreviewToken(data.previewToken);
    setUser(data.user);
    return data.user;
  };
  const register=async values=>{
    const {data}=await api.post('/auth/register',values);
    if(data.previewToken)setPreviewToken(data.previewToken);
    setUser(data.user);
    return data.user;
  };
  const logout=async()=>{
    await api.post('/auth/logout').catch(()=>{});
    setPreviewToken(null);
    setUser(null);
  };
  const updateUser=updated=>setUser(updated);
  const value=useMemo(()=>({user,loading,login,register,logout,updateUser,isAdmin:user?.role==='admin'}),[user,loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
