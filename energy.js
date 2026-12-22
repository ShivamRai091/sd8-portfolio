'use strict';

// Paths follow the painted trunk and branches in the original 1672 × 941 artwork.
// Each starts behind the center badge and ends at a branch's illustrated endpoint.
function mountEnergy({ canvas, projects, core, toggle }) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !projects.length) {
    toggle.hidden = true;
    core.disabled = true;
    return;
  }
  const routes = {
    1: [[898,656],[898,599,849,557,842,494],[838,448,882,393,871,350],[856,309,819,293,783,265],[724,221,627,234,568,229]],
    2: [[898,656],[896,598,849,558,844,492],[835,442,797,409,747,396],[680,395,646,351,596,364],[550,371,520,373,488,372]],
    3: [[898,656],[892,605,850,561,823,541],[776,490,720,514,677,520],[611,522,551,520,504,523]],
    4: [[898,656],[859,620,813,635,775,633],[706,607,676,671,615,677],[564,682,520,669,489,670]],
    5: [[898,656],[923,555,916,432,981,357],[1045,249,1109,237,1269,229]],
    6: [[898,656],[922,572,909,460,992,426],[1100,406,1160,348,1310,370]],
    7: [[898,656],[942,592,960,516,1055,510],[1115,506,1230,522,1321,522]],
    8: [[898,656],[953,625,1003,619,1062,638],[1156,697,1240,670,1334,670]]
  };
  const palette = ['#40eeff','#ad72ff','#ff67ca','#41c5ff','#f983f9','#f882e8','#60e7ff','#a397ff'];
  const live = new Set(projects.map(w => w.id));
  const width = 1672, height = 941;
  const tau = Math.PI * 2;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, visible = true, frame = 0, last = null, clock = 0;
  let highlight = 0, burst = -30, burstWorld = 0;
  let lastPaint = -Infinity;
  // One visible journey takes roughly 6–9 seconds. Overlapping bands keep the
  // stream continuous, and the leading and trailing edges dissolve smoothly.
  const travelSeconds = 24;
  const smooth = (a,b,t) => { const x=Math.max(0,Math.min(1,(t-a)/(b-a))); return x*x*(3-2*x); };
  const ambientStars = [
    [290,63,0.3,1.1],[362,78,2.3,1.7],[490,42,1.0,1.1],[571,92,3.1,1.2],
    [666,52,0.7,1.5],[733,103,2.9,1.1],[1077,43,0.6,1.4],[1154,95,3.3,1.3],
    [1421,59,2,1.6],[1470,124,4,1.15],[1583,323,0.5,1.5],[1601,367,3.8,1.05],
    [227,324,4,1.1],[318,372,2,1.0],[687,520,1.6,0.9],[1465,768,3.1,1.4],
    [1098,840,3.2,0.9],[365,856,1.5,1.0],[436,822,3.3,1.0],[104,791,2.3,1.0]
  ];
  const projectLights = {1:[[570,202,23]],2:[[485,321,21]],3:[[505,482,22]],4:[[489,623,20]],5:[[1270,194,20]],6:[[1313,321,20]],7:[[1320,480,20]],8:[[1335,617,20]]};

  // Sample by distance so the light travels smoothly around tight curves.
  function sample([start, ...segments]) {
    const points = [start];
    let [x,y] = start;
    for (const [a,b,c,d,e,f] of segments) {
      let previous = points[points.length - 1];
      for (let step = 1; step <= 100; step++) {
        const t = step / 100, u = 1 - t;
        const px = u**3*x + 3*u*u*t*a + 3*u*t*t*c + t**3*e;
        const py = u**3*y + 3*u*u*t*b + 3*u*t*t*d + t**3*f;
        const n = Math.max(1, Math.round(Math.hypot(px-previous[0],py-previous[1])));
        for (let i=1; i<=n; i++) {
          points.push([previous[0]+(px-previous[0])*i/n, previous[1]+(py-previous[1])*i/n]);
        }
        previous = [px,py];
      }
      x=e; y=f;
    }
    return points;
  }
  const cables = Object.entries(routes).map(([key,route]) => {
    const id = Number(key);
    return { id, points:sample(route), color:palette[id-1], powered:live.has(id) };
  });
  const energized = cables.filter(c => c.powered);
  const cache = document.createElement('canvas');
  const backdrop = cache.getContext('2d');

  function stroke(context, points, from, to, size, color, alpha) {
    const first = Math.max(0,Math.round(from));
    const end = Math.min(points.length-1,Math.round(to));
    if (first >= end) return;
    context.beginPath();
    context.moveTo(...points[first]);
    for (let i=first+2; i<end; i+=2) context.lineTo(...points[i]);
    context.lineTo(...points[end]);
    context.strokeStyle = color;
    context.lineWidth = size;
    context.globalAlpha = alpha;
    context.lineCap = 'round';
    context.stroke();
  }
  function glow(x,y,radius,color,alpha) {
    const gradient = ctx.createRadialGradient(x,y,0,x,y,radius);
    gradient.addColorStop(0,'#ffffff');
    gradient.addColorStop(0.24,color);
    gradient.addColorStop(1,color+'00');
    ctx.fillStyle = gradient;
    ctx.globalAlpha = alpha;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  function circle(x,y,r,color,alpha) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fillStyle=color;
    ctx.globalAlpha=alpha;
    ctx.fill();
  }
  function drawBase() {
    backdrop.clearRect(0,0,width,height);
    // The artwork already contains the luminous tree. Only live branches
    // receive additional moving illumination, leaving the other five still.
  }

  function pulse(cable, progress, strength) {
    const {points,color} = cable;
    const n = points.length-1;
    const head = progress*n;
    const length = Math.min(190, n*0.60);
    const fade = smooth(0.12,0.42,progress)*(1-smooth(0.95,1.53,progress));
    if (fade <= 0.001) return;
    // A floating ribbon of light, without a bright point racing along the cable.
    for (let j=0; j<18; j++) {
      const t=(j+0.5)/18;
      const envelope=Math.sin(Math.PI*t)**1.35;
      const start=head-length*(j+1)/18;
      const end=head-length*j/18;
      stroke(ctx,points,start,end,18*envelope+2,color,0.22*envelope*fade*strength);
      stroke(ctx,points,start,end,5*envelope+1,'#d5faff',0.46*envelope*fade*strength);
      stroke(ctx,points,start,end,2.2,'#ffffff',0.24*envelope*fade*strength);
    }
    const middle = Math.round(head-length*0.52);
    if (middle>0 && middle<n) {
      const [x,y]=points[middle];
      glow(x,y,19,color,0.20*fade*strength);
    }
  }

  function ambient() {
    // Separate decorative motion from energized routes. Stars and ocean glints
    // move slowly, while the unused island bridges receive no moving energy.
    for (const [x,y,offset,r] of ambientStars) {
      const alpha=0.12+0.38*(0.5+0.5*Math.sin(clock*0.36+offset));
      const xx=x+Math.sin(clock*0.19+offset)*2.5;
      const yy=y+Math.cos(clock*0.15+offset)*2;
      glow(xx,yy,3.4*r,'#92b6ff',alpha*0.40);
      circle(xx,yy,r*0.60,'#e1f3ff',alpha);
    }
    for (let i=0;i<9;i++) {
      const x=385+i*146+Math.sin(clock*0.21+i*1.7)*12;
      const y=844+(i%3)*23+Math.cos(clock*0.25+i)*3;
      ctx.globalAlpha=0.09+0.08*(0.5+0.5*Math.sin(clock*0.55+i));
      ctx.fillStyle=i%2?'#c67cff':'#63ddff';
      ctx.beginPath();
      ctx.ellipse(x,y,15+i%3*7,0.95,0,0,tau);
      ctx.fill();
    }
    for (const c of energized) {
      for (const [x,y,r] of projectLights[c.id]||[]) {
        const breathe=0.5+0.5*Math.sin(clock*0.48+c.id*1.4+x*0.03);
        glow(x,y,r,c.color,0.025+0.10*breathe);
      }
    }
  }

  function paint() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha=1;
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(cache,0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    const breathe = Math.sin(clock*0.44);
    for (const c of energized) {
      const emphasis = highlight===c.id;
      if (emphasis) stroke(ctx,c.points,0,c.points.length,11,c.color,0.32);
      const strength=emphasis?1.15:0.9;
      for (let band=0;band<2;band++) {
        const phase=(clock/travelSeconds+c.id*0.19+band*0.5)%1;
        pulse(c,0.05+phase*1.53,strength);
      }
      if (clock-burst<travelSeconds && (!burstWorld || burstWorld===c.id)) {
        pulse(c,0.12+(clock-burst)/travelSeconds*1.42,1.02);
      }
    }
    ambient();
    // Smooth and very slow orbit on the reactor rim (about 34 seconds per turn).
    for (let i=0;i<2;i++) {
      const angle = clock*0.185 + Math.PI*i;
      const color = i ? '#ff5ab9' : '#42eaff';
      ctx.beginPath();
      ctx.ellipse(899,724,96,69,0,angle-0.62,angle);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.5;
      ctx.stroke();
      glow(899+Math.cos(angle)*96,724+Math.sin(angle)*69,13+1.8*breathe,color,0.55);
    }
    // Transparent center exposes the original painted emblem and reactor face.
    ctx.save();
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;
    ctx.beginPath();
    ctx.ellipse(899,724,74,56,0,0,tau);
    ctx.clip();
    ctx.clearRect(0,0,width,height);
    ctx.restore();
    ctx.globalCompositeOperation='source-over';
  }

  function animate(now) {
    frame=0;
    if (last!==null) clock+=Math.min(0.08,(now-last)/1000);
    last=now;
    if (now-lastPaint>=32) { paint(); lastPaint=now; }
    frame=requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame=0;
    last=null;
    lastPaint=-Infinity;
    toggle.textContent=paused?'▶ Play motion':'Ⅱ Pause motion';
    toggle.setAttribute('aria-label',paused?'Play motion':'Pause motion');
    core.disabled=paused;
    document.documentElement.classList.toggle('motion-off',paused);
    if (!visible || document.hidden) return;
    paint();
    if (!paused) frame=requestAnimationFrame(animate);
  }
  function resize() {
    const ratio=Math.min(2,window.devicePixelRatio||1);
    const scale=Math.min(1.5,Math.max(0.38,canvas.clientWidth*ratio/width));
    canvas.width=cache.width=Math.round(width*scale);
    canvas.height=cache.height=Math.round(height*scale);
    for (const context of [ctx,backdrop]) context.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    drawBase();
    sync();
  }
  function send(id=0) {
    if (paused) return;
    burstWorld=id;
    burst=clock;
  }
  toggle.hidden=false;
  toggle.addEventListener('click',()=>{ paused=!paused; sync(); });
  core.addEventListener('click',()=>send());
  motion.addEventListener('change',e=>{paused=e.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas);
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  resize();
  return {
    highlight(id) {
      if (highlight===id) return;
      highlight=id;
      if (paused) paint();
    }
  };
}
