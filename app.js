/* Raphael Perez portfolio interactions. Vanilla JS; KaTeX is the only library. */
(function(){
"use strict";
var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $ = function(s,r){return (r||document).querySelector(s)};
var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function css(v){ return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }

/* ---------- KaTeX ---------- */
window.addEventListener('load', function(){
  $$('.tex[data-tex]').forEach(function(el){
    var src=el.getAttribute('data-tex');
    if(window.katex){ try{ window.katex.render(src, el, {throwOnError:false, displayMode:true}); return; }catch(e){} }
    el.textContent=src;
  });
});

/* ---------- theme toggle (print / blueprint) ---------- */
(function(){
  var b=$('#themeBtn'), root=document.documentElement; if(!b) return;
  function isDark(){ var t=root.getAttribute('data-theme'); return t ? t==='dark' : window.matchMedia('(prefers-color-scheme: dark)').matches; }
  function label(){ b.textContent = isDark() ? 'PRINT' : 'BLUEPRINT'; b.setAttribute('aria-pressed', isDark()); }
  b.addEventListener('click', function(){
    var next = isDark() ? 'light' : 'dark'; root.setAttribute('data-theme', next);
    try{ localStorage.setItem('rp-theme', next); }catch(e){}
    label(); document.dispatchEvent(new Event('themechange'));
  });
  label();
})();

/* ---------- nav, progress, active links ---------- */
var prog=$('#progress'), toggle=$('#navToggle'), links=$('#navLinks');
toggle.addEventListener('click',function(){ var o=links.classList.toggle('open'); toggle.setAttribute('aria-expanded',o?'true':'false'); });
links.addEventListener('click',function(e){ if(e.target.closest('a')){ links.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); }});
function onScroll(){ var h=document.documentElement, m=h.scrollHeight-h.clientHeight; prog.style.transform='scaleX('+(m>0?h.scrollTop/m:0)+')'; }
onScroll(); addEventListener('scroll',onScroll,{passive:true});

if('IntersectionObserver' in window){
  var secLinks={}; $$('.nav-links a[href^="#"]').forEach(function(a){secLinks[a.getAttribute('href').slice(1)]=a;});
  var so=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){ var id=e.target.id; if(id==='cases') id='work';
      $$('.nav-links a').forEach(function(a){a.classList.remove('active')}); if(secLinks[id]) secLinks[id].classList.add('active'); }
  });},{rootMargin:'-45% 0px -50% 0px'});
  ['experience','capabilities','work','cases','about','contact'].forEach(function(id){var el=document.getElementById(id); if(el) so.observe(el);});
  var railLinks={}; $$('.cs-rail a[href^="#"]').forEach(function(a){railLinks[a.getAttribute('href').slice(1)]=a;});
  var co=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){ $$('.cs-rail a').forEach(function(a){a.classList.remove('on')}); var a=railLinks[e.target.id]; if(a) a.classList.add('on'); }
  });},{rootMargin:'-30% 0px -60% 0px'});
  $$('.cs').forEach(function(c){co.observe(c)});
  var ro=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); ro.unobserve(e.target);} });},{rootMargin:'0px 0px -6% 0px'});
  $$('.rv').forEach(function(el){ro.observe(el)});
} else { $$('.rv').forEach(function(el){el.classList.add('in')}); }

