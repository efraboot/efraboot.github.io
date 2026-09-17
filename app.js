'use strict';
(() => {
  const c = window.EC_CONTENT;
  if (!c) return;
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const safeUrl = (value) => { const s=String(value||'').trim(); if ((/^(https?:\/\/|assets\/)/i.test(s) && !/[<>"']/.test(s)) || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)) return s; return ''; };
  const external = 'target="_blank" rel="noopener noreferrer"';
  const wa = (message) => 'https://wa.me/' + String(c.profile.whatsapp).replace(/\D/g,'') + '?text=' + encodeURIComponent(message);
  const link = (url,title,cls='') => `<a class="${cls}" href="${esc(safeUrl(url))}" ${external}>${esc(title)} ↗</a>`;
  function wireWhatsApp(root=document) { root.querySelectorAll('[data-wa]').forEach(a=> {a.href=wa(a.dataset.wa);a.target='_blank';a.rel='noopener noreferrer';}); }
  $('hero-intro').textContent=c.profile.intro; $('location').textContent=c.profile.location;
  $('bio').textContent=c.profile.bio; $('bio-extra').textContent=c.profile.bioExtra;
  if(safeUrl(c.profile.portrait)) $('portrait').src=safeUrl(c.profile.portrait);
  $('year').textContent=new Date().getFullYear();
  $('services').innerHTML=c.services.map((s,i)=>`<article class="service"><span class="number">${String(i+1).padStart(2,'0')}</span><h3>${esc(s.name)}</h3><p>${esc(s.description)}</p><a data-wa="${esc('Hola, Efraín. Quiero cotizar el servicio de '+s.name+'. Mi proyecto es: ')}">Cotizar ↗<span class="sr-only"></span></a></article>`).join('');
  const art = {titles:['TÍTULOS','Premiere Pro'],sounds:['SONIDOS','Edición de video'],prompts:['PROMPTS_','Inteligencia artificial']};
  $('products').innerHTML=c.products.map(p=>{
    const a=art[p.style]||[p.name,p.category];
    const url=p.url?safeUrl(p.url):wa(p.message||'Hola, Efraín. Me interesa '+p.name);
    const style=['titles','sounds','prompts','luts'].includes(p.style)?p.style:'titles';
    const cover=p.cover&&safeUrl(p.cover);
    const split=p.coverPosition==='left'?' split-art split-left':p.coverPosition==='right'?' split-art split-right':'';
    const features=String(p.benefits||'').split('\n').filter(Boolean);
    return `<article class="product"><div class="product-art ${style}${split}" ${cover?'':'aria-hidden="true"'}>${cover?`<img src="${esc(cover)}" alt="${esc(p.coverAlt||p.name)}" loading="lazy">`:`<span class="art-top">EC / Recursos para crear</span><span class="art-word">${esc(a[0])}</span><span class="art-bottom">${esc(a[1])}</span>`}</div><div class="product-top"><h3>${esc(p.name)}</h3><span class="price">${esc(p.price)}</span></div><p>${esc(p.description)}</p>${features.length?`<ul class="product-benefits">${features.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${p.detail?`<details class="product-details"><summary>${esc(p.detailsLabel||'Ver detalles')} <span aria-hidden="true">＋</span></summary><p>${esc(p.detail)}</p></details>`:''}<a class="button dark" href="${esc(url)}" ${external}>${esc(p.button)} ↗</a></article>`;
  }).join('');
  function videoCard(v) {return `<article class="video-card"><button class="video-poster" data-video="${esc(v.id)}" aria-label="Reproducir ${esc(v.title)} de ${esc(v.artist)}"><img src="${esc(safeUrl(v.image))}" alt="Miniatura de ${esc(v.title)}" loading="lazy" width="480" height="360"><span class="play" aria-hidden="true">▶</span></button><div class="video-meta"><div><h3>${esc(v.title)}</h3><p>${esc(v.artist)}</p></div><a href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" ${external} aria-label="Abrir ${esc(v.title)} en YouTube">↗</a></div></article>`;}
  $('videos').innerHTML=c.videos.slice(0,3).map(videoCard).join('');
  $('other-videos').innerHTML=c.videos.slice(3).map(videoCard).join('');
  if(c.videos.length<=3) document.querySelector('.more-videos').hidden=true;
  const dialog=$('video-dialog');
  document.querySelectorAll('[data-video]').forEach(b=>b.addEventListener('click',()=>{
    const v=c.videos.find(v=>v.id===b.dataset.video); if(!v||!/^[\w-]{11}$/.test(v.id))return;
    $('dialog-title').textContent=v.title+' / '+v.artist;
    $('video-original').href='https://www.youtube.com/watch?v='+v.id;
    $('video-frame').innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    dialog.showModal();
  }));
  $('close-dialog').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{$('video-frame').replaceChildren();});
  dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  $('reels').innerHTML=c.reels.map((r,i)=>`<article class="reel-card"><span class="eyebrow">Instagram / ${String(i+1).padStart(2,'0')}</span><h4>${esc(r.title)}</h4><p>${esc(r.category)}</p><button class="reel-load" data-reel="${esc(r.id)}" aria-label="Cargar video ${esc(r.title)}">Ver aquí ▶</button><div class="reel-embed"></div>${link('https://www.instagram.com/reel/'+encodeURIComponent(r.id)+'/', 'Abrir en Instagram')}</article>`).join('');
  document.querySelectorAll('[data-reel]').forEach(b=>b.addEventListener('click',()=>{if(!/^[\w-]+$/.test(b.dataset.reel))return;b.nextElementSibling.innerHTML=`<iframe src="https://www.instagram.com/reel/${b.dataset.reel}/embed/" title="${esc(b.getAttribute('aria-label'))}" loading="lazy" allow="encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;b.remove();}));
  $('drive-work').innerHTML=c.driveWork.map(x=>link(x.url,x.title)).join('');
  $('galleries').innerHTML=c.galleries.map((g,i)=>`<a class="gallery-link" href="${esc(safeUrl(g.url))}" ${external}><span class="count">${String(i+1).padStart(2,'0')}</span><span class="gallery-text"><strong>${esc(g.title)}</strong><small>${esc(g.category)}</small></span><span class="arrow" aria-hidden="true">↗</span></a>`).join('');
  $('photos').innerHTML=(c.photos||[]).map(p=>`<figure>${p.url?`<a href="${esc(safeUrl(p.url))}" ${external}>`:''}<img src="${esc(safeUrl(p.src))}" alt="${esc(p.alt)}" loading="lazy">${p.url?'</a>':''}${p.caption?`<figcaption>${esc(p.caption)}</figcaption>`:''}</figure>`).join('');
  $('socials').innerHTML=c.socials.map(s=>link(s.url,s.title)).join('');
  $('releases').innerHTML=c.music.map((m,i)=>`<button class="release" data-music="${i}" aria-pressed="false" aria-label="Seleccionar ${esc(m.title)}"><img src="${esc(safeUrl(m.cover))}" alt="" loading="lazy" width="52" height="52"><span class="release-title">${esc(m.title)}</span><span class="release-index">${String(i+1).padStart(2,'0')}</span></button>`).join('');
  function selectMusic(i){const m=c.music[i];if(!m||!/^[a-zA-Z0-9]+$/.test(m.id))return;const type=m.type==='track'?'track':'album';const url='https://open.spotify.com/'+type+'/'+m.id;
    document.querySelectorAll('[data-music]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.music)===i)));
    $('music-player').innerHTML=`<img class="music-cover" src="${esc(safeUrl(m.cover))}" alt="Portada de ${esc(m.title)}" width="310" height="310" loading="lazy"><p class="eyebrow">${type==='track'?'Canción':'Lanzamiento'} / Spotify</p><h3>${esc(m.title)}</h3><div class="music-actions"><button class="listen">Escuchar aquí ▶</button>${link(url,'Visitar en Spotify','text-link')}</div><div class="spotify-slot"></div>`;
    $('music-player').querySelector('.listen').addEventListener('click',e=>{const slot=$('music-player').querySelector('.spotify-slot');slot.innerHTML=`<iframe class="spotify-frame" src="https://open.spotify.com/embed/${type}/${m.id}?theme=0" title="Escuchar ${esc(m.title)} en Spotify" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;e.currentTarget.remove();});
  }
  document.querySelectorAll('[data-music]').forEach(b=>b.addEventListener('click',()=>selectMusic(Number(b.dataset.music))));
  if(c.music.length) selectMusic(0);
  const menu=document.querySelector('.menu-toggle');const nav=$('navigation');
  function closeMenu(){menu.setAttribute('aria-expanded','false');nav.classList.remove('is-open');}
  menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();}});
  wireWhatsApp();
})();
