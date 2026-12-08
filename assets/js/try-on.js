const fallback=window.MAILEY_PRODUCTS||[];
const $=id=>document.getElementById(id);
let products=fallback.map(normalize),mode="Moda",selected=null,photoUrl=null;
function normalize(p){return {...p,image:p.image_url||p.image,availability:p.availability||"Disponible"}}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function productMode(p){const c=String(p.category||"").toLowerCase();return mode==="Moda"?c==="moda":["pulseras","anillos","aretes","cadenas"].includes(c)}
function renderProducts(){
 const q=$("productSearch").value.trim().toLowerCase();
 const list=products.filter(p=>productMode(p)&&String(p.availability||"Disponible").toLowerCase()==="disponible"&&(!q||[p.name,p.detail,p.category,p.code].join(" ").toLowerCase().includes(q)));
 $("productCount").textContent=list.length+" piezas disponibles para explorar";
 $("tryonProducts").innerHTML=list.map(p=>'<button type="button" class="tryon-product '+(selected&&String(selected.id)===String(p.id)?"active":"")+'" data-id="'+esc(p.id)+'"><img src="'+esc(p.image||"")+'" alt="'+esc(p.name)+'" loading="lazy"><strong>'+esc(p.name)+'</strong><small>'+esc(p.code||p.category||"MAILEY")+'</small></button>').join("")||'<p class="tryon-empty">No encontramos piezas en esta categoría. Prueba otra búsqueda.</p>';
 $("tryonProducts").querySelectorAll("[data-id]").forEach(b=>b.addEventListener("click",()=>{selected=products.find(p=>String(p.id)===b.dataset.id)||null;renderProducts();renderSelected()}));
}
function renderSelected(){
 $("selectedProduct").innerHTML=selected?'<strong>Seleccionado:</strong> '+esc(selected.name)+' · '+esc(selected.code||selected.category):"Selecciona un producto para continuar.";
 $("tryonMessage").textContent=selected&&photoUrl?"Pieza y fotografía listas. El motor de prueba virtual se integrará en la siguiente fase.":selected?"Pieza seleccionada. Ahora carga tu fotografía.":photoUrl?"Fotografía preparada. Ahora elige una pieza de MAILEY.":"Selecciona una pieza y carga tu fotografía para preparar tu experiencia.";
}
async function loadProducts(){
 const cfg=window.MAILEY_SUPABASE||{};
 if(cfg.url&&cfg.anonKey&&window.supabase){
  try{const client=window.supabase.createClient(cfg.url,cfg.anonKey);const {data,error}=await client.from("catalog_products").select("id,code,category,name,detail,price,image_url,gallery,description,availability,created_at").order("created_at",{ascending:false});if(!error&&Array.isArray(data)&&data.length)products=data.map(normalize)}catch(e){console.warn("MAILEY AI: se usa el catálogo local.",e.message)}
 }
 const requested=new URLSearchParams(window.location.search).get("product");
 if(requested){selected=products.find(p=>String(p.id)===String(requested))||null;if(selected){mode=String(selected.category||"").toLowerCase()==="moda"?"Moda":"Joyería";document.querySelectorAll(".tryon-tab").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));$("photoGuidance").textContent=mode==="Moda"?"Para ropa, utiliza una foto de cuerpo completo, de frente, con buena iluminación y prendas ajustadas o sencillas.":"Para joyería, utiliza una foto nítida y cercana de la zona donde llevarás la pieza: orejas, cuello, muñeca o mano.";}}
 renderProducts();renderSelected();
}
document.querySelectorAll(".tryon-tab").forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.mode;document.querySelectorAll(".tryon-tab").forEach(x=>x.classList.toggle("active",x===b));$("photoGuidance").textContent=mode==="Moda"?"Para ropa, utiliza una foto de cuerpo completo, de frente, con buena iluminación y prendas ajustadas o sencillas.":"Para joyería, utiliza una foto nítida y cercana de la zona donde llevarás la pieza: orejas, cuello, muñeca o mano.";selected=null;renderProducts();renderSelected()}));
$("productSearch").addEventListener("input",renderProducts);
$("personPhoto").addEventListener("change",e=>{
 const file=e.target.files&&e.target.files[0];if(!file)return;
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)){ $("tryonMessage").textContent="Formato no válido. Utiliza JPG, PNG o WebP.";e.target.value="";return}
 if(file.size>10*1024*1024){$("tryonMessage").textContent="La fotografía supera los 10 MB. Elige una imagen más ligera.";e.target.value="";return}
 if(photoUrl)URL.revokeObjectURL(photoUrl);
 photoUrl=URL.createObjectURL(file);$("photoPreview").src=photoUrl;$("photoPreviewWrap").classList.remove("hidden");$("tryonMessage").textContent="Fotografía cargada y previsualizada localmente.";renderSelected();
});
$("removePhoto").addEventListener("click",()=>{if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl=null;$("photoPreview").removeAttribute("src");$("photoPreviewWrap").classList.add("hidden");$("personPhoto").value="";renderSelected()});
$("photoConsent").addEventListener("change",renderSelected);
$("year").textContent=new Date().getFullYear();
loadProducts();
