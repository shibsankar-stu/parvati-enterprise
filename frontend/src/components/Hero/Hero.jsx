import { motion,useReducedMotion } from 'framer-motion';
import { ArrowRight,ChefHat,ShieldCheck,Sparkles,Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Hero(){
  const reduce=useReducedMotion();
  return <section className="relative isolate overflow-hidden border-b border-saffron-100 bg-cream">
    <div className="absolute inset-0 bg-luxury-radial"/>
    <div className="ambient-orb absolute -left-28 top-16 size-80 rounded-full bg-saffron-300/20 blur-3xl"/>
    <div className="ambient-orb-reverse absolute -right-36 -top-24 size-[30rem] rounded-full bg-burgundy-400/15 blur-3xl"/>
    <div className="absolute inset-0 opacity-[.06]" style={{backgroundImage:'linear-gradient(rgba(110,39,29,.25) 1px,transparent 1px),linear-gradient(90deg,rgba(110,39,29,.25) 1px,transparent 1px)',backgroundSize:'56px 56px'}}/>
    <div className="container-shell relative grid min-h-[680px] items-center gap-12 py-14 lg:grid-cols-[.92fr_1.08fr] lg:py-20">
      <motion.div initial={reduce?false:{opacity:0,y:28}} animate={{opacity:1,y:0}} transition={{duration:.75,ease:[.2,.75,.25,1]}} className="relative z-10">
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-saffron-400/40 bg-white/75 px-4 py-2 text-xs font-bold text-burgundy-600 shadow-card backdrop-blur-xl"><Sparkles size={14} className="text-saffron-500"/> Rasoiya & Kiran Ganga collection</div>
        <h1 className="font-display text-[clamp(3rem,6.2vw,6rem)] leading-[.94] tracking-[-.045em]">Crafted for the<br/><span className="shimmer-text italic">heart of your</span><br/>home.</h1>
        <p className="mt-7 max-w-xl text-base leading-7 text-stone-600 sm:text-lg">Discover dependable pressure cookers, cookware, LPG stoves and home essentials—brought to you with personal support from Parvati Enterprise.</p>
        <div className="mt-9 flex flex-wrap gap-3"><Link to="/shop" className="btn-primary px-8">Explore collection <ArrowRight size={18}/></Link><a href="https://wa.me/919853747839" target="_blank" rel="noopener noreferrer" className="btn-outline px-8">Talk to an expert</a></div>
        <div className="mt-11 grid max-w-xl grid-cols-2 gap-3 border-t border-saffron-300/40 pt-6 sm:grid-cols-3">
          <div className="flex items-center gap-2 text-xs font-semibold"><ShieldCheck className="text-saffron-600" size={19}/>Quality focused</div>
          <div className="flex items-center gap-2 text-xs font-semibold"><Truck className="text-saffron-600" size={19}/>India delivery</div>
          <div className="flex items-center gap-2 text-xs font-semibold"><ChefHat className="text-saffron-600" size={19}/>Made for kitchens</div>
        </div>
      </motion.div>
      <motion.div initial={reduce?false:{opacity:0,scale:.94,x:38}} animate={{opacity:1,scale:1,x:0}} transition={{duration:.9,delay:.12,ease:[.2,.75,.25,1]}} className="relative mx-auto w-full max-w-2xl">
        <div className="absolute -inset-3 rotate-2 rounded-5xl border border-saffron-400/35"/>
        <div className="absolute -inset-3 -rotate-2 rounded-5xl border border-burgundy-400/15"/>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2.35rem] border border-white/70 bg-stone-200 shadow-lift lg:aspect-[1.07/1]">
          <img src="/images/hero-kitchen.jpg" alt="Rasoiya kitchen and home products from Parvati Enterprise" className="h-full w-full object-cover" fetchPriority="high"/>
          <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-white/5"/>
          <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 text-white sm:inset-x-7 sm:bottom-7"><div><p className="text-[10px] font-bold uppercase tracking-[.24em] text-saffron-300">Curated catalogue</p><p className="mt-1 font-display text-2xl sm:text-3xl">Everyday reliability</p></div><span className="grid size-12 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 backdrop-blur"><ArrowRight/></span></div>
        </div>
        <motion.div animate={reduce?{}:{y:[0,-9,0]}} transition={{duration:4.8,repeat:Infinity,ease:'easeInOut'}} className="glass-panel absolute -bottom-7 left-2 rounded-2xl p-4 sm:-left-7 sm:p-5"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-saffron-600">Indian-made range</p><p className="mt-1 font-display text-lg">Cooking made effortless</p></motion.div>
        <div className="absolute -right-2 top-5 rounded-2xl border border-saffron-300/25 bg-ink/90 px-5 py-4 text-white shadow-lift backdrop-blur-xl sm:-right-5"><Sparkles size={16} className="mb-2 text-saffron-400"/><p className="text-[10px] uppercase tracking-[.18em] text-stone-400">Personal support</p><p className="mt-1 font-semibold text-saffron-300">Before & after order</p></div>
      </motion.div>
    </div>
  </section>;
}
