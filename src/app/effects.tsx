import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { animate, AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Sky } from './sky';

export function Decode({word}:{word:string}) {
  const [display,setDisplay] = useState(word);
  const reduce = useReducedMotion();
  useEffect(()=>{
    if(reduce){setDisplay(word);return}
    let step = 0;
    const timer = setInterval(()=>{
      step++;
      setDisplay([...word].map((letter,index)=>index<step/2 ? letter : String.fromCharCode(65+Math.floor(Math.random()*26))).join(''));
      if(step>=word.length*2)clearInterval(timer);
    },38);
    return ()=>clearInterval(timer);
  },[word,reduce]);
  return <span>{display}</span>;
}

const scenes = [
  ['Powered by pixelRise','Your','future.'],['Your next post','2.1M','views'],['Your community','417K','followers'],
  ['Your first campaign','5.2×','return on ad spend'],['Your first event','600','guests · sold out'],
  ['Your revenue','$100K+','in six months'],['Your brand','5.0 ★','on Google'],['Ready to grow?',"Let’s build",'something.'],
];

export function Future() {
  const player = useRef<HTMLDialogElement>(null);
  const [scene,setScene] = useState(-1);
  const [paused,setPaused] = useState(false);
  const [portrait,setPortrait] = useState('');
  const reduce = useReducedMotion();
  useEffect(()=>()=>{if(portrait)URL.revokeObjectURL(portrait)},[portrait]);
  useEffect(()=>{
    if(scene<0 || paused || scene===scenes.length-1)return;
    const timer = setTimeout(()=>setScene(scene+1),3100);
    return ()=>clearTimeout(timer);
  },[scene,paused]);
  function play(photo=''){
    setPortrait(photo);setPaused(Boolean(reduce));setScene(0);player.current?.showModal();
  }
  return <>
    <div className="oracle">
      <button className="crystal" aria-label="Reveal your future" onClick={()=>play()}>
        <span className="vortex"/><span className="eye"><i/></span><strong>Reveal</strong>
      </button>
      <div className="platform"/>
      {Array.from({length:24},(_,index)=><i key={index} style={{left:`${index*37%100}%`,animationDelay:`${-index*.46}s`}}/>)}
    </div>
    <button className="action" onClick={()=>play()}>See your future →</button>
    <label className="photo">Or see yourself in the future →<input type="file" className="sr-only" accept="image/jpeg,image/webp,image/png" onChange={event=>{
      const file=event.target.files?.[0];if(file){play(URL.createObjectURL(file));event.target.value=''}
    }}/></label>
    <dialog className="film" aria-label="Your future" ref={player} data-lenis-prevent onClose={()=>{setScene(-1);setPortrait('')}} onKeyDown={event=>{
      if(event.key==='ArrowRight')setScene(Math.min(7,scene+1));
      if(event.key==='ArrowLeft')setScene(Math.max(0,scene-1));
    }}>
      <Sky/>
      <div className="film-bar"><b>pixelRise</b><span>0{scene+1} / 08</span><button aria-label="Close film" onClick={()=>player.current?.close()}>×</button></div>
      <div className="chapters">{scenes.map(([name],index)=><button key={name} aria-label={name} aria-current={scene===index} onClick={()=>setScene(index)}><i style={{width:index<=scene?'100%':'0%'}}/></button>)}</div>
      <AnimatePresence mode="wait">{scene>=0&&<motion.div key={scene} className="frame" initial={{opacity:0,scale:.75}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:1.18}} transition={{duration:.34}}>
        {portrait&&<img src={portrait} alt="Your portrait"/>}
        <small>{scenes[scene][0]}</small><h2><Decode word={scenes[scene][1]}/></h2><p>{scenes[scene][2]}</p>
        {scene===7&&<a className="action mt-8" href="#contact" onClick={()=>player.current?.close()}>Start your project →</a>}
      </motion.div>}</AnimatePresence>
      <div className="controls"><button aria-label="Previous scene" disabled={scene<=0} onClick={()=>setScene(scene-1)}>←</button>
        <button aria-label={scene===7?'Replay':paused?'Play':'Pause'} onClick={()=>{if(scene===7){setScene(0);setPaused(false)}else setPaused(!paused)}}>{scene===7?'↻':paused?'▶':'Ⅱ'}</button>
        <button aria-label="Next scene" disabled={scene===7} onClick={()=>setScene(scene+1)}>→</button></div>
    </dialog>
  </>;
}