/* ---------- hero engine callouts ---------- */
var CALL=[
  {h:'Thermal analysis',p:'Steady-state and transient thermal FEA. Temperatures feed the structural model, and I read the results against the design assumptions behind the hardware, flagging anything that needs another look.'},
  {h:'Structural and bolted joints',p:'Nonlinear structural FEA with contact at interfaces. I work out loads and boundary conditions by hand before a model runs, and I run ultrasonic bolt preload tests.'},
  {h:'Vibration and dynamics',p:'Modal, random vibration and fatigue analysis, driven by PSD vibration envelopes for low-frequency and broadband operating cases.'},
  {h:'Engine-test data',p:'Accelerometer data from engine tests processed as time histories, spectrograms and PSDs in Python and MATLAB, then used to correlate the models.'}
];
(function(){
  var bals=$$('.eng .bal'), hls=$$('.eng .hl'); if(!bals.length) return;
  function show(k){
    bals.forEach(function(b){ b.classList.toggle('on', +b.dataset.k===k); b.setAttribute('aria-pressed', +b.dataset.k===k); });
    hls.forEach(function(h){ h.classList.toggle('on', +h.dataset.k===k); });
    $('#calN').textContent=k+1; $('#calH').textContent=CALL[k].h; $('#calP').textContent=CALL[k].p;
  }
  bals.forEach(function(b){
    var k=+b.dataset.k;
    b.addEventListener('click',function(){show(k)});
    b.addEventListener('mouseenter',function(){show(k)});
    b.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){e.preventDefault();show(k);} });
  });
  show(0);
})();

/* ---------- Rocket Lab workflow ---------- */
var STEPS=[
  {h:'Model build',p:'Prepare engine-component geometry for analysis: defeature and refine CAD, build and refine the mesh, assign materials and define contact. Loads and boundary conditions come from hand calculations, so I know what the model should see before it runs.',t:['ANSYS Mechanical','Siemens NX','Teamcenter','Hand calcs']},
  {h:'Thermal analysis',p:'Steady-state and transient thermal studies of engine hardware. I interpret the temperature distributions against the current configuration and design assumptions, identify significant findings and potential concerns, and help evaluate possible design changes.',t:['Steady-state','Transient','Design evaluation']},
  {h:'Nonlinear structural',p:'Apply mechanical and thermal loads with boundary conditions and solve nonlinear structural models with contact, then evaluate stress and deformation.',t:['Nonlinear','Contact','Thermo-structural']},
  {h:'Vibration environments',p:'Develop PSD vibration envelopes that represent the engine hardware environment, with low-frequency and broadband operating cases handled separately, and prepare them as inputs for structural dynamics.',t:['PSD envelopes','Low-frequency cases','Broadband cases']},
  {h:'Dynamics and fatigue',p:'Modal analysis to place natural frequencies against the environment, random vibration for response, and fatigue for repeated loading, assessed against structural qualification requirements.',t:['Modal','Random vibration','Fatigue']},
  {h:'Test data and correlation',p:'Process engine-test accelerometer data using time histories, spectrograms and PSDs, correlate models to the measurements, and automate the post-processing in Python and MATLAB. Also run bolt preload tests with an ultrasonic tension monitor.',t:['FFT / PSD','Spectrograms','Python','MATLAB','Ultrasonic preload']},
  {h:'Margins and reviews',p:'Calculate structural margins to NASA-STD-5012 and document the results for design and qualification reviews. Then walk the engine development and propulsion systems teams through what the results mean for the hardware.',t:['NASA-STD-5012','Design reviews','Qualification']}
];
(function(){
  var d=$('#pipeDetail'), bs=$$('.pipeline button'); if(!d) return;
  function show(i){ var s=STEPS[i]; bs.forEach(function(b,k){b.classList.toggle('on',k===i); b.setAttribute('aria-selected',k===i);});
    d.innerHTML='<h4>'+s.h+'</h4><p>'+s.p+'</p><div class="tags">'+s.t.map(function(x){return '<span class="tag">'+x+'</span>'}).join('')+'</div>'; }
  bs.forEach(function(b,i){ b.setAttribute('role','tab'); b.addEventListener('click',function(){show(i)}); });
  show(0);
})();

