'use client';

import Image from 'next/image';
import { motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { Capsule, ContactArt, ContactPrompt, Counters, Decode, Future, Launch, Rover } from './effects';
import Lenis from 'lenis';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Orb, Pointer, Sky } from './sky';

const words = ['GROWTH','RESULTS','IMPACT','CONTENT','BRANDS'];
const projects = [
  ['@dr.remina','Social Media · UGC','+417K followers','#ec4899','A physician-led content series turned everyday health questions into short, shareable videos.'],
  ['Pongbot','Meta Ads · Branding','5.2× ROAS','#bfff00','Product demonstrations paired with targeted campaigns showed tennis players how to train on their own.'],
  ['Savants AI','AI SEO · Web Dev','320% organic growth','#aa8aff','Search-led landing pages gave prospective customers a direct path from technical questions to product demos.'],
  ['Gateway Counseling','Non-Profit · Google Grants','$120K granted','#0ea5e9','A nonprofit search campaign connected families looking for local support with counseling services.'],
  ['Slavista','Branding · Identity','0 → 1','#f97316','A new visual identity brought packaging, typography and digital touchpoints together.'],
  ['Brothers Desserts','Social Media · UGC','5M+ views','#f472b6','Creator videos put the product in real kitchens, from quick recipes to first-bite reactions.'],
];
const services = [
  ['Web Design','Custom websites built for performance, UX, and conversions.','We map the customer journey, design responsive pages and build a site around your conversion goals.'],
  ['Social Media','Short-form content, creator partnerships and community management.','From audience research and scripts to editing and publishing, we manage your content calendar.'],
  ['Meta & Google Ads','Search and social campaigns built around return on ad spend.','We test creative, landing pages and audiences across Google and Meta, then optimize for qualified leads.'],
  ['AI SEO','Organic discovery and editorial visibility.','We combine technical SEO, local search, editorial strategy and media outreach.'],
  ['AI Assistants & Automations','Custom assistants for lead qualification and customer support.','Connect frequently asked questions, lead intake and appointment scheduling with a handoff to your team.'],
  ['Non-Profit Management','Donor acquisition, search grants and local outreach.','We help nonprofits connect with supporters through grant-funded search campaigns and community outreach.'],
  ['Branding','Strategy, naming, identity and brand guidelines.','We develop your positioning and create a visual system your team can use across print, packaging and digital.'],
  ['Events','Launches and in-person experiences.','We plan the guest journey from the invitation to post-event follow-up.'],
  ['Content Production','Creative direction, video and photography.','We develop a shoot plan and deliver edits tailored to each social channel.'],
];
const serviceTones=['#7c3aed','#ff278d','#ff7212','#00afff','#00b984','#ee433f','#a466ef','#1877dd','#ef4870'];
const featured=[0,2,1,4,3,5];
const portfolioServices=[0,1,2,4,6];
const results=[['Social media','417K','Followers','@dr.remina'],['PR + Strategy','$100K+','Revenue','In 6 months'],['Paid Ads','300%','ROI','Avg client result'],['TikTok','2.1M','TikTok Views','Single campaign'],['Reputation','5.0','Rating on Google','']];
const clients = ['Technology','Art','Healthcare','Fashion','Interiors','Travel','Hospitality','Beauty','Retail'];
const steps = [
  ['Discover','Identify your audience and define a measurable goal.'],
  ['Design','Shape the message, visuals and customer journey.'],
  ['Launch','Publish the campaign and check tracking across channels.'],
  ['Refine','Compare results and test the next improvement.'],
];
const contactUrl = process.env.NEXT_PUBLIC_CONTACT_URL;

function Brand({priority=false}:{priority?:boolean}) {
  return <span className="pixel-brand"><Image src="/pixelrise.png" width={32} height={39} alt="" priority={priority}/><span>pixel<span>Rise</span></span></span>;
}

function Title({children}:{children:React.ReactNode}) {
  return <motion.h2 initial={{y:45,opacity:0}} whileInView={{y:0,opacity:1}} viewport={{once:true}} transition={{duration:.68}}>{children}</motion.h2>;
}

function Letters({text}:{text:string}) {
  return <span className="line">{Array.from(text).map((letter,index) => <motion.span key={index} initial={{y:'110%'}} animate={{y:0}} transition={{duration:.7,delay:index*.04,ease:[.16,1,.3,1]}}>{letter===' '?'\u00a0':letter}</motion.span>)}</span>;
}