export function Rover(){
  return <div className="runway paper"><a href="#contact" className="rover"><strong>Woof! Work with us ↗</strong>
    <svg viewBox="0 0 150 96" fill="#d9a85b">
      <path className="wag" d="M45 57Q14 49 15 24Q18 16 22 24Q25 43 49 45Z"/>
      {[44,55,88,99].map((position,index)=><rect key={position} className="leg" x={position} y="54" width="11" height="34" rx="5" fill={index%2?'#d9a359':'#a87339'}/>)}
      <ellipse cx="69" cy="49" rx="40" ry="20"/><ellipse cx="73" cy="59" rx="24" ry="10" fill="#efd2a1"/>
      <path d="M110 27V8" stroke="#444" strokeWidth="2"/><circle className="signal" cx="110" cy="7" r="4" fill="#bfff00"/>
      <circle cx="111" cy="37" r="29" fill="#9ed0f94d" stroke="#8997a8"/><circle cx="111" cy="38" r="19"/>
      <ellipse cx="98" cy="35" rx="8" ry="14" fill="#a57131"/><circle cx="119" cy="35" r="3" fill="#222"/>
      <ellipse cx="127" cy="45" rx="13" ry="9" fill="#fff0d6"/><circle cx="136" cy="42" r="4" fill="#18181a"/><path d="M129 50v7" stroke="#fd7e95" strokeWidth="6" strokeLinecap="round"/>
    </svg></a></div>;
}

export function Counters(){
  const ref=useRef<HTMLDivElement>(null);
  const visible=useInView(ref,{once:true,amount:.25});
  const reduce=useReducedMotion();
  const [progress,setProgress]=useState(0);
  useEffect(()=>{
    if(!visible)return;
    const controls=animate(0,1,{duration:reduce?0:1.8,ease:'easeOut',onUpdate:setProgress});
    return ()=>controls.stop();
  },[visible,reduce]);
  return <div ref={ref} className="metrics">{[417,100,300,50].map((value,index)=><div key={value}><b>{index===1?'$':''}{Math.round(value*progress)}{['K','K+','%','+'][index]}</b>{['Followers Gained','Revenue Generated','ROI on Paid Ads','5-Star Reviews'][index]}<p>{['@dr.remina','Social media + PR','Average client result','Google & Clutch'][index]}</p></div>)}</div>;
}

export function Capsule({names,select}:{names:string[];select:(index:number)=>void}) {
  const [active,setActive]=useState(0);
  const [expanded,setExpanded]=useState(false);
  const reduce=useReducedMotion();
  useEffect(()=>{
    if(expanded||reduce)return;
    const timer=setInterval(()=>setActive(current=>(current+1)%names.length),2300);
    return ()=>clearInterval(timer);
  },[expanded,reduce,names.length]);
  return <div className="capsule" data-open={expanded} onPointerEnter={event=>{if(event.pointerType==='mouse')setExpanded(true)}} onPointerLeave={event=>{if(event.pointerType==='mouse')setExpanded(false)}} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setExpanded(false)}} onKeyDown={event=>{if(event.key==='Escape')setExpanded(false)}}>
    <small>● Systems nominal <span>POD · PR-01</span></small>
    <button className="hatch" aria-expanded={expanded} aria-label="Explore service portfolios" onClick={()=>setExpanded(!expanded)}>
      <span className="shell">●　POD · 01</span>
      <span className="porthole"><i key={active} style={{backgroundColor:['#b14824','#f83d95','#dd8a1d','#038aba','#92be18'][active]}}/><Decode word={names[active]}/></span>
    </button>
    <div className="choices"><small>/// Portfolio · 5 items <span>Ready</span></small>{names.map((name,index)=><button key={name} tabIndex={expanded?0:-1} style={{'--order':index,'--accent':['#8b44ff','#ff2893','#ff7c00','#00c9fb','#c3ff00'][index]} as CSSProperties} onClick={()=>select(index)}><i>{['⌘','◉','◎','◬','♢'][index]}</i><span>{name}<small>PR-00{index+1}</small></span>→</button>)}</div>
    <small>Hover to open · Click to explore　↓</small>
  </div>;
}

const milestones=[['AI-first','AI powers every service','From finding the right audience to testing creative, AI supports each campaign.'],['24 / 7','Agents that work while you sleep','Automated monitoring keeps campaigns running around the clock.'],['5×','Faster than traditional agencies','Automation shortens the time between concept and launch.'],['320%','Average client ROI','We measure sales and revenue alongside reach.'],['100%','Certified experts only','Experienced specialists lead each channel.']];

