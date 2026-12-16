import {useEffect, useRef, type CSSProperties} from 'react';
import {motion, useMotionValue, useSpring, useReducedMotion} from 'framer-motion';

export function Pointer(){
  const pointer=useRef<HTMLDivElement>(null);
  const reduce=useReducedMotion();
  const horizontal=useMotionValue(-80);
  const vertical=useMotionValue(-80);
  const spring={stiffness:300,damping:25,mass:.5};
  const left=useSpring(horizontal,spring);
  const top=useSpring(vertical,spring);
  useEffect(()=>{
    if(reduce || !matchMedia('(hover:hover) and (pointer:fine)').matches)return;
    function move(event:PointerEvent){
      if(!pointer.current)return;
      pointer.current.hidden=false;
      pointer.current.dataset.hover=String(Boolean((event.target as Element).closest('a, button, label')));
      horizontal.set(event.clientX);vertical.set(event.clientY);
    }
    function hide(){if(pointer.current)pointer.current.hidden=true}
    document.addEventListener('pointermove',move);
    document.addEventListener('pointerleave',hide);
    return ()=>{document.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',hide)};
  },[reduce,horizontal,vertical]);
  return <div className="pointer" ref={pointer} hidden aria-hidden="true"><motion.i style={{x:horizontal,y:vertical}}/><motion.b style={{x:left,y:top}}/></div>;
}

export function Sky() {
  let seed = 302;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  return <div className="sky" aria-hidden="true">
    {['#bfff00','#00d4e8','#ec4899','#a78bfa'].map((tone,index)=><div className="nebula" key={tone} style={{background:`radial-gradient(circle,${tone}0c,transparent 65%)`,animationDuration:`${[38,44,52,46][index]}s`}}/>)}
    {Array.from({length: 205}, (_, index) => <i key={index} style={{
      left: `${random()*100}%`, top: `${random()*100}%`, width: 0.5 + random()*1.8,
      animationDuration: `${2+random()*5}s`, animationDelay: `${-random()*7}s`,
    }} />)}
    {[9,37,68].map((top,index) => <b key={top} style={{top:`${top}%`,left:`${20+index*32}%`,animationDelay:`${-index*3}s`}} />)}
  </div>;
}

export function Orb({index, color}: {index:number; color:string}) {
  const id = `world-${index}`;
  return <div className="orb" style={{'--tone':color} as CSSProperties} aria-hidden="true">
    {index!==0&&index!==4&&<svg viewBox="0 0 200 200">
      <defs>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence baseFrequency={`${0.018+index*.002}`} numOctaves="5" seed={index+4} type="fractalNoise" />
          <feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" />
          <feComponentTransfer><feFuncR type="linear" slope="4" intercept="-1.5"/><feFuncG type="linear" slope="4" intercept="-1.5"/><feFuncB type="linear" slope="4" intercept="-1.5"/></feComponentTransfer>
        </filter>
      </defs>
      <rect width="200" height="200" filter={`url(#${id})`} />
    </svg>}
    <span>0{index+1}</span>
  </div>;
}
