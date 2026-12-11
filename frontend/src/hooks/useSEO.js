import { useEffect } from 'react';
export default function useSEO(title,description){useEffect(()=>{document.title=`${title} | Parvati Enterprise`;let tag=document.querySelector('meta[name="description"]');if(tag&&description)tag.setAttribute('content',description);},[title,description]);}