export function Launch(){
  const ref=useRef<HTMLDivElement>(null);
  const {scrollYProgress}=useScroll({target:ref,offset:['start 75%','end 65%']});
  const position=useTransform(scrollYProgress,[0,1],['0%','100%']);
  const reduce=useReducedMotion();
  return <div className="launch" ref={ref}><motion.div className="track" style={{scaleY:reduce?1:scrollYProgress}}/>
    <motion.div className="rocket" aria-hidden="true" style={{top:position}}><i/></motion.div>
    {milestones.map(([stat,title,body],index)=><motion.article key={stat} initial={{opacity:.13,x:index%2?50:-50}} whileInView={{opacity:1,x:0}} viewport={{amount:.3,margin:'0px 0px -15% 0px'}} transition={{duration:.55}}><small>{['☼','◷','ϟ','↗','✧'][index]}　{stat}</small><h3>{title}</h3><p>{body}</p></motion.article>)}
  </div>;
}

export function ContactPrompt(){
  const [show,setShow]=useState(false);
  useEffect(()=>{
    if(sessionStorage.getItem('contact-dismissed'))return;
    const timer=setTimeout(()=>setShow(true),18000);
    return ()=>clearTimeout(timer);
  },[]);
  if(!show)return null;
  return <aside className="contact-prompt" aria-label="Quick contact">
    <button aria-label="Dismiss quick contact" onClick={()=>{setShow(false);sessionStorage.setItem('contact-dismissed','true')}}>×</button>
    <small>pixelRise</small><strong>You seem pretty interested in what we do...</strong>
    <p>Ready to plan your project?</p>
    <a href="#contact" onClick={()=>setShow(false)} className="action">Get started →</a>
  </aside>;
}

export function ContactArt(){
  return <><svg className="mascot" viewBox="0 0 280 360" aria-hidden="true" fill="url(#fur)">
    <defs>
      <radialGradient id="fur" cx="35%" cy="25%" r="80%"><stop stopColor="#f7e9c3"/><stop offset="1" stopColor="#c7a85d"/></radialGradient>
      <radialGradient id="glass" cx="30%" cy="20%" r="75%"><stop stopColor="#fff" stopOpacity=".34"/><stop offset=".45" stopColor="#91a9bb" stopOpacity=".12"/><stop offset="1" stopColor="#cddfeb" stopOpacity=".04"/></radialGradient>
    </defs>
    <path d="M140 20V67" stroke="#aab2b7" strokeWidth="3"/><circle className="signal" cx="140" cy="18" r="6" fill="#bfff00"/>
    <path d="M112 219Q88 319 139 321Q182 321 166 217Z"/>
    <path className="arm" d="M158 251Q213 260 225 312Q232 335 211 323Q201 299 154 278Z"/>
    <ellipse cx="140" cy="261" rx="40" ry="35"/><ellipse cx="140" cy="261" rx="25" ry="26" fill="#f6ecc7"/>
    {[1,-1].map(side=><g key={side} transform={`translate(140 0) scale(${side} 1)`}>
      <ellipse cx="77" cy="89" rx="20" ry="45" transform="rotate(18 77 89)"/><ellipse cx="77" cy="89" rx="11" ry="34" fill="#e69d93" transform="rotate(18 77 89)"/>
      <rect x="95" y="143" width="18" height="20" rx="7" fill="#afdf32"/>
    </g>)}
    <circle cx="140" cy="147" r="107" fill="url(#glass)" stroke="#a0aec580" strokeWidth="3"/>
    <ellipse cx="140" cy="166" rx="79" ry="76"/><ellipse cx="140" cy="208" rx="37" ry="28" fill="#f9ebc5"/>
    <path d="M128 199Q140 192 152 199L140 209Z" fill="#796134"/><path d="M140 206v8m-12 0q6 8 12 0q6 8 12 0" stroke="#977b4d" strokeWidth="3" fill="none"/>
    {[99,181].map(center=><g key={center}><rect x={center-32} y="137" width="64" height="47" rx="14" fill="#2f333140" stroke="#16171a" strokeWidth="7"/><ellipse cx={center} cy="160" rx="12" ry="16" fill="#201b18"/><circle cx={center-4} cy="154" r="5" fill="white"/><path d={`M${center-24} 157l13-13m-8 19 18-18`} stroke="#fff" strokeWidth="3" opacity=".48"/></g>)}
    <path d="M132 151Q140 146 148 151" fill="none" stroke="#141519" strokeWidth="7"/><ellipse className="glint" cx="79" cy="88" rx="32" ry="12" fill="#fffb" transform="rotate(-43 79 88)"/>
  </svg><svg className="seal" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="circlePath" d="M50 50m-39 0a39 39 0 1 1 78 0a39 39 0 1 1-78 0"/></defs><text fill="currentColor" fontSize="10" letterSpacing="2.2"><textPath href="#circlePath">PIXELRISE ★ AI MARKETING STUDIO ★</textPath></text><text x="30" y="64" fill="currentColor" fontSize="44">↗</text></svg></>;
}
