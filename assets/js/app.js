const fallbackProducts=window.MAILEY_PRODUCTS||[];
const grid=document.getElementById("products"),search=document.getElementById("search");
let products=[...fallbackProducts],category="Todos";
const money=n=>"C$ "+Number(n).toFixed(2);
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function normalizeProduct(p){return {...p,id:p.id??p.code,image:p.image_url||p.image,gallery:p.gallery||[],availability:p.availability||"Disponible"}}
async function loadLiveProducts(){
 const cfg=window.MAILEY_SUPABASE||{};
 if(!cfg.url||!cfg.anonKey||!window.supabase)return;
 try{
  const client=window.supabase.createClient(cfg.url,cfg.anonKey);
  const {data,error}=await client.from("catalog_products").select("*").order("created_at",{ascending:false});
  if(error)throw error;
  if(Array.isArray(data))products=data.map(normalizeProduct);
 }catch(error){console.warn("MAILEY: se mantiene el catálogo local.",error.message)}
}
function render(){
 const q=(search.value||"").toLowerCase();
 const list=products.filter(p=>(category==="Todos"||p.category===category)&&(!q||[p.name,p.detail,p.category,p.code].join(" ").toLowerCase().includes(q)));
 grid.innerHTML=list.map(p=>'<article class="product" data-id="'+escapeHtml(p.id)+'"><div class="photo"><img src="'+encodeURI(p.image||"")+'" alt="'+escapeHtml(p.name)+'" loading="lazy"></div><div class="meta"><div class="cat">'+escapeHtml(p.category)+'</div><div class="name">'+escapeHtml(p.name)+'</div><div class="price">'+(p.price===null||p.price===undefined?"Solo por encargo":money(p.price))+'</div></div></article>').join("");
 document.getElementById("count").textContent=list.length+" productos";
 grid.querySelectorAll(".product").forEach(el=>el.onclick=()=>openProduct(products.find(p=>String(p.id)===el.dataset.id)));
}
function openProduct(p){
 if(!p)return;
 const price=p.price===null||p.price===undefined?"Solo por encargo":money(p.price);
 const message=encodeURIComponent("Hola, MAILEY. ❤️ Estoy interesado/a en este producto:\n- Producto: "+p.name+"\n- Código: "+(p.code||"Consultar")+"\n- Precio: "+price+"\n¿Podrían brindarme más información para realizar mi compra?");
 const photos=p.gallery&&p.gallery.length?p.gallery:[p.image];
 document.getElementById("detail").innerHTML='<div class="detail-gallery">'+photos.filter(Boolean).map(src=>'<img class="detail-image" src="'+encodeURI(src)+'" alt="'+escapeHtml(p.name)+'">').join("")+'</div><div class="detail-info"><p class="eyebrow">DETALLES MAILEY</p><p class="cat">'+escapeHtml(p.category)+' · '+escapeHtml(p.code||"")+'</p><h2>'+escapeHtml(p.name)+'</h2><p class="detail-description">'+escapeHtml(p.detail)+'. '+escapeHtml(p.description)+'</p><p class="availability">Disponibilidad: '+escapeHtml(p.availability)+'</p><p class="detail-price">'+price+'</p><a class="btn btn-gold whatsapp-btn" target="_blank" rel="noopener" href="https://wa.me/50586654750?text='+message+'">Consultar este producto por WhatsApp ↗</a></div>';
 document.querySelectorAll("#detail .detail-image").forEach(image=>{
  image.setAttribute("tabindex","0");
  image.setAttribute("role","button");
  image.setAttribute("aria-label","Ampliar fotografía: "+p.name);
  image.addEventListener("click",()=>openMaileyZoom(image.src,image.alt));
  image.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();openMaileyZoom(image.src,image.alt)}});
 });
 document.getElementById("modal").classList.remove("hidden");document.body.classList.add("modal-open");
}
function closeProduct(){document.getElementById("modal").classList.add("hidden");document.body.classList.remove("modal-open")}
document.getElementById("filters").onclick=e=>{if(e.target.dataset.cat){category=e.target.dataset.cat;document.querySelectorAll("#filters button").forEach(b=>b.classList.toggle("active",b===e.target));render()}};
search.oninput=render;
document.getElementById("close").onclick=closeProduct;
document.getElementById("modal").onclick=e=>{if(e.target.id==="modal")closeProduct()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const zoom=document.getElementById("mailey-image-zoom");if(zoom&&!zoom.classList.contains("hidden"))closeMaileyZoom();else closeProduct()}});
document.getElementById("menu").onclick=()=>{const nav=document.getElementById("nav");nav.classList.toggle("open");document.getElementById("menu").setAttribute("aria-expanded",String(nav.classList.contains("open")))};
document.getElementById("year").textContent=new Date().getFullYear();

// Reproduce la música tras cualquier interacción real con la página.
 // Se mantienen los intentos hasta que el navegador acepte iniciar el audio.
