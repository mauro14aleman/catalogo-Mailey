(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const fallback = window.MAILEY_PRODUCTS || [];
  const state = { products:fallback.map(normalize), mode:"Moda", selected:null, photo:null, photoUrl:null, productImage:null, imageRequest:0, consent:false, blend:"source-over", x:.5, y:.55, scale:.3, rotation:0, opacity:1, dragging:false, pointer:null, baseWidth:0, baseHeight:0 };
  const canvas = $("tryonCanvas");
  const ctx = canvas.getContext("2d");
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function normalize(p){ const gallery=Array.isArray(p.gallery)?p.gallery:[]; return {...p, image:p.image_url || p.image || gallery.find(Boolean) || "", tryonImage:p.tryon_image_url || p.tryon_image || "", availability:p.availability || "Disponible"}; }
  function isJewelry(p){ return ["pulseras","anillos","aretes","cadenas"].includes(String(p.category||"").toLowerCase()); }
  function isFashion(p){ return String(p.category||"").toLowerCase()==="moda"; }
  function currentCategory(){ return String(state.selected?.category||"").toLowerCase(); }
  function guidance(){
    const c=currentCategory();
    if(c==="moda") return "Para pantalones, palazzos y blusas, utiliza una fotografía de cuerpo completo, de frente y con buena iluminación.";
    if(c==="pulseras") return "Para pulseras, utiliza una fotografía cercana de la muñeca y la mano donde quieras colocar la pieza.";
    if(c==="aretes") return "Para aretes, utiliza una fotografía nítida del rostro, preferiblemente de frente o ligeramente de lado, con las orejas visibles.";
    if(c==="cadenas") return "Para cadenas, utiliza una fotografía del rostro, cuello y parte superior del pecho, con buena iluminación.";
    if(c==="anillos") return "Para anillos, utiliza una fotografía cercana de la mano y los dedos.";
    return state.mode==="Moda" ? "Para ropa, utiliza una fotografía de cuerpo completo, de frente y con buena iluminación." : "Para joyería, utiliza una fotografía cercana de la zona donde llevarás la pieza.";
  }
  function productMode(p){ return state.mode==="Moda" ? isFashion(p) : isJewelry(p); }
  function setMessage(text){ $("tryonMessage").textContent=text; }
  function renderProducts(){
    const query=$("productSearch").value.trim().toLowerCase();
    const list=state.products.filter(p=>productMode(p)&&String(p.availability||"Disponible").toLowerCase()==="disponible"&&(!query||[p.name,p.detail,p.category,p.code].join(" ").toLowerCase().includes(query)));
    $("productCount").textContent=list.length+" piezas disponibles para explorar";
    $("tryonProducts").innerHTML=list.map(p=>'<button type="button" class="tryon-product '+(state.selected&&String(state.selected.id)===String(p.id)?"active":"")+'" data-id="'+esc(p.id)+'"><img src="'+esc(p.image||"")+'" alt="'+esc(p.name)+'" loading="lazy"><strong>'+esc(p.name)+'</strong><small>'+esc(p.code||p.category||"MAILEY")+'</small></button>').join("")||'<p class="tryon-empty">No encontramos piezas en esta categoría. Prueba otra búsqueda.</p>';
    $("tryonProducts").querySelectorAll("[data-id]").forEach(button=>button.addEventListener("click",()=>selectProduct(button.dataset.id)));
  }
  function renderSelected(){
    $("selectedProduct").innerHTML=state.selected?'<strong>Seleccionado:</strong> '+esc(state.selected.name)+' · '+esc(state.selected.code||state.selected.category):"Selecciona un producto para continuar.";
    $("photoGuidance").textContent=guidance();
  }
  function selectProduct(id){
    const request=++state.imageRequest;
    state.selected=state.products.find(p=>String(p.id)===String(id))||null;
    state.productImage=null;
    renderProducts();renderSelected();
    if(!state.selected){draw();return;}
    if(!state.selected.image){setMessage("Este producto todavía no tiene una fotografía disponible.");draw();return;}
    const img=new Image();
    img.crossOrigin="anonymous";
    img.onload=()=>{if(request!==state.imageRequest||String(state.selected?.id)!==String(id))return;state.productImage=img;setDefaultPlacement();draw();updateControls();setMessage(state.selected.tryonImage ? "PNG transparente cargado. Arrastra la pieza para ajustar su posición." : "Este producto aún no tiene PNG transparente; se muestra la imagen comercial como respaldo. Prepara su recurso de prueba para obtener mejores resultados.");};
    img.onerror=()=>{if(request!==state.imageRequest||String(state.selected?.id)!==String(id))return;state.productImage=null;draw();setMessage("No se pudo cargar la imagen del producto. Revisa que su URL sea pública y permita acceso desde el catálogo.");};
    img.src=assetUrl;
  }
  function setDefaultPlacement(){
    const c=currentCategory();
    state.x=.5;
    state.y=c==="moda"?.53:(c==="cadenas"?.64:(c==="aretes"?.42:(c==="pulseras"?.62:.58)));
    state.scale=c==="moda"?.58:(c==="cadenas"?.28:(c==="aretes"?.16:(c==="pulseras"?.25:.16)));
    state.rotation=0;state.opacity=1;
    $("scaleControl").value=Math.round(state.scale*100);
    $("rotateControl").value=0;$("opacityControl").value=100;
    updateControls();
  }
  function updateControls(){
    const ready=!!(state.photo&&state.productImage&&state.consent);
    ["scaleControl","rotateControl","opacityControl","blendControl","autoPosition","resetPlacement","downloadResult"].forEach(id=>{if($(id))$(id).disabled=!ready||!state.consent;});
    $("scaleValue").textContent=Math.round(state.scale*100)+"%";
    $("rotateValue").textContent=Math.round(state.rotation)+"°";
    $("opacityValue").textContent=Math.round(state.opacity*100)+"%";
  }
  function resizeCanvas(){
    if(!state.photo)return;
    const ratio=Math.min(1,1400/state.photo.naturalWidth,1400/state.photo.naturalHeight);
    canvas.width=Math.max(1,Math.round(state.photo.naturalWidth*ratio));
    canvas.height=Math.max(1,Math.round(state.photo.naturalHeight*ratio));
    state.baseWidth=canvas.width;state.baseHeight=canvas.height;
    draw();
  }
  function draw(){
    if(!state.photo || !state.consent){ctx.clearRect(0,0,canvas.width,canvas.height);canvas.classList.add("hidden");$("editorPlaceholder").classList.remove("hidden");$("editorPlaceholder").querySelector("strong").textContent=!state.photo?"Tu composición aparecerá aquí":"Confirma el permiso de uso de la fotografía";$("editorPlaceholder").querySelector("small").textContent=!state.photo?"Selecciona un producto y carga una fotografía para comenzar.":"Marca la casilla de autorización para habilitar la composición local.";updateControls();return;}
    canvas.classList.remove("hidden");$("editorPlaceholder").classList.add("hidden");
    if(!canvas.width||!canvas.height)resizeCanvas();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(state.photo,0,0,canvas.width,canvas.height);
    if(state.productImage){
      const img=state.productImage;
      const width=canvas.width*state.scale;
      const height=width*(img.naturalHeight/img.naturalWidth);
      ctx.save();
      ctx.translate(canvas.width*state.x,canvas.height*state.y);
      ctx.rotate(state.rotation*Math.PI/180);
      ctx.globalAlpha=state.opacity;
      ctx.globalCompositeOperation=state.blend;
      ctx.drawImage(img,-width/2,-height/2,width,height);
      ctx.restore();
    }
    updateControls();
  }
  window.MAILEY_TRYON = { getSnapshot: () => ({ photo:state.photo, productImage:state.productImage, category:currentCategory(), selected:state.selected, consent:state.consent }) };
  function loadPhoto(file){
    if(!file)return;
    if(!/^image\/(jpeg|png|webp)$/.test(file.type)){setMessage("Formato no válido. Utiliza JPG, PNG o WebP.");$("personPhoto").value="";return;}
    if(file.size>10*1024*1024){setMessage("La fotografía supera los 10 MB. Elige una imagen de máximo 10 MB.");$("personPhoto").value="";return;}
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{
      if(state.photoUrl)URL.revokeObjectURL(state.photoUrl);
      state.photoUrl=url;state.photo=img;
      $("photoPreview").src=url;$("photoPreviewWrap").classList.remove("hidden");$("uploadZone").classList.add("hidden");
      resizeCanvas();setMessage(state.consent?(state.productImage?"Fotografía lista. Arrastra el producto para ajustar su posición.":"Fotografía cargada localmente. Ahora selecciona un producto."):"Fotografía cargada localmente. Confirma el permiso para habilitar la composición.");
      updateControls();
    };
    img.onerror=()=>{URL.revokeObjectURL(url);setMessage("No fue posible abrir esta fotografía.");};
    img.src=url;
  }
  async function loadProducts(){
    const cfg=window.MAILEY_SUPABASE||{};
    if(cfg.url&&cfg.anonKey&&window.supabase){
      try{
        const client=window.supabase.createClient(cfg.url,cfg.anonKey);
        const {data,error}=await client.from("catalog_products").select("id,code,category,name,detail,price,image_url,gallery,description,availability,tryon_image_url,created_at").order("created_at",{ascending:false});
        if(!error&&Array.isArray(data)&&data.length)state.products=data.map(normalize);
      }catch(error){console.warn("MAILEY AI: se utiliza el catálogo local.",error);}
    }
    const requested=new URLSearchParams(window.location.search).get("product");
    if(requested){
      const p=state.products.find(item=>String(item.id)===String(requested));
      if(p){state.mode=isFashion(p)?"Moda":"Joyería";document.querySelectorAll(".tryon-tab").forEach(b=>b.classList.toggle("active",b.dataset.mode===state.mode));}
    }
    renderProducts();renderSelected();
    if(requested&&state.products.some(p=>String(p.id)===String(requested)))selectProduct(requested);
  }
  document.querySelectorAll(".tryon-tab").forEach(button=>button.addEventListener("click",()=>{
    state.mode=button.dataset.mode;state.imageRequest++;state.selected=null;state.productImage=null;
    document.querySelectorAll(".tryon-tab").forEach(item=>item.classList.toggle("active",item===button));
    renderProducts();renderSelected();draw();setMessage("Categoría actualizada. Selecciona una pieza de MAILEY.");
  }));
  $("productSearch").addEventListener("input",renderProducts);
  ["cameraPhoto","galleryPhoto"].forEach(id=>$(id).addEventListener("change",event=>{
    const file=event.target.files&&event.target.files[0];
    if(file)loadPhoto(file);
    event.target.value="";
  }));
  $("removePhoto").addEventListener("click",()=>{
    if(state.photoUrl)URL.revokeObjectURL(state.photoUrl);
    state.photoUrl=null;state.photo=null;state.consent=$("photoConsent").checked=false;$("photoPreview").removeAttribute("src");$("photoPreviewWrap").classList.add("hidden");$("uploadZone").classList.remove("hidden");$("cameraPhoto").value="";$("galleryPhoto").value="";draw();setMessage("Fotografía retirada del editor.");
  });
  $("scaleControl").addEventListener("input",event=>{state.scale=Number(event.target.value)/100;draw();});
  $("rotateControl").addEventListener("input",event=>{state.rotation=Number(event.target.value);draw();});
  $("opacityControl").addEventListener("input",event=>{state.opacity=Number(event.target.value)/100;draw();});
  $("blendControl").addEventListener("change",event=>{state.blend=event.target.value;draw();});
  $("photoConsent").addEventListener("change",event=>{state.consent=event.target.checked;draw();setMessage(state.consent?"Autorización confirmada. Ya puedes componer tu fotografía.":"Composición pausada: confirma que tienes permiso para utilizar la fotografía.");});
  $("autoPosition").addEventListener("click",async()=>{
    if(!state.photo||!state.productImage||!state.consent)return;
    const button=$("autoPosition");
    button.disabled=true;
    button.textContent="Analizando foto…";
    setMessage("Detectando puntos de referencia corporales en este dispositivo. Esto no genera ni transforma la prenda.");
    try{
      if(!window.MAILEY_VISION)throw new Error("El módulo de visión aún está cargando. Espera unos segundos y vuelve a intentar.");
      const placement=await window.MAILEY_VISION.detect(state.photo,currentCategory());
      state.x=placement.x;state.y=placement.y;
      state.scale=placement.scale;state.rotation=placement.rotation;
      $("scaleControl").value=Math.round(state.scale*100);
      $("rotateControl").value=Math.max(-180,Math.min(180,Math.round(state.rotation)));
      draw();
      setMessage(placement.label+". Posición sugerida por IA; puedes afinarla manualmente.");
    }catch(error){
      setMessage(error.message||"No se pudo analizar la fotografía. Puedes colocar la pieza manualmente.");
    }finally{
      button.textContent="Detectar posición";
      updateControls();
    }
  });
  $("resetPlacement").addEventListener("click",()=>{if(!state.productImage)return;setDefaultPlacement();draw();setMessage("Posición restablecida.");});
  canvas.addEventListener("keydown",event=>{
    if(!state.productImage||!state.photo||!state.consent)return;
    const step=event.shiftKey ? .02 : .005;
    if(event.key==="ArrowLeft")state.x=Math.max(0,state.x-step);
    else if(event.key==="ArrowRight")state.x=Math.min(1,state.x+step);
    else if(event.key==="ArrowUp")state.y=Math.max(0,state.y-step);
    else if(event.key==="ArrowDown")state.y=Math.min(1,state.y+step);
    else if(event.key==="+"||event.key==="=")state.scale=Math.min(1,state.scale+.02);
    else if(event.key==="-")state.scale=Math.max(.05,state.scale-.02);
    else if(event.key.toLowerCase()==="r")state.rotation=(state.rotation+5)%360;
    else return;
    event.preventDefault();$("scaleControl").value=Math.round(state.scale*100);$("rotateControl").value=state.rotation;draw();
  });
  canvas.tabIndex=0;
  canvas.addEventListener("pointerdown",event=>{
    if(!state.productImage||!state.photo||!state.consent)return;
    state.dragging=true;state.pointer={x:event.clientX,y:event.clientY};canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove",event=>{
    if(!state.dragging||!state.pointer)return;
    const rect=canvas.getBoundingClientRect();
    state.x=Math.max(0,Math.min(1,state.x+(event.clientX-state.pointer.x)/rect.width));
    state.y=Math.max(0,Math.min(1,state.y+(event.clientY-state.pointer.y)/rect.height));
    state.pointer={x:event.clientX,y:event.clientY};draw();
  });
  ["pointerup","pointercancel","lostpointercapture"].forEach(name=>canvas.addEventListener(name,()=>{state.dragging=false;state.pointer=null;}));
  $("downloadResult").addEventListener("click",()=>{
    if(!state.photo||!state.productImage||!state.consent)return;
    try{
      const link=document.createElement("a");
      link.download="MAILEY-prueba-virtual.png";
      link.href=canvas.toDataURL("image/png");
      link.click();setMessage("Imagen preparada y descargada en tu dispositivo.");
    }catch(error){
      setMessage("El navegador no permite exportar la imagen del producto. Puede ser una restricción CORS de su alojamiento; necesitaremos habilitar acceso público de imágenes.");
    }
  });
  $("year").textContent=new Date().getFullYear();
  window.addEventListener("beforeunload",()=>{if(state.photoUrl)URL.revokeObjectURL(state.photoUrl);});
  loadProducts();
})();