(() => {
  "use strict";
  const SPACE = "https://fashn-ai-fashn-vton-1-5.hf.space";
  const $ = id => document.getElementById(id);
  const button = $("generateVton");
  if (!button) return;
  const status = message => { const el=$("tryonMessage"); if(el) el.textContent=message; };
  const setBusy = busy => {
    button.disabled=busy;
    button.textContent=busy ? "Generando imagen… no cierres esta pantalla" : "✦ Probar con IA generativa";
  };
  const fileFromImage = (image, name) => new Promise((resolve,reject) => {
    try {
      const canvas=document.createElement("canvas");
      canvas.width=image.naturalWidth||image.width;
      canvas.height=image.naturalHeight||image.height;
      const context=canvas.getContext("2d");
      context.drawImage(image,0,0,canvas.width,canvas.height);
      canvas.toBlob(blob=>blob?resolve(new File([blob],name,{type:"image/jpeg"})):reject(new Error("No pudimos preparar una de las imágenes.")),"image/jpeg",0.92);
    } catch(e) { reject(new Error("La imagen del producto no permite exportación desde su alojamiento (CORS). Debemos habilitar acceso de imagen para usarla con IA.")); }
  });
  async function upload(file) {
    const body=new FormData(); body.append("files",file,file.name);
    const response=await fetch(SPACE+"/gradio_api/upload",{method:"POST",body});
    if(!response.ok) throw new Error("Hugging Face no aceptó la carga ("+response.status+"). Intenta nuevamente más tarde.");
    const paths=await response.json();
    if(!Array.isArray(paths)||!paths[0]) throw new Error("El servicio no devolvió la ruta temporal de la imagen.");
    return {path:paths[0],url:null,orig_name:file.name,size:file.size,mime_type:file.type,is_stream:false,meta:{_type:"gradio.FileData"}};
  }
  async function waitForResult(eventId) {
    const response=await fetch(SPACE+"/gradio_api/call/try_on/"+encodeURIComponent(eventId));
    if(!response.ok) throw new Error("No se pudo consultar el resultado del motor ("+response.status+").");
    const text=await response.text();
    const lines=text.split(/\r?\n/);
    for(let i=0;i<lines.length;i++){
      if(lines[i].startsWith("event: error")) throw new Error("El motor de IA reportó un error al procesar las fotografías.");
      if(lines[i].startsWith("event: complete")||lines[i].startsWith("event: generating")){
        const dataLine=lines.slice(i+1).find(line=>line.startsWith("data:"));
        if(dataLine){
          const payload=JSON.parse(dataLine.slice(5).trim());
          if(Array.isArray(payload)&&payload[0]){
            const item=payload[0];
            if(item.url) return item.url.startsWith("http")?item.url:SPACE+item.url;
            if(item.path) return SPACE+"/gradio_api/file="+encodeURIComponent(item.path);
          }
        }
      }
    }
    throw new Error("El servicio terminó sin devolver una imagen. Revisa el estado del Space e inténtalo de nuevo.");
  }
  button.addEventListener("click",async()=>{
    const snapshot=window.MAILEY_TRYON?.getSnapshot?.();
    if(!snapshot?.photo||!snapshot?.productImage){status("Selecciona un producto y una fotografía antes de generar.");return;}
    const category=$("vtonCategory").value;
    const photoType=$("vtonPhotoType").value;
    setBusy(true);
    $("vtonResult").classList.add("hidden");
    try{
      status("Preparando tu fotografía y la prenda para enviarlas temporalmente a Hugging Face…");
      const personFile=await fileFromImage(snapshot.photo,"mailey-person.jpg");
      const garmentFile=await fileFromImage(snapshot.productImage,"mailey-garment.jpg");
      if(personFile.size>10*1024*1024||garmentFile.size>10*1024*1024) throw new Error("Una de las imágenes supera 10 MB. Usa fotografías más ligeras.");
      status("Cargando las dos imágenes al servicio temporal…");
      const person=await upload(personFile);
      const garment=await upload(garmentFile);
      status("La IA está generando el ajuste virtual. La cola gratuita puede tardar o estar ocupada…");
      const response=await fetch(SPACE+"/gradio_api/call/try_on",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({data:[person,garment,category,photoType,20,1.5,42,true]})
      });
      if(!response.ok) throw new Error("El Space no aceptó la solicitud ("+response.status+"). Puede estar ocupado o haber alcanzado su cuota gratuita.");
      const event=await response.json();
      if(!event.event_id) throw new Error("Hugging Face no devolvió un identificador de trabajo.");
      const resultUrl=await waitForResult(event.event_id);
      const image=$("vtonResultImage");
      image.src=resultUrl;
      $("vtonDownload").href=resultUrl;
      $("vtonResult").classList.remove("hidden");
      status("¡Prueba generada! Revisa el resultado. La fidelidad puede variar según la fotografía y la prenda.");
      $("vtonResult").scrollIntoView({behavior:"smooth",block:"center"});
    }catch(error){
      console.error("MAILEY VTON:",error);
      status(error.message||"No se pudo completar la prueba virtual. Intenta más tarde.");
    }finally{setBusy(false);}
  });
})();