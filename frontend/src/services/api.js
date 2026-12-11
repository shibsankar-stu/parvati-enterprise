import axios from 'axios';

let previewToken=null;
try{previewToken=sessionStorage.getItem('pe_preview_token')}catch{}

export function setPreviewToken(token){
  previewToken=token||null;
  try{
    if(previewToken)sessionStorage.setItem('pe_preview_token',previewToken);
    else sessionStorage.removeItem('pe_preview_token');
  }catch{}
}

const api=axios.create({
  baseURL:import.meta.env.VITE_API_URL || '/api',
  withCredentials:true,
  timeout:15000,
  headers:{'Content-Type':'application/json'}
});

api.interceptors.request.use(config=>{
  if(!previewToken)return config;
  config.headers.Authorization=`Bearer ${previewToken}`;
  config.headers['X-Preview-Token']=previewToken;

  // Arena's preview proxy may strip cookies or Authorization headers. The
  // signed token is therefore also carried inside protected demo requests.
  // Production never receives a previewToken, so this fallback is inactive.
  const protectedRequest=/^\/?(users|orders|admin)(\/|$)/.test(config.url||'') || /\/auth\/(me|change-password)/.test(config.url||'');
  if(protectedRequest){
    const method=(config.method||'get').toLowerCase();
    const isFormData=typeof FormData!=='undefined'&&config.data instanceof FormData;
    if(!['get','head'].includes(method)&&!isFormData&&(!config.data||typeof config.data==='object')){
      config.data={...(config.data||{}),_previewToken:previewToken};
    }else{
      config.params={...(config.params||{}),_previewToken:previewToken};
    }
  }
  return config;
});

api.interceptors.response.use(
  response=>response,
  response=>Promise.reject({
    message:response.response?.data?.message || (response.code==='ECONNABORTED'?'Request timed out. Please try again.':'Please check your internet connection.'),
    status:response.response?.status,
    errors:response.response?.data?.errors,
    data:response.response?.data
  })
);
export default api;