/* ---------- PSD envelope builder (synthetic data) ---------- */
(function(){
  var svg=$('#envSvg'); if(!svg) return;
  var F0=20, F1=2000, N=240, fs=[];
  for(var i=0;i<N;i++) fs.push(F0*Math.pow(F1/F0,i/(N-1)));
  var seed=11; function rnd(){ seed=(seed*16807)%2147483647; return seed/2147483647; }
  function gauss(){ var u=rnd()||1e-9, v=rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
  function run(scale,peaks){
    return fs.map(function(f){
      var b = f<120 ? .010*scale*Math.pow(f/60,.9) : .010*scale*Math.pow(2,.9)*Math.pow(f/120,-.15);
      if(f>900) b*=Math.pow(f/900,-1.1);
      peaks.forEach(function(p){ b+=p[1]*scale*Math.exp(-Math.pow((Math.log(f)-Math.log(p[0]))/p[2],2)); });
      return b*Math.exp(.16*gauss());
    });
  }
  var RUNS=[
    {k:'A',c:'#7D92AC',d:run(1.0,[[420,.05,.08]])},
    {k:'B',c:'#A3B5CB',d:run(.85,[[610,.06,.07]])},
    {k:'C',c:'#5C7593',d:run(1.15,[[420,.07,.06],[1100,.03,.08]])},
    {k:'D',c:'#B8C6D6',d:run(.9,[[240,.05,.08]])},
    {k:'E',c:'#3D5A80',lf:true,d:run(.95,[[85,.42,.06]])}
  ];
  var on={A:1,B:1,C:1,D:1,E:1};
  var L=46,R=428,T=12,B=208;
  var fx=function(f){return L+(Math.log10(f)-Math.log10(F0))/(Math.log10(F1)-Math.log10(F0))*(R-L)};
  var y0=Math.log10(.001), y1=Math.log10(1);
  var fy=function(p){return B-(Math.log10(Math.max(p,.00101))-y0)/(y1-y0)*(B-T)};
  function grms(d){ var a=0; for(var i=1;i<N;i++) a+=.5*(d[i]+d[i-1])*(fs[i]-fs[i-1]); return Math.sqrt(a); }
  function envelope(set,n){
    var edges=[]; for(var j=0;j<=n;j++) edges.push(F0*Math.pow(F1/F0,j/n));
    var lv=[];
    for(j=0;j<n;j++){ var m=0; for(var i=0;i<N;i++){ if(fs[i]>=edges[j]&&fs[i]<=edges[j+1]) set.forEach(function(r){ if(r.d[i]>m) m=r.d[i]; }); } lv.push(m); }
    var a=0; for(j=0;j<n;j++) a+=lv[j]*(edges[j+1]-edges[j]);
    return {edges:edges,lv:lv,g:Math.sqrt(a)};
  }
  function stepPath(e){ var s=''; for(var j=0;j<e.lv.length;j++){ var x0=fx(e.edges[j]).toFixed(1), x1=fx(e.edges[j+1]).toFixed(1), y=fy(e.lv[j]).toFixed(1); s+=(j?'L':'M')+x0+','+y+' L'+x1+','+y+' '; } return s; }
  var box=$('#runs');
  box.innerHTML=RUNS.map(function(r){ return '<label><input type="checkbox" data-k="'+r.k+'" checked><i style="background:'+r.c+'"></i>Run '+r.k+(r.lf?' · low-freq':'')+'</label>'; }).join('');
  $$('input',box).forEach(function(c){ c.addEventListener('change',function(){ on[c.dataset.k]=c.checked?1:0; draw(); }); });
  var bands=$('#bands'), sep=$('#sepLF');
  bands.addEventListener('input',draw); sep.addEventListener('change',draw);
  function draw(){
    var n=+bands.value; $('#bandsV').textContent=n+' bands';
    var act=RUNS.filter(function(r){return on[r.k]});
    var main=sep.checked ? act.filter(function(r){return !r.lf}) : act;
    var lfs=sep.checked ? act.filter(function(r){return r.lf}) : [];
    var g='', ax='class="ax"';
    [100,1000].forEach(function(f){ g+='<line x1="'+fx(f)+'" y1="'+T+'" x2="'+fx(f)+'" y2="'+B+'" stroke="#E3E7EC"/>'; });
    [.01,.1].forEach(function(p){ g+='<line x1="'+L+'" y1="'+fy(p)+'" x2="'+R+'" y2="'+fy(p)+'" stroke="#E3E7EC"/>'; });
    g+='<rect x="'+L+'" y="'+T+'" width="'+(R-L)+'" height="'+(B-T)+'" fill="none" stroke="#C5CED8"/>';
    [[20,'20','start'],[100,'100','middle'],[1000,'1000','middle'],[2000,'2000','end']].forEach(function(a){ g+='<text '+ax+' x="'+fx(a[0])+'" y="'+(B+13)+'" text-anchor="'+a[2]+'">'+a[1]+'</text>'; });
    [[.001,'0.001'],[.01,'0.01'],[.1,'0.1'],[1,'1']].forEach(function(a){ g+='<text '+ax+' x="'+(L-5)+'" y="'+(fy(a[0])+3)+'" text-anchor="end">'+a[1]+'</text>'; });
    g+='<text '+ax+' x="'+((L+R)/2)+'" y="'+(B+30)+'" text-anchor="middle">Frequency (Hz)</text>';
    g+='<text '+ax+' x="12" y="'+((T+B)/2)+'" transform="rotate(-90 12 '+((T+B)/2)+')" text-anchor="middle">PSD (g²/Hz)</text>';
    act.forEach(function(r){ g+='<polyline fill="none" stroke="'+r.c+'" stroke-width="'+(r.lf?1.4:1.1)+'" points="'+fs.map(function(f,i){return fx(f).toFixed(1)+','+fy(r.d[i]).toFixed(1)}).join(' ')+'"/>'; });
    var em=null, el=null;
    if(lfs.length){ el=envelope(lfs,n); g+='<path d="'+stepPath(el)+'" fill="none" stroke="#2C7DA0" stroke-width="2" stroke-dasharray="6 4"/>'; }
    if(main.length){ em=envelope(main,n); g+='<path d="'+stepPath(em)+'" fill="none" stroke="#0B1F3A" stroke-width="2.4"/>'; }
    var lx=R-150, ly=B-48;
    g+='<rect x="'+lx+'" y="'+ly+'" width="144" height="'+(el?42:28)+'" fill="#fff" fill-opacity=".92" stroke="#E3E7EC"/>';
    g+='<line x1="'+(lx+8)+'" y1="'+(ly+14)+'" x2="'+(lx+26)+'" y2="'+(ly+14)+'" stroke="#0B1F3A" stroke-width="2.4"/><text '+ax+' x="'+(lx+32)+'" y="'+(ly+17)+'">'+(sep.checked?'broadband envelope':'envelope')+'</text>';
    if(el) g+='<line x1="'+(lx+8)+'" y1="'+(ly+30)+'" x2="'+(lx+26)+'" y2="'+(ly+30)+'" stroke="#2C7DA0" stroke-width="2" stroke-dasharray="6 4"/><text '+ax+' x="'+(lx+32)+'" y="'+(ly+33)+'">low-frequency case</text>';
    if(!act.length) g+='<text '+ax+' x="'+((L+R)/2)+'" y="'+((T+B)/2)+'" text-anchor="middle" style="font-size:12px">Select at least one run</text>';
    svg.innerHTML=g;
    if(em){ var w=Math.max.apply(null,main.map(function(r){return grms(r.d)}));
      $('#gRun').textContent=w.toFixed(2); $('#gEnv').textContent=em.g.toFixed(2); $('#gRat').textContent=(em.g/w).toFixed(2)+'×'; }
    else { $('#gRun').textContent='n/a'; $('#gEnv').textContent='n/a'; $('#gRat').textContent='n/a'; }
  }
  draw();
})();

/* ---------- capability matrix ---------- */
var CAPS=[
  {k:'Thermal & thermo-structural',d:'Steady-state and transient thermal analysis, coupled to structural models, plus lumped energy balances for sizing.',e:[
    ['ROCKET LAB','Steady-state and transient thermal studies feeding coupled thermal-structural FEA','#experience'],
    ['ROCKET LAB','Thermal results interpreted against design assumptions; potential concerns raised for review','#experience'],
    ['CASE 01','Energy balance sizing heaters to a ±0.1 °C PID hold','#digest']]},
  {k:'Vibration & dynamics',d:'Vibration environments from engine-test data, modal and random vibration analysis, and accelerometer data processing.',e:[
    ['ROCKET LAB','PSD vibration envelopes for low-frequency and broadband operating cases','#experience'],
    ['ROCKET LAB','Modal, random vibration and fatigue analysis of engine hardware','#experience'],
    ['ROCKET LAB','Engine-test accelerometer data: time histories, spectrograms, PSDs','#experience']]},
  {k:'Nonlinear & contact FEA',d:'Nonlinear structural analysis with contact, large deformation, hyperelastic and elastic-plastic materials.',e:[
    ['ROCKET LAB','Nonlinear structural models of Archimedes engine hardware with defined contact','#experience'],
    ['CASE 02','Hyperelastic gasket with frictional self-contact, CPE4RH hybrid elements','#gasket'],
    ['CASE 04','Elastic-plastic forming with four staged contact steps and springback','#deepdraw']]},
  {k:'Margins & verification',d:'Hand calculations for loads and boundary conditions, mesh convergence, correlation to test, and margins to a standard.',e:[
    ['ROCKET LAB','Structural margins to NASA-STD-5012 for design and qualification reviews','#experience'],
    ['ROCKET LAB','Loads and boundary conditions worked out by hand before models run','#experience'],
    ['CASE 03','Zero-margin member found and flagged rather than passed','#walker'],
    ['CASE 02','Mesh converged to 0.21% before trusting peak stress','#gasket']]},
  {k:'Design, build & test',d:'Mechanical design, drawings, machining and hardware testing.',e:[
    ['CASE 01','Led a sealed, instrumented test vessel from Pugh trade study to validation','#digest'],
    ['ROCKET LAB','Bolt preload tests with an ultrasonic tension monitor','#experience'],
    ['CASE 05','Six aluminum parts machined to ±0.01 mm on manual machines','#airengine'],
    ['CASE 03','GD&T drawing package per ASME Y14.5','#walker']]},
  {k:'Numerical methods & code',d:'Numerical solvers written in MATLAB and Python scripts for post-processing.',e:[
    ['ROCKET LAB','Python and MATLAB post-processing automation for reviews','#experience'],
    ['CASE 06','Multiple-shooting solver verified to < 4e-10 against an exact solution','#control'],
    ['CASE 02','Python extraction of contact pressure from Abaqus results','#gasket']]}
];
(function(){
  var list=$('#capList'), view=$('#capView'); if(!list) return;
  CAPS.forEach(function(c,i){ var b=document.createElement('button'); b.setAttribute('role','tab'); b.innerHTML=c.k+'<span>'+c.e.length+'</span>'; b.addEventListener('click',function(){show(i)}); list.appendChild(b); });
  function show(i){ var c=CAPS[i];
    $$('button',list).forEach(function(b,k){b.classList.toggle('on',k===i); b.setAttribute('aria-selected',k===i);});
    view.innerHTML='<div class="tag-l">Capability '+(i+1)+' of '+CAPS.length+'</div><h4>'+c.k+'</h4><p>'+c.d+'</p><div class="evid">'+c.e.map(function(e){
      return '<a href="'+e[2]+'"><span class="src">'+e[0]+'</span><span class="t">'+e[1]+'</span><span class="go">→</span></a>'; }).join('')+'</div>'; }
  show(0);
})();

/* ---------- project filter ---------- */
(function(){
  var fs=$$('#filters button'), cards=$$('#pgrid .pcard');
  fs.forEach(function(b){ b.addEventListener('click',function(){ var f=b.dataset.f;
    fs.forEach(function(x){x.classList.toggle('on',x===b)});
    cards.forEach(function(c){ c.classList.toggle('dim', f!=='all' && (' '+c.dataset.cat+' ').indexOf(' '+f+' ')<0); });
  });});
})();

/* ---------- segmented image switchers ---------- */
function swap(img,src,alt){ if(img.getAttribute('src')===src) return; img.style.opacity=0; var n=new Image(); n.onload=n.onerror=function(){ img.src=src; if(alt) img.alt=alt; img.style.opacity=1; }; n.src=src; }
function segSwitch(segSel,imgSel,items,onChange){
  var seg=$(segSel), img=$(imgSel); if(!seg||!img) return;
  var bs=$$('button',seg);
  bs.forEach(function(b){ b.addEventListener('click',function(){ var i=+b.dataset.i; bs.forEach(function(x){x.classList.toggle('on',x===b)});
    swap(img,items[i].src,items[i].alt); if(onChange) onChange(items[i]); }); });
}
segSwitch('#meshSeg','#meshImg',[
  {src:'assets/gasket/mesh-coarse.jpg',alt:'Coarse mesh',l:'COARSE'},
  {src:'assets/gasket/mesh-medium.jpg',alt:'Medium mesh',l:'MEDIUM · selected'},
  {src:'assets/gasket/mesh-fine.jpg',alt:'Fine mesh',l:'FINE · 0.21% from medium'}],function(it){ $('#meshLbl').textContent=it.l; });
segSwitch('#ocSeg','#ocImg',[
  {src:'assets/control/ms-x.jpg',alt:'State vs exact',n:'Numerical solution overlaid on the exact one across six horizons.'},
  {src:'assets/control/ms-lambda.jpg',alt:'Costate',n:'The unstable costate, recovered across all six horizons by multiple shooting.'},
  {src:'assets/control/robot-x1.png',alt:'Robot arm angle',n:'Joint angle converging toward the minimum-time motion as the parameterization is refined.'},
  {src:'assets/control/robot-u1.png',alt:'Robot arm torque',n:'Torque history within its bounds, checked at 200 points per control.'}],function(it){ $('#ocNote').textContent=it.n; });
segSwitch('#aeSeg','#aeImg',[
  {src:'assets/airengine/assembly.png',alt:'Assembly drawing'},
  {src:'assets/airengine/exploded.png',alt:'Exploded view drawing'},
  {src:'assets/airengine/piston-block.png',alt:'Piston block drawing'},
  {src:'assets/airengine/flywheel.png',alt:'Flywheel drawing'}]);

/* ---------- gasket before/after ---------- */
(function(){
  var ba=$('#ba'); if(!ba) return;
  var inp=$('input',ba), after=$('.after',ba), bar=$('.bar',ba);
  function set(v){ after.style.clipPath='inset(0 0 0 '+v+'%)'; bar.style.left=v+'%'; }
  inp.addEventListener('input',function(){set(inp.value)}); set(50);
})();

/* ---------- deep draw ---------- */
(function(){
  var D={hi:{t:'11.22%',f:'3161 N',e:'12.74 mm',s:'Reduced',k:'88',lbl:'8.8 kN'},lo:{t:'2.11%',f:'648 N',e:'1.34 mm',s:'Larger',k:'125',lbl:'1.25 kN'}};
  var force='hi', field='mises', img=$('#ddImg'); if(!img) return;
  function upd(){ var d=D[force];
    swap(img,'assets/deepdraw/'+field+'-'+d.k+'.jpg', d.lbl+' '+field);
    $('#ddLbl').textContent=d.lbl+' · '+(field==='mises'?'von Mises':'after springback');
    [['#ddT',d.t],['#ddF',d.f],['#ddE',d.e],['#ddS',d.s]].forEach(function(p){ var el=$(p[0]); el.textContent=p[1]; el.classList.toggle('hot',force==='hi'&&p[0]!=='#ddS'); });
  }
  $$('#ddForce button').forEach(function(b){ b.addEventListener('click',function(){ force=b.dataset.k; $$('#ddForce button').forEach(function(x){x.classList.toggle('on',x===b)}); upd(); }); });
  $$('#ddField button').forEach(function(b){ b.addEventListener('click',function(){ field=b.dataset.k; $$('#ddField button').forEach(function(x){x.classList.toggle('on',x===b)}); upd(); }); });
  upd();
})();

/* ---------- walker gauge ---------- */
(function(){
  var g=$('#gauge'), w=$('#wl'); if(!g) return;
  var cx=120,cy=120,r=92, MAXF=3;
  function pt(v,rr){ var a=Math.PI*(1-Math.min(v,MAXF)/MAXF); return [cx+rr*Math.cos(a), cy-rr*Math.sin(a)]; }
  function arc(v0,v1,col){ var a=pt(v0,r),b=pt(v1,r); return '<path d="M'+a[0]+' '+a[1]+' A'+r+' '+r+' 0 0 1 '+b[0]+' '+b[1]+'" style="stroke:'+col+'" stroke-width="14" fill="none"/>'; }
  function upd(){
    var W=+w.value, f=294.7/W; $('#wV').textContent=W.toFixed(1)+' lbf'; $('#fosV').textContent=f.toFixed(2);
    var n=pt(f,r-22), ticks='';
    [0,1,1.5,2,3].forEach(function(v){ var a=pt(v,r+14); ticks+='<text x="'+a[0]+'" y="'+(a[1]+3)+'" text-anchor="middle" style="font-family:JetBrains Mono,monospace;font-size:9px;fill:var(--mute)">'+v+'</text>'; });
    g.innerHTML=arc(0,1,'var(--bad)')+arc(1,1.5,'var(--warn)')+arc(1.5,3,'var(--ok)')+ticks+
      '<line x1="'+cx+'" y1="'+cy+'" x2="'+n[0]+'" y2="'+n[1]+'" style="stroke:var(--ink)" stroke-width="3" stroke-linecap="square"/><circle cx="'+cx+'" cy="'+cy+'" r="6" style="fill:var(--ink)"/>'+
      '<text x="'+cx+'" y="'+(cy-30)+'" text-anchor="middle" style="font-family:Saira Condensed,sans-serif;font-weight:700;font-size:28px;fill:var(--ink)">'+f.toFixed(2)+'</text>';
    var s=$('#fosStat'), v, txt;
    if(f<1){v='--bad';txt='YIELDS · below FOS 1.0';} else if(f<1.5){v='--warn';txt='NO MARGIN · redesign or limit load';} else {v='--ok';txt='ACCEPTABLE · FOS ≥ 1.5';}
    s.textContent=txt; s.style.color='var('+v+')'; s.style.border='1px solid var('+v+')';
  }
  w.addEventListener('input',upd); upd();
})();

/* ---------- pump ---------- */
(function(){
  var hb=$('#hbar'); if(!hb) return;
  var H=[['Pressure (50 psia)',28.5,'#1F4E8C'],['Friction',3.0,'#3A78B5'],['Elevation',2.7,'#6FA3D6'],['Fittings',1.7,'#A9C9EA'],['Kinetic',0.1,'#0B1F3A']];
  var tot=36.0;
  hb.innerHTML=H.map(function(h){return '<div title="'+h[0]+': '+h[1]+' m" style="width:'+(h[1]/tot*100)+'%;background:'+h[2]+';color:'+(h[1]>2.5?'#fff':'#0D1B2A')+'">'+(h[1]>=2.5?h[1]+' m':'')+'</div>'}).join('');
  $('#hleg').innerHTML=H.map(function(h){return '<div><i style="background:'+h[2]+'"></i>'+h[0]+' <b>'+h[1]+'</b></div>'}).join('');
  var C=[['1.5 in',16.8],['2 in',43.2],['2.5 in',78.0],['3 in',150.6]], sel=1, q=$('#qr'), box=$('#pipes');
  box.innerHTML=C.map(function(c,i){return '<button type="button" data-i="'+i+'"><b>'+c[0]+'</b><span>'+c[1]+' GPM</span><i class="fill"></i></button>'}).join('');
  var bs=$$('button',box);
  bs.forEach(function(b){ b.addEventListener('click',function(){ sel=+b.dataset.i; upd(); }); });
  function upd(){
    var Q=+q.value; $('#qrV').textContent=Q+' GPM';
    var smallest=-1; C.forEach(function(c,i){ if(smallest<0&&c[1]>=Q) smallest=i; });
    bs.forEach(function(b,i){ b.classList.toggle('on',i===sel); b.classList.toggle('fail',C[i][1]<Q); $('.fill',b).style.width=Math.min(100,C[i][1]/Q*100)+'%'; });
    var c=C[sel], v=$('#verdict'), ok=c[1]>=Q;
    v.className='verdict '+(ok?'ok':'no');
    v.textContent=(ok?'✓ ':'✕ ')+c[0]+' carries '+c[1]+' GPM by gravity: '+(ok?((c[1]/Q-1)*100).toFixed(0)+'% margin over '+Q+' GPM.':'short of '+Q+' GPM, a return pump would be needed.')+(smallest>=0?' Smallest size that drains: '+C[smallest][0]+'.':'');
  }
  q.addEventListener('input',upd); upd();
})();

/* ---------- digest heater ---------- */
(function(){
  var ts=$('#ts'); if(!ts) return;
  var mcp=188.5/30;
  function upd(){ var T=+ts.value, E=mcp*(T-20); $('#tsV').textContent=T+' °C'; $('#eQ').textContent=E.toFixed(1); $('#eT').textContent=Math.round(E*1000/150/60); }
  ts.addEventListener('input',upd); upd();
})();

/* ---------- copy buttons ---------- */
$$('.copy').forEach(function(b){
  b.addEventListener('click',function(){
    var el=document.getElementById(b.dataset.copy), txt=el.textContent;
    function done(){ b.textContent='Copied'; setTimeout(function(){b.textContent='Copy'},1500); }
    function sel(){ var r=document.createRange(); r.selectNodeContents(el); var s=getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent='Selected'; setTimeout(function(){b.textContent='Copy'},1500); }
    try{ navigator.clipboard.writeText(txt).then(done,sel); }catch(e){ sel(); }
  });
});

/* ---------- lightbox ---------- */
(function(){
  var lb=$('#lb'), im=$('#lbImg'), cap=$('#lbCap'), cnt=$('#lbCnt'), items=[], idx=0, lastFocus=null;
  $$('figure.f').forEach(function(f){ var i=$('img',f), c=$('figcaption',f), t=c&&$('b',c)?$('b',c).textContent:''; items.push({el:f,src:i.getAttribute('src'),t:t,d:c?c.textContent.replace(t,''):''}); });
  $$('.lab-stage img').forEach(function(i){ items.push({el:i.parentNode,img:i,t:i.alt,d:''}); });
  function open(k){ idx=k; var it=items[k]; im.src=it.img?it.img.getAttribute('src'):it.src; im.alt=it.t;
    cap.innerHTML='<b>'+it.t+'</b>'+it.d; cnt.textContent=(k+1)+' / '+items.length; lastFocus=document.activeElement; lb.classList.add('open'); $('.x',lb).focus(); document.body.style.overflow='hidden'; }
  function close(){ lb.classList.remove('open'); document.body.style.overflow=''; if(lastFocus) lastFocus.focus(); }
  function step(d){ open((idx+d+items.length)%items.length); }
  items.forEach(function(it,k){ it.el.style.cursor='zoom-in'; it.el.setAttribute('tabindex','0');
    it.el.addEventListener('click',function(){open(k)});
    it.el.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){e.preventDefault();open(k);} }); });
  $('.x',lb).addEventListener('click',close); $('.p',lb).addEventListener('click',function(){step(-1)}); $('.n',lb).addEventListener('click',function(){step(1)});
  lb.addEventListener('click',function(e){ if(e.target===lb) close(); });
  document.addEventListener('keydown',function(e){ if(!lb.classList.contains('open')) return; if(e.key==='Escape') close(); if(e.key==='ArrowLeft') step(-1); if(e.key==='ArrowRight') step(1); });
})();
})();
