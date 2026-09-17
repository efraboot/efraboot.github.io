'use strict';
(() => {
  let draft=JSON.parse(JSON.stringify(window.EC_CONTENT));let dirty=false;
  const schemas={
    profile:{title:'Tu presentación',fields:{whatsapp:'WhatsApp con código de país, solo números',portrait:'Ruta o URL de tu retrato',intro:'Texto de apertura',location:'Ubicación',bio:'Biografía',bioExtra:'Experiencia y enfoque'}},
    products:{title:'Recursos de la tienda',fields:{name:'Nombre',category:'Categoría',price:'Precio visible',description:'Descripción',style:'Estilo: titles, sounds, luts o prompts',cover:'Portada propia: ruta o URL (opcional)',coverPosition:'Recorte del díptico: left, right o vacío para imagen completa',coverAlt:'Descripción de la portada',benefits:'Beneficios (uno por línea)',detail:'Detalle del recurso',detailsLabel:'Texto para desplegar detalles',url:'Enlace directo (dejar vacío para WhatsApp)',button:'Texto del botón',message:'Mensaje para WhatsApp'}},
    services:{title:'Servicios',fields:{name:'Nombre del servicio',description:'Descripción'}},
    videos:{title:'Videoclips de YouTube',fields:{id:'ID de YouTube (11 caracteres)',title:'Título',artist:'Artista o proyecto',image:'Ruta o URL de miniatura'}},
    reels:{title:'Reels de Instagram',fields:{id:'ID del reel',title:'Título',category:'Categoría'}},
    driveWork:{title:'Más trabajos en Drive',fields:{title:'Nombre del proyecto',url:'Enlace'}},
    photos:{title:'Fotografías dentro de la web',fields:{src:'Ruta o URL de la imagen',alt:'Descripción de la imagen para accesibilidad',caption:'Pie de foto (opcional)',url:'Enlace a galería (opcional)'}},
    galleries:{title:'Galerías de fotografía',fields:{title:'Nombre de la galería',category:'Descripción breve',url:'Enlace'}},
    music:{title:'Música en Spotify',fields:{id:'ID de Spotify',type:'Tipo: album o track',title:'Título',cover:'Ruta o URL de portada'}},
    socials:{title:'Redes sociales',fields:{title:'Nombre de la red',url:'Enlace'}}
  };
  const longFields=['intro','bio','bioExtra','description','message','benefits','detail'];
  const status=document.getElementById('status');
  function changed(){dirty=true;status.textContent='Tienes cambios sin descargar. Pulsa «Descargar contenido.js» para guardarlos.';}
  function makeFields(section,item,index){const box=document.createElement('fieldset');const fields=document.createElement('div');fields.className='fields';
    for(const [key,labelText]of Object.entries(schemas[section].fields)){const label=document.createElement('label');label.className='field';label.textContent=labelText;const input=document.createElement(longFields.includes(key)?'textarea':'input');if(input.tagName==='INPUT')input.type='text';input.value=item[key]||'';input.addEventListener('input',()=>{item[key]=input.value;changed();});label.append(input);fields.append(label);}
    box.append(fields);
    if(index!==null){const remove=document.createElement('button');remove.className='remove';remove.type='button';remove.textContent='Eliminar este elemento';remove.addEventListener('click',()=>{if(!confirm('¿Eliminar este elemento del archivo que estás editando?'))return;draft[section].splice(index,1);changed();render(section);});box.append(remove);}
    return box;
  }
  function render(openSection='profile'){const forms=document.getElementById('forms');forms.replaceChildren();for(const [key,schema]of Object.entries(schemas)){const details=document.createElement('details');details.open=key===openSection;const summary=document.createElement('summary');summary.textContent=schema.title+(Array.isArray(draft[key])?' ('+draft[key].length+')':'');details.append(summary);if(key==='profile')details.append(makeFields(key,draft[key],null));else{draft[key].forEach((item,i)=>details.append(makeFields(key,item,i)));const add=document.createElement('button');add.className='add';add.textContent='Añadir elemento';add.addEventListener('click',()=>{const item=Object.fromEntries(Object.keys(schema.fields).map(k=>[k,'']));if(key==='music')item.type='album';if(key==='products'){item.style='titles';item.button='Comprar en Hotmart';}draft[key].push(item);changed();render(key);});details.append(add);}forms.append(details);}}
  function download(){if(!/^\d{8,15}$/.test(draft.profile.whatsapp)){status.textContent='Revisa el WhatsApp: debe tener entre 8 y 15 dígitos, incluido el código de país.';return;}const output='// Contenido de la web de Efraín Cabrera. Editado con editor.html.\nwindow.EC_CONTENT = '+JSON.stringify(draft,null,2)+';\n';const url=URL.createObjectURL(new Blob([output],{type:'text/javascript;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='contenido.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);dirty=false;status.textContent='Archivo descargado. Reemplaza contenido.js en tu carpeta y súbelo a GitHub para publicar los cambios.';}
  document.getElementById('export').addEventListener('click',download);document.getElementById('export-bottom').addEventListener('click',download);
  document.getElementById('import').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const raw=await file.text();const begin=raw.indexOf('{'),end=raw.lastIndexOf('}');const data=JSON.parse(raw.slice(begin,end+1));if(!data.profile||typeof data.profile!=='object'||Array.isArray(data.profile))throw new Error('Falta el perfil.');for(const key of Object.keys(schemas).filter(k=>k!=='profile'))if(!Array.isArray(data[key]))throw new Error('Falta la sección '+key);draft=data;render();changed();status.textContent='Archivo importado. Puedes editarlo y descargar la versión actualizada.';}catch(err){status.textContent='No pude importar el archivo: '+err.message;}e.target.value='';});
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});render();
})();
