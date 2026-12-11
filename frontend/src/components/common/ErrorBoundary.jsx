import React from 'react';

export default class ErrorBoundary extends React.Component{
  constructor(props){super(props);this.state={error:false,message:''}}
  static getDerivedStateFromError(error){return{error:true,message:error?.message||'Unknown client error'}}
  componentDidCatch(error,info){
    console.error(error);
    fetch('/api/client-error',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:error?.message,stack:error?.stack,componentStack:info?.componentStack,userAgent:navigator.userAgent,url:location.href})}).catch(()=>{});
  }
  reset=()=>{
    try{
      localStorage.removeItem('pe_cart');
      localStorage.removeItem('pe_wishlist');
      localStorage.removeItem('pe_recent');
      sessionStorage.clear();
    }catch{}
    window.location.assign('/?reset=1');
  };
  render(){
    if(this.state.error)return <div className="grid min-h-screen place-items-center bg-cream p-6 text-center"><div><p className="eyebrow">Something went wrong</p><h1 className="mt-3 font-display text-4xl">We hit an unexpected problem.</h1><p className="mt-3 text-stone-500">We can reset this preview’s local data without affecting your account or server orders.</p><p className="mx-auto mt-3 max-w-xl break-words rounded-xl bg-white/70 px-3 py-2 text-xs text-stone-400">Diagnostic: {this.state.message}</p><button className="btn-primary mt-6" onClick={this.reset}>Reset preview and reload</button></div></div>;
    return this.props.children;
  }
}
