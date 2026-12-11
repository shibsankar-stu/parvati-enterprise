export const money=value=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value||0);
export const date=value=>new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(value));
export const statusClass=status=>({Pending:'bg-amber-100 text-amber-800',Confirmed:'bg-blue-100 text-blue-800',Processing:'bg-violet-100 text-violet-800',Shipped:'bg-sky-100 text-sky-800',Delivered:'bg-emerald-100 text-emerald-800',Cancelled:'bg-red-100 text-red-700'}[status]||'bg-stone-100 text-stone-700');