export default function Home() {
  const [word,setWord] = useState(0);
  const [menu,setMenu] = useState(false);
  const [dropdown,setDropdown] = useState('');
  const [detail,setDetail] = useState<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();
  const [more,setMore] = useState(false);
  const [spotlight,setSpotlight] = useState(0);
  const [hovered,setHovered] = useState<number|null>(null);
  const [scrolled,setScrolled] = useState(false);
  useEffect(()=>{
    const update=()=>setScrolled(window.scrollY>32);
    update();window.addEventListener('scroll',update,{passive:true});
    return ()=>window.removeEventListener('scroll',update);
  },[]);
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef({start:0,scroll:0,moved:false});

  useEffect(()=>{
    if(reduce) return;
    const scroll = new Lenis({autoRaf:true,anchors:true});
    const cycle = setInterval(()=>setWord(current=>(current+1)%words.length),2600);
    const focus = setInterval(()=>setSpotlight(current=>({0:1,1:3,3:4,4:5,5:0}[current]??0)),2100);
    return ()=>{scroll.destroy();clearInterval(cycle);clearInterval(focus)};
  },[reduce]);

  function closeMenu(){setMenu(false);setDropdown('')}
  function open(info:string[]){closeMenu();setDetail(info);dialog.current?.showModal()}
  function project(index:number){const [name,category,result,,description]=projects[index];open([name,category,description,result])}
  function service(index:number){const [name,summary,description]=services[index];open([name,summary,description])}
  const start = <a className="action" href="#contact" onClick={closeMenu}>Start Your Project <span>→</span></a>;

  return <MotionConfig reducedMotion="user">
    <Pointer/>
    <ContactPrompt/>
    <a className="project-tab" href="#contact"><b>↗</b><span>Start a project</span></a>
    <header className={scrolled||menu?'solid':''} onKeyDown={event=>{if(event.key==='Escape')closeMenu()}}>
      <nav className="flex items-center justify-between">
        <a href="#home" onClick={closeMenu}><Brand priority/></a>
        <div className={`links ${menu?'visible-menu':''}`} onMouseLeave={()=>setDropdown('')}>
          {['Services','Case Studies'].map((label,index)=><div key={label} className="relative">
            <button aria-expanded={dropdown===label} onClick={()=>setDropdown(dropdown===label?'':label)}>{label} ﹀</button>
            {dropdown===label && <div className="dropdown">
              <a href={index?'#work':'#services'} onClick={closeMenu}>All {label} ↗</a>
              {(index?projects:services).map(([name],item)=><button key={name} onClick={()=>index?project(item):service(item)}>{name}</button>)}
            </div>}
          </div>)}
          <a href="#press" onClick={closeMenu}>Process</a><a href="#team" onClick={closeMenu}>Team</a>
          <button onClick={()=>service(4)}>AI Employees</button><a href="#contact" onClick={closeMenu}>Contact</a>
        </div>
        {start}<button className="burger" aria-label="Menu" aria-expanded={menu} onClick={()=>{setMenu(!menu);setDropdown('')}}>{menu?'×':'☰'}</button>
      </nav>
    </header>
    <main onClick={closeMenu}>
      <section id="home" className="hero" onPointerMove={event=>{
        if(reduce || event.pointerType!=='mouse')return;
        event.currentTarget.style.setProperty('--dx',`${(event.clientX/innerWidth-.5)*26}px`);
        event.currentTarget.style.setProperty('--dy',`${(event.clientY/innerHeight-.5)*26}px`);
      }}>
        <Sky/>
        <div className="copy">
          <div className="eyebrow">Your next client is searching right now</div>
          <h1 aria-label="We bring growth to brands."><span aria-hidden="true">
            <em><Letters text="WE BRING"/></em>
            <span className="line cycle"><Decode word={words[word]}/><i style={{background:projects[hovered??spotlight][3]}}/></span>
            <Letters text="TO BRANDS."/>
          </span></h1>
          <p>We don&apos;t just do marketing — we redefine it.<br/>AI strategies. Licensed experts. Real results.</p>
          <div className="flex items-center gap-6">{start}<a className="secondary" href="#work">See Work</a></div>
        </div>
        <div className="system">{projects.map(([name,category,result,color],index)=>index!==2&&
          <button key={name} style={{'--tone':color,'--delay':`${-index*1.37}s`} as CSSProperties} className={`planet planet${index}`} data-number={`0${index+1}`} data-lit={(hovered??spotlight)===index} onPointerEnter={()=>setHovered(index)} onPointerLeave={()=>setHovered(null)} onClick={()=>project(index)} aria-label={`View ${name} case study`}>
            <i className="satellite"/><Orb index={index} color={color}/><i className="flare"/><strong>{name.replace('@','')}</strong>
            <span className="tip">{category}<span>{name}</span><b>{result}</b>View project →</span>
          </button>)}</div>
      </section>
      <section className="future block-section text-center"><Sky/><small>pixelRise × Your Future</small>
        <motion.h2 initial="hidden" whileInView="shown" viewport={{once:true}}>{['YOUR FUTURE','IS IN THERE.'].map((text,row)=><span className="block" key={text}>{[...text].map((letter,index)=><motion.span className="inline-block" key={index} variants={{hidden:{y:-85,rotate:15,opacity:0},shown:{y:0,rotate:0,opacity:1}}} transition={{type:'spring',damping:12,delay:row*.32+index*.045}}>{letter===' '?'\u00a0':letter}</motion.span>)}</span>)}</motion.h2>
        <Future/>
      </section>
      <section id="team" className="paper block-section grid md:grid-cols-2 gap-10 items-center"><div><small>More than an agency</small><Title>We are your<br/><strong>in-house</strong><br/><span>marketing<br/>team.</span></Title></div>
        <div><p>We&apos;re a forward-thinking marketing agency blending creativity with the power of AI. From SEO and paid advertising to viral social media and custom AI assistants.</p><a href="#services" className="action mt-7">Our services</a><a className="secondary" href="#press">How we work</a></div></section>
      <Rover/>
      <div className="paper trusted overflow-hidden text-center"><small>Industries we serve</small><div className="ticker">{[0,1].map(copy=><div key={copy} aria-hidden={copy===1}>{clients.map((client,index)=><span key={client}>{['◈','□','⊕','♢','♧','❖','♤','◐','♕'][index]}　{client}</span>)}</div>)}</div></div>
      <section id="press" className="block-section"><small>The pixelRise process</small><Title>How we <em>work.</em></Title>

        <div className="grid md:grid-cols-2 gap-4">{steps.map(([name,description],index)=><motion.div initial={{opacity:0,y:24}} whileInView={{opacity:1,y:0}} transition={{delay:.08*index}} viewport={{once:true}} className="award" key={name}><i>0{index+1}</i><div><b>{name}</b><div>{description}</div></div></motion.div>)}</div></section>
      <Counters/>
      <section id="services" className="block-section"><small>Services</small><div className="service-title"><Title>What we do.</Title><p>Hover any card to see what we do — click to explore the full service.</p></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{services.slice(0,more?9:6).map(([name,summary],index)=><motion.button style={{'--accent':serviceTones[index]} as CSSProperties} initial={{opacity:0,y:36}} whileInView={{opacity:1,y:0}} transition={{delay:index%3*.1}} viewport={{once:true}} className="flip" key={name} onClick={()=>service(index)}>
          <span className="front"><Image src={`/tile-${[7,8,9,3,10,11,4,5,0][index]}.webp`} width={44} height={44} alt=""/><small>⟳　Flip</small><span>0{index+1}</span><b>{name}</b><i>→</i></span><span className="back"><small>0{index+1}</small><b>{name}</b>{summary}<strong>Explore　→</strong></span>
        </motion.button>)}</div><button className="secondary block mx-auto mt-10" aria-expanded={more} onClick={()=>setMore(!more)}>{more?'Show fewer services −':'Show 3 more services +'}</button></section>
      <section className="block-section portfolio"><div><small>Sample portfolio · 5 services</small><Title>Check out<br/><em>the work.</em></Title><a href="#work">Open the pod to explore 5 service portfolios — or click anywhere<br className="hidden md:block"/> to dive into the full case study library.</a></div>
        <Capsule names={['Web Design','Social Media','Paid Ads','AI & Chatbots','Branding']} select={index=>service(portfolioServices[index])}/>
      </section>
      <section id="work" className="block-section"><small>Illustrative case studies</small><Title>Projects that<br/><em>moved the needle.</em></Title>
        <div className="controls justify-end">{[-1,1].map(direction=><button key={direction} aria-label={direction===1?'Next project':'Previous project'} onClick={()=>strip.current?.scrollBy({left:direction*(strip.current.firstElementChild!.clientWidth+24),behavior:reduce?'instant':'smooth'})}>{direction===1?'→':'←'}</button>)}</div>
        <div className="strip" ref={strip} onPointerDown={event=>{
          drag.current={start:event.clientX,scroll:event.currentTarget.scrollLeft,moved:false};
        }} onPointerMove={event=>{
          if(event.pointerType!=='mouse'||event.buttons!==1)return;
          const distance=drag.current.start-event.clientX;
          if(Math.abs(distance)<6&&!drag.current.moved)return;
          drag.current.moved=true;
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.scrollLeft=drag.current.scroll+distance;
        }} onClickCapture={event=>{if(drag.current.moved&&event.detail)event.stopPropagation()}}>
          {featured.map((index,position)=>{
            const [name,category,result,,description]=projects[index];
            const [stat,...unit]=result.split(' ');
            return <button className="case" key={name} onClick={()=>project(index)} style={{'--tone':['#ff459e','#14b965','#bfff00','#ff782a','#1ca9e5','#db56e3'][position]} as CSSProperties}>
              {index!==2&&<Image src={`/tile-${index}.webp`} alt="" fill sizes="380px" draggable={false}/>}
              <span className="case-caption">0{position+1}<small>{category}</small></span>
              <span className="case-info"><b>{stat}</b><small>{unit.join(' ')}</small><strong>{name}</strong><span>{description}</span></span><span className="case-link">View project　→</span>
            </button>
          })}
        </div>
      </section>
      <section className="paper block-section results"><small>Illustrative results</small><Title>What we<br/><span>measure.</span></Title><div className="fan">{results.map(([label,value,unit,note],index)=><motion.div key={label} initial={{opacity:0,y:70,x:(2-index)*90,rotate:0}} whileInView={{opacity:1,y:Math.abs(index-2)*27,x:0,rotate:(index-2)*5}} whileHover={{y:-30,rotate:0,scale:1.08}} viewport={{once:true}} transition={{type:'spring',damping:19,stiffness:135}}><small>{label}</small><b>{value}</b><strong>{unit}</strong><p>{note}</p></motion.div>)}</div></section>
      <section className="block-section sequence"><Sky/><small>Launch sequence</small><Title>What makes<br/><span>us different?</span></Title><Launch/></section>
      <section className="block-section" id="contact"><Sky/><ContactArt/><small>Ready to grow?</small><Title><span>Let&apos;s build</span><br/>something.</Title>
        {contactUrl ? <a className="action" href={contactUrl}>Start Your Project ↗</a> : <a className="action" href="/pixelrise-brief.txt" download>Download project brief ↓</a>}
        <p className="mt-8">pixelRise · Based in India</p></section>
    </main>
    <footer><Sky/><div><a href="#home"><Brand/></a><p>pixelRise is an AI marketing agency based in India. We combine design and advertising to help brands reach new customers.</p></div><div><b>Services</b><a href="#services">All services</a>{services.slice(0,5).map(([name],index)=><button key={name} onClick={()=>service(index)}>{name}</button>)}</div><div><b>Company</b><a href="#work">Portfolio</a><a href="#team">Team</a><a href="#press">Process</a><a href="#contact">Contact</a></div><div><b>Get started</b><a href="#contact">Start a project →</a><a href="/pixelrise-brief.txt" download>Project brief ↓</a></div></footer>
    <dialog ref={dialog} aria-labelledby="detail-title" data-lenis-prevent onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}>
      <article><button className="absolute top-4 right-6 text-3xl" aria-label="Close" onClick={()=>dialog.current?.close()}>×</button><small>{detail[1]}</small><h2 id="detail-title">{detail[0]}</h2><b>{detail[3]}</b><p className="my-6 text-white/70">{detail[2]}</p><a className="action" href="#contact" onClick={()=>dialog.current?.close()}>Start Your Project →</a></article>
    </dialog>
  </MotionConfig>;
}