const maileyAudio=document.getElementById("mailey-audio");
if(maileyAudio){
 maileyAudio.loop=true;
 maileyAudio.volume=0.35;
 let maileyAudioStarting=false;
 const maileyAudioEvents=["pointerdown","touchstart","click","keydown"];
 const removeMaileyAudioListeners=()=>{
  maileyAudioEvents.forEach(type=>document.removeEventListener(type,startMaileyAudio));
 };
 const startMaileyAudio=event=>{
  if(event&&!event.isTrusted)return;
  if(!maileyAudio.paused||maileyAudioStarting)return;
  maileyAudioStarting=true;
  maileyAudio.muted=false;
  const playback=maileyAudio.play();
  if(playback&&typeof playback.then==="function"){
   playback.then(()=>{
    maileyAudioStarting=false;
    removeMaileyAudioListeners();
   }).catch(error=>{
    maileyAudioStarting=false;
    console.info("MAILEY: el navegador aún no permite reproducir el audio.",error);
   });
  }else{
   maileyAudioStarting=false;
   removeMaileyAudioListeners();
  }
 };
 maileyAudioEvents.forEach(type=>{
  document.addEventListener(type,startMaileyAudio,{passive:true});
 });
}

render();loadLiveProducts().then(render);


// Visor de fotografía ampliada MAILEY
let maileyZoomScale=1,maileyZoomX=0,maileyZoomY=0;
const maileyZoomPointers=new Map();
let maileyZoomStartDistance=0,maileyZoomStartScale=1,maileyZoomPanStart=null;
function ensureMaileyZoom(){
 let viewer=document.getElementById("mailey-image-zoom");
 if(viewer)return viewer;
 viewer=document.createElement("div");
 viewer.id="mailey-image-zoom";viewer.className="image-zoom hidden";
 viewer.innerHTML='<button class="zoom-close" type="button" aria-label="Cerrar ampliación">×</button><button class="zoom-control zoom-out" type="button" aria-label="Alejar">−</button><button class="zoom-control zoom-in" type="button" aria-label="Acercar">+</button><span class="zoom-hint">Pellizca para ampliar · Arrastra para explorar</span><img class="zoom-photo" alt="">';
 document.body.appendChild(viewer);
 viewer.querySelector(".zoom-close").addEventListener("click",closeMaileyZoom);
 viewer.querySelector(".zoom-in").addEventListener("click",()=>setMaileyZoom(maileyZoomScale+.5));
 viewer.querySelector(".zoom-out").addEventListener("click",()=>setMaileyZoom(maileyZoomScale-.5));
 viewer.addEventListener("click",event=>{if(event.target===viewer)closeMaileyZoom()});
 return viewer;
}
function openMaileyZoom(src,alt){
 const viewer=ensureMaileyZoom(),photo=viewer.querySelector(".zoom-photo");
 photo.src=src;photo.alt=alt||"Fotografía ampliada del producto";
 maileyZoomScale=1;maileyZoomX=0;maileyZoomY=0;maileyZoomPointers.clear();
 viewer.classList.remove("hidden");applyMaileyZoom();
}
function closeMaileyZoom(){const viewer=document.getElementById("mailey-image-zoom");if(viewer)viewer.classList.add("hidden");maileyZoomPointers.clear()}
function setMaileyZoom(value){maileyZoomScale=Math.max(1,Math.min(4,value));if(maileyZoomScale===1){maileyZoomX=0;maileyZoomY=0}applyMaileyZoom()}
function applyMaileyZoom(){const photo=document.querySelector("#mailey-image-zoom .zoom-photo");if(photo)photo.style.transform="translate("+maileyZoomX+"px,"+maileyZoomY+"px) scale("+maileyZoomScale+")"}
document.addEventListener("wheel",event=>{const viewer=document.getElementById("mailey-image-zoom");if(!viewer||viewer.classList.contains("hidden")||!event.target.closest("#mailey-image-zoom"))return;event.preventDefault();setMaileyZoom(maileyZoomScale+(event.deltaY<0?.2:-.2))},{passive:false});
document.addEventListener("pointerdown",event=>{
 if(!event.target.matches("#mailey-image-zoom .zoom-photo"))return;
 event.target.setPointerCapture(event.pointerId);
 maileyZoomPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
 if(maileyZoomPointers.size===1)maileyZoomPanStart={x:maileyZoomX,y:maileyZoomY,pointerX:event.clientX,pointerY:event.clientY};
 if(maileyZoomPointers.size===2){const points=[...maileyZoomPointers.values()];maileyZoomStartDistance=Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);maileyZoomStartScale=maileyZoomScale}
});
document.addEventListener("pointermove",event=>{
 if(!maileyZoomPointers.has(event.pointerId))return;
 maileyZoomPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
 if(maileyZoomPointers.size===1&&maileyZoomScale>1&&maileyZoomPanStart){maileyZoomX=maileyZoomPanStart.x+event.clientX-maileyZoomPanStart.pointerX;maileyZoomY=maileyZoomPanStart.y+event.clientY-maileyZoomPanStart.pointerY;applyMaileyZoom()}
 if(maileyZoomPointers.size===2){const points=[...maileyZoomPointers.values()],distance=Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);setMaileyZoom(maileyZoomStartScale*distance/Math.max(1,maileyZoomStartDistance))}
});
["pointerup","pointercancel"].forEach(type=>document.addEventListener(type,event=>{maileyZoomPointers.delete(event.pointerId);if(!maileyZoomPointers.size)maileyZoomPanStart=null}));
