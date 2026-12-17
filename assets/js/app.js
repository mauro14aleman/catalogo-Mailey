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
 document.querySelectorAll("#detail .detail-image").forEach(image=>{image.setAttribute("tabindex","0");image.setAttribute("role","button");image.setAttribute("aria-label","Ampliar fotografía: "+p.name);image.addEventListener("click",()=>openImageZoom(image.src,image.alt));image.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();openImageZoom(image.src,image.alt)}})});
 document.getElementById("modal").classList.remove("hidden");document.body.classList.add("modal-open");
}
function closeProduct(){document.getElementById("modal").classList.add("hidden");document.body.classList.remove("modal-open")}
document.getElementById("filters").onclick=e=>{if(e.target.dataset.cat){category=e.target.dataset.cat;document.querySelectorAll("#filters button").forEach(b=>b.classList.toggle("active",b===e.target));render()}};
search.oninput=render;
document.getElementById("close").onclick=closeProduct;
document.getElementById("modal").onclick=e=>{if(e.target.id==="modal")closeProduct()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const viewer=document.getElementById("mailey-image-zoom");if(viewer&&!viewer.classList.contains("hidden"))closeImageZoom();else closeProduct()}});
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


// Visor de fotografía MAILEY: ampliación, desplazamiento y gestos táctiles.
function openImageZoom(src, alt){
 let viewer=document.getElementById("mailey-image-zoom");
 if(!viewer){
  viewer=document.createElement("div");viewer.id="mailey-image-zoom";viewer.className="image-zoom hidden";
  viewer.innerHTML='<button class="zoom-close" type="button" aria-label="Cerrar ampliación">×</button><button class="zoom-control zoom-out" type="button" aria-label="Alejar">−</button><button class="zoom-control zoom-in" type="button" aria-label="Acercar">+</button><span class="zoom-hint">Pellizca para ampliar · Arrastra para explorar</span><img class="zoom-photo" alt="">';
  document.body.appendChild(viewer);
  viewer.querySelector(".zoom-close").addEventListener("click",closeImageZoom);
  viewer.addEventListener("click",event=>{if(event.target===viewer)closeImageZoom()});
  viewer.querySelector(".zoom-in").addEventListener("click",()=>setZoom(zoomScale+0.5));
  viewer.querySelector(".zoom-out").addEventListener("click",()=>setZoom(zoomScale-0.5));
 }
 const photo=viewer.querySelector(".zoom-photo");
 photo.src=src;photo.alt=alt||"Fotografía ampliada del producto";
 viewer.classList.remove("hidden");zoomScale=1;zoomX=0;zoomY=0;zoomPointers.clear();applyZoom();
}
let zoomScale=1,zoomX=0,zoomY=0,zoomPointers=new Map(),zoomStartDistance=0,zoomStartScale=1,zoomStartMid=null,zoomStartOffset=null;
function setZoom(value){zoomScale=Math.max(1,Math.min(4,value));if(zoomScale===1){zoomX=0;zoomY=0}applyZoom()}
function applyZoom(){const photo=document.querySelector("#mailey-image-zoom .zoom-photo");if(photo)photo.style.transform="translate("+zoomX+"px,"+zoomY+"px) scale("+zoomScale+")"}
function closeImageZoom(){const viewer=document.getElementById("mailey-image-zoom");if(viewer)viewer.classList.add("hidden");zoomPointers.clear()}
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeImageZoom()});
document.addEventListener("wheel",event=>{const viewer=document.getElementById("mailey-image-zoom");if(!viewer||viewer.classList.contains("hidden"))return;if(event.target.closest("#mailey-image-zoom")){event.preventDefault();setZoom(zoomScale+(event.deltaY<0?.2:-.2))}},{passive:false});
document.addEventListener("pointerdown",event=>{const viewer=event.target.closest("#mailey-image-zoom");if(!viewer||viewer.classList.contains("hidden")||!event.target.classList.contains("zoom-photo"))return;event.target.setPointerCapture(event.pointerId);zoomPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(zoomPointers.size===1)zoomStartOffset={x:zoomX,y:zoomY,pointerX:event.clientX,pointerY:event.clientY};if(zoomPointers.size===2){const pts=[...zoomPointers.values()];zoomStartDistance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);zoomStartScale=zoomScale}});
document.addEventListener("pointermove",event=>{if(!zoomPointers.has(event.pointerId))return;zoomPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(zoomPointers.size===1&&zoomScale>1&&zoomStartOffset){zoomX=zoomStartOffset.x+event.clientX-zoomStartOffset.pointerX;zoomY=zoomStartOffset.y+event.clientY-zoomStartOffset.pointerY;applyZoom()}else if(zoomPointers.size===2){const pts=[...zoomPointers.values()],distance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);setZoom(zoomStartScale*distance/Math.max(1,zoomStartDistance))}});
["pointerup","pointercancel"].forEach(type=>document.addEventListener(type,event=>{zoomPointers.delete(event.pointerId);if(zoomPointers.size===0)zoomStartOffset=null}));
