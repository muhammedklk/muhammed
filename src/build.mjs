import fs from 'node:fs';
import {projects} from './work.mjs';
const read=n=>fs.readFileSync('src/'+n+'.html','utf8');
const shell=read('shell'), footer=read('footer'), services=read('services');
const icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>';
const cv='<a class="cv" href="/assets/Muhammed-K-CV.pdf" download>'+icon('download')+'Download CV</a>';
const mark='<img src="/assets/mark.svg" alt="">';
const link=(to,label)=>`<a class="pill" href="${to}">${label}</a>`;
const grid=`<div class="view" role="group" aria-label="Project layout"><button aria-label="Grid view" aria-pressed="true" data-view="grid">${icon('grid')}</button><button aria-label="List view" aria-pressed="false" data-view="list">${icon('list')}</button></div>`;
const slugs=['ronarai','nadvora','finora','gemini-music-award','freshcart','styleora'];
const groups=['Websites','Websites','Products','Websites','E-commerce','E-commerce'];
const headlines=['Finding a dish on a small screen','From a landscape to a shortlist','A monthly picture of personal spending','Finding the right audition category','Building a grocery basket in fewer steps','From campaign imagery to a collection'];
const routes=['Home','Works','About','Services'];
const caseURL=p=>'/works/'+slugs[projects.indexOf(p)]+'/';
const card=(p,i)=>`<a class="project reveal" data-category="${groups[i]}" href="${caseURL(p)}" aria-label="View ${p.name} project"><span class="cover"><img src="/assets/${p.id}.webp" alt="${p.alt}" loading="${i<2?'eager':'lazy'}"><span class="peek">View project</span></span><span class="caption"><span><b>${p.name}</b><span class="category">${p.category}</span></span><span class="more">${icon('plus')}</span></span></a>`;
const nav=page=>`<a class="skip" href="#main">Skip to content</a><header class="wrap">
<a href="/" class="logo" aria-label="Muhammed K, home"><img src="/assets/signature.svg" alt="Muhammed K"></a>
<nav id="nav" aria-label="Primary">${routes.map(r=>`<a href="${r==='Home'?'/':'/'+r.toLowerCase()+'/'}"${page===r?' aria-current="page"':''}>${r}</a>`).join('')}</nav>
<div class="end"><a class="pill talk" href="/contact/">Let’s talk ${icon('chat')}</a><button class="menu" aria-label="Open navigation" aria-expanded="false" aria-controls="nav"><i></i><i></i></button></div>
</header>`;
function create(path,page,title,desc,content){
 const home=page==='Home', contact=page==='Contact';
 const head=shell.replaceAll('%%TITLE%%',title).replace('%%DESC%%',desc).replace('%%PRELOAD%%',home?'<link rel="preload" as="image" href="/assets/meadow.webp">':'').replace('%%PAGE%%',home?'home':'inner '+page.toLowerCase()+'-page');
 const socialIdx=footer.indexOf('<div class="social');
 const end=contact&&socialIdx!==-1?'<footer class="smallfoot"><div class="wrap">'+footer.slice(socialIdx).replace('<a href="/contact/">Start a project</a>',''):footer;
 const html=head+nav(page)+'<main id="main">'+content+'</main>'+end+(home?'<script src="/scene.js" defer></script>':'')+'</body></html>';
 // Relative file URLs work after extraction and on static hosting.
 const prefix='../'.repeat(path.split('/').filter(Boolean).length);
 const portable=html.replace(/(href|src|content)="(\/[^"]*)"/g,(_,key,url)=>{
   const target=url.slice(1)+(url.endsWith('/')?'index.html':'');
   return key+'="'+prefix+target+'"';
 });
 fs.mkdirSync('.'+path,{recursive:true});
 fs.writeFileSync('.'+path+'index.html',portable);
}
const title=(s)=>`<h1 class="display">${s}<span class="dot">.</span></h1>`;
const avatar='<div class="photo reveal"><img src="/assets/portrait.webp" width="1100" height="1100" loading="lazy" alt="Muhammed K"></div>';
create('/','Home','Muhammed K — UI/UX Designer & Front-End Developer','UI/UX design and front-end development by Muhammed K in Kerala, India. Selected websites, dashboards and e-commerce projects.',`
<section class="hero" aria-label="Introduction">
<div class="land"><img src="/assets/meadow.webp" width="1859" height="846" fetchpriority="high" alt=""><canvas aria-hidden="true" width="1859" height="846"></canvas><div class="led"></div><button class="face" aria-label="Change the computer’s expression" title="Say hello"></button></div>
<div class="wrap lead"><div class="status">Available for projects</div>
<h1>UI/UX Designer<br>&amp; <em>Developer<svg preserveAspectRatio="none" viewBox="0 0 420 28" aria-hidden="true"><path d="M4 21Q163 -1 414 12M67 23Q239 6 397 17"/></svg></em><span class="dot">.</span></h1>
<p>I’m <strong>Muhammed K</strong>. I design websites and digital products in Figma and bring them to life in code.</p>
<div class="actions">${link('/works/',icon('grid')+'View my work')}${cv}</div></div>
<button class="sound" type="button" aria-label="Play ambient music" aria-pressed="false" title="Play ambient music"><svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5 6 9H3v6h3l5 4zM21 9l-6 6M15 9l6 6"/></svg></button><button class="motion" aria-label="Pause animations">${icon('pause')}</button></section>
<section class="wrap block selected" id="work"><div class="heading reveal-text"><h2>${mark}Selected work</h2><a class="textlink" href="/works/">All works <sup>06</sup></a></div>
<div class="projects">${projects.slice(0,4).map(card).join('')}</div><div class="center reveal">${link('/works/','View all works')}</div></section>
<section class="wrap block split intro">${avatar}<div class="tools-bowl reveal" role="region" aria-label="Tools I use"><img class="bowl-meadow" src="/assets/meadow.webp" width="1859" height="846" loading="lazy" alt=""><canvas class="bowl-sky" aria-hidden="true" width="720" height="780"></canvas><div class="bowl-stage" id="tools-stage"></div></div><div class="bio"><div class="mini reveal-text">${mark}About me</div>
<h2 class="reveal-text">I work on both sides of the screen.</h2><p class="reveal-text">I’m based in Kerala, India. At Duplex Solutions, I redesigned the BizDot ERP dashboard and its internal pages, then built those changes into the existing front end.</p><p class="reveal-text">I’ve also designed websites for clients in Saudi Arabia, the UAE and Qatar.</p><a href="/about/" class="textlink reveal-text">More about me</a></div></section>
<section class="wrap block split"><div><h2 class="reveal-text">Services</h2><p class="reveal-text">Start with a design problem or take a website from first sketch to launch.</p><a class="textlink reveal-text" href="/services/">Explore services</a></div>${services}</section>`);
create('/works/','Works','Works — Muhammed K','Six selected projects across hospitality, travel, personal finance, events and e-commerce.',`
<section class="wrap block catalogue"><div class="reveal-text">${title('All works')}</div>
<div class="filters reveal"><div class="tags" role="group" aria-label="Filter projects">${['All','Websites','Products','E-commerce'].map((t,i)=>`<button data-group="${t}" aria-pressed="${!i}">${t} <sup>${i?groups.filter(g=>g===t).length:6}</sup></button>`).join('')}</div>${grid}</div>
<p class="sr" aria-live="polite" id="count">6 projects</p><div class="projects">${projects.map(card).join('')}</div></section>`);
const toolGroups=[
 ['Design',[['figma','Figma'],['photoshop','Photoshop'],['canva','Canva']]],
 ['Development',[['html5','HTML'],['css3','CSS3'],['javascript','JavaScript'],['react','React']]],
 ['AI & Productivity',[['antigravity','Antigravity'],['chatgpt','ChatGPT'],['gemini','Gemini'],['claude','Claude'],['codex','Codex'],['notion','Notion']]],
 ['Version Control & Hosting',[['git','Git'],['github','GitHub'],['vercel','Vercel']]]
];
const toolsHtml=toolGroups.map(([heading,items])=>`<section class="tool-group reveal"><h3>${heading}</h3><div class="tools-list">${items.map(([id,label])=>`<span class="tool" data-id="${id}"><span class="tool-ico"><img src="/assets/tools/${id}.svg" alt="" width="18" height="18" loading="lazy"></span>${label}</span>`).join('')}</div></section>`).join('');
create('/about/','About','About — Muhammed K','Meet Muhammed K, a UI/UX designer and front-end developer based in Kerala, India.',`
<section class="wrap block split about-intro">${avatar}<div class="bio"><div class="mini reveal-text">${mark}Kerala, India</div><div class="reveal-text">${title('Hi, I’m Muhammed')}</div>
<p class="reveal-text">I’m a UI/UX designer and front-end developer. My favourite moment in a project is opening the first working version on my phone. That’s when I see which labels are too long, which buttons are hard to reach and which steps I can remove.</p>
<p class="reveal-text">My work ranges from restaurant menus and music auditions to the tables and forms people use at work every day.</p>
<div class="actions reveal">${link('/contact/','Let’s talk')}${cv}</div></div></section>
<section class="wrap split block"><div class="split-head"><h2 class="reveal-text">Experience</h2><img class="section-icon reveal" src="/assets/experience.png" width="512" height="512" loading="lazy" alt=""></div><div class="entries"><section class="reveal"><small>February – July 2026 · Manjeri</small><h3>Duplex Solutions Co</h3><b>UI/UX Designer</b><p>I redesigned the BizDot ERP dashboard and internal pages in Figma, then updated the existing interface. I also designed and built responsive websites for clients in Saudi Arabia, the UAE and Qatar.</p></section>
<section class="reveal"><small>January – February 2026 · Calicut</small><h3>Febno Technologies</h3><b>UI/UX Design Intern</b><p>I created wireframes and reusable components, then translated Figma layouts into responsive pages using HTML, CSS, JavaScript and Bootstrap.</p></section></div></section>
<section class="wrap split block"><div class="split-head"><h2 class="reveal-text">Education</h2><img class="section-icon reveal" src="/assets/education.png" width="512" height="512" loading="lazy" alt=""></div><div class="entries"><section class="reveal"><small>2025 · Techno Dot Academy</small><h3>Skill Diploma in UI/UX Designing</h3></section><section class="reveal"><small>2022 – 2025 · Sree Narayana Guru Open University</small><h3>BA in Arabic</h3></section></div></section>
<section class="wrap block split" id="tools"><div><h2 class="reveal-text">Tools</h2><p class="reveal-text">The design, front-end, AI and shipping tools I use every day.</p></div><div class="tools-groups">${toolsHtml}</div></section>`);
create('/services/','Services','Services — Muhammed K','UI/UX design, websites, dashboard redesign and front-end development. See the process and deliverables.',`
<section class="wrap block"><div class="reveal-text">${title('Services')}</div><p class="standfirst reveal-text">I can join at the wireframe stage, build from an existing Figma file or redesign a product that’s already in use.</p></section>
<section class="wrap split block services-what"><div class="split-sticky"><h2 class="reveal-text">What I do</h2><div class="service-stage reveal" id="service-stage" aria-live="polite"><canvas class="service-sky" width="480" height="360" aria-hidden="true"></canvas><div class="service-stage-icons"><img class="service-art is-active" data-service="0" src="/assets/service-uiux.png" width="512" height="512" alt="UI/UX design"><img class="service-art" data-service="1" src="/assets/service-web.png" width="512" height="512" alt="Website design"><img class="service-art" data-service="2" src="/assets/service-code.png" width="512" height="512" alt="Front-end development"><img class="service-art" data-service="3" src="/assets/service-dashboard.png" width="512" height="512" alt="Dashboard redesign"></div><span class="service-stage-label" id="service-stage-label">UI/UX design</span></div></div><div class="entries">
${[['UI/UX design','svc-uiux','I map out how people move through your product and turn the key tasks into a clickable prototype. You get editable Figma screens, interaction notes and a reusable set of components.',2],['Website design','svc-web','I organise the content around what a visitor came to do, from finding a menu to choosing a destination. I design the navigation, page layouts and mobile states together.',1],['Front-end development','svc-code','I build responsive pages from Figma or Photoshop files. The handoff includes the source code, optimised assets and a walkthrough of how to update the content.',3],['Dashboard redesign','svc-dash','I work through the existing workflows with your team, then refine the navigation, filters, tables and forms. I can also implement the changes within your current front end.',null]].map(([name,sym,body,i],idx)=>`<section class="service-entry reveal${idx?'':' is-current'}" data-service="${idx}" data-title="${name}"><div class="service-head"><span class="service-ico" aria-hidden="true">${icon(sym)}</span><h3>${name}</h3></div><p>${body}</p>${i===null?'<a class="textlink" href="/about/">My ERP experience</a>':`<a class="textlink" href="${caseURL(projects[i])}">See ${projects[i].name}</a>`}</section>`).join('')}</div></section>
<section class="wrap split block"><h2 class="reveal-text">How we’ll work</h2><div class="accordion">${[['Define the brief','We agree on the audience, essential pages, deadlines and what you need at handoff. I use these decisions to outline the scope and estimate the work.'],['Test the flow','I sketch the key screens and share a clickable prototype. We walk through the most important task together before refining the visual design.'],['Build and review','I build the agreed screens and check how navigation, forms and content behave on different screen sizes. We review the working version together.'],['Hand over the files','You receive the agreed design files or code, plus notes on components, content updates and deployment.']].map(([s,p],i)=>`<details class="reveal" ${i?'':'open'}><summary>${s}${icon('plus')}</summary><p>${p}</p></details>`).join('')}</div></section>`);
create('/contact/','Contact','Contact — Muhammed K','Send a project brief to Muhammed K via email or WhatsApp.',`
<section class="wrap contact-grid"><div class="write"><div class="status reveal-text">Available for projects worldwide</div><div class="reveal-text">${title('Get in touch')}</div>
<p class="reveal-text">Tell me what you’re building and when you’d like to launch.</p>
<div class="contact reveal"><a href="mailto:muhammedklkm@gmail.com" class="email">muhammedklkm@gmail.com</a><button class="copy" aria-label="Copy email address">${icon('copy')}</button><span role="status" class="feedback"></span></div>
<form class="reveal"><div class="pair"><label>Your name<input name="name" autocomplete="name" required maxlength="80"></label><label>Email address<input type="email" name="email" autocomplete="email" required maxlength="150"></label></div>
<label>What do you need?<select name="service"><option>UI/UX design</option><option>Website design</option><option>Front-end development</option><option>Dashboard redesign</option><option>Design and development</option><option>Other enquiry</option></select></label>
<label>Project details<textarea name="details" required rows="3" maxlength="1200" placeholder="Goals, timeline and any links you’d like to share"></textarea></label>
<div class="actions"><button class="pill" type="submit" value="email">Open email draft</button><button type="submit" value="whatsapp" class="textlink">Use WhatsApp</button></div><p class="note" aria-live="polite">Review your message in the app before sending.</p></form></div>
<div class="picture reveal"><img src="/assets/post.webp" alt="" width="900" height="900"></div></section>`);
projects.forEach((p,i)=>{
 const next=projects[(i+1)%projects.length];
 create(caseURL(p),'Works',p.name+' — Muhammed K',headlines[i]+'. '+p.category+' by Muhammed K.',`
 <section class="wrap block story"><a href="/works/" class="mini reveal-text">${icon('grid')}All works</a>
 <div class="storytitle reveal-text">${title(p.name)}<a class="pill" href="${p.link}" target="_blank" rel="noopener noreferrer">Visit website</a></div>
 <p class="meta reveal-text">${p.category} · ${p.role}</p>
 ${p.id==='finora'?'<p class="note reveal-text">Choose “Fill Demo Login” on the sign-in screen to explore the dashboard.</p>':''}
 <img class="feature reveal" src="/assets/${p.id}.webp" alt="${p.alt}" fetchpriority="high">
 <div class="split block"><h2 class="reveal-text">${headlines[i]}</h2><div class="entries"><section class="reveal"><h3>The brief</h3><p>${p.brief}</p></section><section class="reveal"><h3>Design decisions</h3><p>${p.decision}</p></section><section class="reveal"><h3>What I built</h3><p>${p.delivery}</p></section></div></div>
 ${p.detail?`<img class="detail reveal" src="/assets/${p.id}-detail.webp" loading="lazy" alt="${p.detail}">`:''}
 <a class="next reveal" href="${caseURL(next)}"><div><span class="mini">${mark}Next project</span><h2>${next.name}</h2></div><img src="/assets/${next.id}.webp" loading="lazy" alt=""></a></section>`);
});
