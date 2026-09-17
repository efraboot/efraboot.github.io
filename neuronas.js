/* Red neuronal interactiva. Sin librerías ni servicios externos. */
'use strict';
(() => {
  const canvas = document.getElementById('neural-canvas');
  const trigger = document.getElementById('neural-pulse');
  const surface = document.getElementById('inicio') || canvas;
  if (!canvas || !trigger) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) { trigger.hidden = true; return; }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nodes = [], edges = [], waves = [];
  let seed = 2718, width = 0, height = 0, scale = 1, scaleX = 1, scaleY = 1, frame = 0, last = 0;
  let visible = true, rotation = 0, tilt = 0;
  const pointer = { x: 0, y: 0, active: false, time: 0 };
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  // Malla orgánica continua: cubre el inicio sin siluetas ni grupos aislados.
  function buildNetwork() {
    nodes.length = 0; edges.length = 0; seed = 2718;
    const cols = Math.max(6, Math.ceil(width / 70));
    const rows = Math.max(6, Math.ceil(height / 70));
    for (let row = 0; row <= rows; row++) {
      for (let col = 0; col <= cols; col++) {
        nodes.push({
          x: (col + (random() - .5) * .8) / cols * 2 - 1,
          y: (row + (random() - .5) * .8) / rows * 2 - 1,
          z: (random() - .5) * .35,
          energy: 0, size: .9 + random() * 1.4
        });
      }
    }
    for (let row = 0; row <= rows; row++) {
      for (let col = 0; col <= cols; col++) {
        const i = row * (cols + 1) + col;
        if (col < cols) edges.push([i, i + 1]);
        if (row < rows) edges.push([i, i + cols + 1]);
        if (row < rows && col < cols && random() > .25) {
          edges.push(random() > .5 ? [i, i + cols + 2] : [i + 1, i + cols + 1]);
        }
      }
    }
  }
  function wake() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    scale = Math.min(width, height) * .5;
    scaleX = width * .54;
    scaleY = height * .54;
    buildNetwork();
    if (!pointer.active) { pointer.x = width / 2; pointer.y = height / 2; }
    wake();
  }
  function pulse(x=width/2,y=height/2) {
    if (reduce.matches) {
      nodes.forEach(n => n.energy = .7);
      wake();
      return;
    }
    waves.push({ x, y, start: performance.now() });
    if (waves.length > 5) waves.shift();
    wake();
  }
  function draw(time) {
    frame = 0;
    if (!visible || document.hidden || !width || !height) return;
    const dt = Math.min(last ? (time-last)/1000 : .016, .05); last = time;
    const active = pointer.active && time - pointer.time < 2000;
    const targetRotation = active && !reduce.matches ? (pointer.x/width-.5)*.34 : 0;
    const targetTilt = active && !reduce.matches ? (pointer.y/height-.5)*.12 : 0;
    rotation += (targetRotation-rotation)*.08; tilt += (targetTilt-tilt)*.08;
    ctx.clearRect(0,0,width,height);
    const glow = ctx.createRadialGradient(width/2,height*.46,0,width/2,height*.46,scale*1.1);
    glow.addColorStop(0,'rgba(255,90,31,.055)'); glow.addColorStop(1,'rgba(255,90,31,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    const co=Math.cos(rotation),si=Math.sin(rotation);
    let energized=false;
    for (let i=waves.length-1;i>=0;i--) if(time-waves[i].start>1600)waves.splice(i,1);
    for (const n of nodes) {
      const x=n.x*co-n.z*si, z=n.x*si+n.z*co;
      const perspective=1/(1-z*.2);
      n.px=width/2+x*scaleX*perspective;n.py=height*.5+(n.y+z*tilt)*scaleY*perspective;
      n.depth=(z+.6)/1.2;
      let influence=active ? Math.max(0,1-Math.hypot(n.px-pointer.x,n.py-pointer.y)/Math.max(105,Math.min(width*.15,185))) : 0;
      for(const wave of waves){const elapsed=(time-wave.start)/1000;const distance=Math.hypot(n.px-wave.x,n.py-wave.y);influence=Math.max(influence,Math.max(0,1-Math.abs(distance-elapsed*Math.max(width,height)*.65)/50)*(1-elapsed/1.65));}
      if(reduce.matches)n.energy=active?influence:n.energy;
      else n.energy=Math.max(influence,n.energy-dt*.8);
      if(n.energy>.005)energized=true;
    }
    ctx.lineCap='round';
    for(const [i,j] of edges){const a=nodes[i],b=nodes[j],energy=Math.min(1,(a.energy+b.energy)*.72);const depth=(a.depth+b.depth)/2;
      ctx.beginPath();ctx.moveTo(a.px,a.py);ctx.lineTo(b.px,b.py);
      ctx.strokeStyle=energy>.05?`rgba(255,${Math.round(90+energy*50)},${Math.round(31+energy*45)},${.14+energy*.73})`:`rgba(204,208,216,${.09+depth*.19})`;
      ctx.lineWidth=.45+energy*1.3;ctx.stroke();
    }
    for(const n of nodes){const energy=n.energy;const radius=(n.size*.75+n.depth*.8)*(1+energy*.65);
      if(energy>.06){const halo=ctx.createRadialGradient(n.px,n.py,0,n.px,n.py,9+energy*9);halo.addColorStop(0,`rgba(255,90,31,${energy*.36})`);halo.addColorStop(1,'rgba(255,90,31,0)');ctx.fillStyle=halo;ctx.beginPath();ctx.arc(n.px,n.py,9+energy*9,0,Math.PI*2);ctx.fill();}
      ctx.beginPath();ctx.arc(n.px,n.py,radius,0,Math.PI*2);ctx.fillStyle=energy>.2?`rgba(255,${Math.round(130+energy*100)},${Math.round(75+energy*140)},${.55+energy*.45})`:`rgba(233,235,240,${.25+n.depth*.58})`;ctx.fill();
    }
    if(!reduce.matches && (energized || waves.length || active || Math.abs(rotation-targetRotation)>.001 || Math.abs(tilt-targetTilt)>.001))wake();
  }
  function point(e){const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;pointer.active=true;pointer.time=performance.now();wake();}
  surface.addEventListener('pointermove',point,{passive:true});
  surface.addEventListener('pointerdown',e=>{if(e.target?.closest?.('a,button,input,textarea,select'))return;point(e);pulse(pointer.x,pointer.y);},{passive:true});
  surface.addEventListener('pointerleave',()=>{pointer.active=false;if(reduce.matches)nodes.forEach(n=>n.energy=0);wake();});
  surface.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')pointer.active=false;});
  surface.addEventListener('pointercancel',()=>{pointer.active=false;wake();});
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(e.key))return;
    e.preventDefault();
    if(e.key===' '||e.key==='Enter'){pulse(pointer.x,pointer.y);return;}
    pointer.x=Math.max(0,Math.min(width,pointer.x+(e.key==='ArrowRight'?30:e.key==='ArrowLeft'?-30:0)));
    pointer.y=Math.max(0,Math.min(height,pointer.y+(e.key==='ArrowDown'?30:e.key==='ArrowUp'?-30:0)));
    pointer.active=true;pointer.time=performance.now();wake();
  });
  canvas.addEventListener('blur',()=>{pointer.active=false;if(reduce.matches)nodes.forEach(n=>n.energy=0);wake();});
  trigger.addEventListener('click',()=>pulse());
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else wake();});
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible){cancelAnimationFrame(frame);frame=0;}else wake();}).observe(canvas);
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
  reduce.addEventListener('change',()=>{waves.length=0;nodes.forEach(n=>n.energy=0);rotation=0;tilt=0;wake();});
  if(window.matchMedia('(pointer: coarse)').matches)document.getElementById('neural-hint').textContent='Toca la red. Enciende una idea.';
  resize();
})();
