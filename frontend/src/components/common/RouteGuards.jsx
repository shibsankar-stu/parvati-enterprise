import { Navigate,useLocation } from 'react-router-dom';import { useAuth } from '../../context/AuthContext';
const Loader=()=> <div className="grid min-h-screen place-items-center bg-paper"><div className="size-12 animate-spin rounded-full border-4 border-stone-200 border-t-saffron-500"/></div>;
export function ProtectedRoute({children}){const {user,loading}=useAuth();const loc=useLocation();if(loading)return <Loader/>;return user?children:<Navigate to="/login" state={{from:loc.pathname,message:'Please log in to continue.'}} replace/>}
export function AdminRoute({children}){const {user,loading,isAdmin}=useAuth();if(loading)return <Loader/>;return user&&isAdmin?children:<Navigate to="/admin/login" replace/>}
