'use strict';

// Paths follow the painted cables in the original 1672 × 941 artwork.
// Each starts behind the center badge and ends at an island's docking point.
function mountEnergy({ canvas, projects, core, toggle }) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !projects.length) {
    toggle.hidden = true;
    core.disabled = true;
    return;
  }
  const routes = {
    1: [[910,510], [854,503,815,480,798,456], [765,395,700,444,649,355]],
    2: [[915,510], [915,450,916,406,916,337]],
    3: [[919,510], [972,500,1018,487,1041,456], [1089,390,1149,443,1194,355]],
    4: [[919,512], [1004,527,1071,568,1155,505], [1219,471,1254,573,1360,527]],
    5: [[919,513], [1008,520,1026,555,1074,590], [1112,623,1123,623,1184,624]],
    6: [[916,515], [916,595,921,641,943,670], [955,684,961,695,947,705]],
    7: [[913,516], [871,556,801,556,766,593], [729,641,694,622,659,622]],
    8: [[913,512], [815,500,783,552,730,517], [655,465,620,562,538,521]]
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
  const travelSeconds = 16;
  const smooth = (a,b,t) => { const x=Math.max(0,Math.min(1,(t-a)/(b-a))); return x*x*(3-2*x); };
  const ambientStars = [
    [290,63,0.3,1.1],[362,78,2.3,1.7],[490,42,1.0,1.1],[571,92,3.1,1.2],
    [666,52,0.7,1.5],[733,103,2.9,1.1],[1077,43,0.6,1.4],[1154,95,3.3,1.3],
    [1421,59,2,1.6],[1470,124,4,1.15],[1583,323,0.5,1.5],[1601,367,3.8,1.05],
    [227,324,4,1.1],[318,372,2,1.0],[687,520,1.6,0.9],[1465,768,3.1,1.4],
    [1098,840,3.2,0.9],[365,856,1.5,1.0],[436,822,3.3,1.0],[104,791,2.3,1.0]
  ];
  const projectLights = {
    1:[[488,222,13],[616,195,17],[542,276,8]],
    2:[[915,165,19],[914,226,20],[812,231,11]],
    3:[[1290,234,9],[1324,243,10],[1365,232,10]],
    4:[[1485,428,22]],
    5:[[1281,613,23]],
    6:[[837,675,12],[980,721,12]],
    7:[[605,589,23]],
    8:[[417,428,22]]
  };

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
    for (const {id, points, powered, color} of cables) {
      const n = points.length;
      if (!powered) {
        // Quiet the pre-painted inactive bridges without touching the logo or platforms.
        const visibleLength = {1:182, 2:98, 3:192, 4:264, 5:124, 6:88, 7:119, 8:211}[id];
        const cut = Math.max(0, n-visibleLength);
        const shade = backdrop.createLinearGradient(...points[cut],...points[n-1]);
        shade.addColorStop(0,'#070b2b00');
        shade.addColorStop(0.12,'#070b2b');
        shade.addColorStop(0.88,'#070b2b');
        shade.addColorStop(1,'#070b2b00');
        for (const size of [55,44,36,26,16]) {
          stroke(backdrop,points,cut,n,size,shade,0.25);
        }
      } else {
        stroke(backdrop,points,0,n,21,'#071449',0.46);
        stroke(backdrop,points,0,n,9,color,0.62);
        stroke(backdrop,points,0,n,2.2,'#dcffff',0.92);
      }
    }
  }

  function pulse(cable, progress, strength) {
    const {points,color} = cable;
    const n = points.length-1;
    const head = progress*n;
    const length = Math.min(164, n*0.60);
    const fade = smooth(0.12,0.42,progress)*(1-smooth(0.95,1.53,progress));
    if (fade <= 0.001) return;
    // A floating ribbon of light, without a bright point racing along the cable.
    for (let j=0; j<18; j++) {
      const t=(j+0.5)/18;
      const envelope=Math.sin(Math.PI*t)**1.35;
      const start=head-length*(j+1)/18;
      const end=head-length*j/18;
      stroke(ctx,points,start,end,18*envelope+2,color,0.22*envelope*fade*strength);
      stroke(ctx,points,start,end,5*envelope+1,'#d5faff',0.62*envelope*fade*strength);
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
      ctx.ellipse(916,524,159,74,0,angle-0.62,angle);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.5;
      ctx.stroke();
      glow(916+Math.cos(angle)*159,524+Math.sin(angle)*74,13+1.8*breathe,color,0.55);
    }
    // Transparent center exposes the original painted emblem and reactor face.
    ctx.save();
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;
    ctx.beginPath();
    ctx.ellipse(916,520,172,92,0,0,tau);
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
