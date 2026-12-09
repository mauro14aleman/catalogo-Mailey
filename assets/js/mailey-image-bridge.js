(() => {
"use strict";
const REPO="mauro14aleman/catalogo-Mailey";
const BRANCH="feature/mailey-chatgpt-image-bridge";
const $=id=>document.getElementById(id);
const form=$("uploadForm"),fileInput=$("image"),preview=$("preview"),status=$("status"),button=$("submit"),result=$("result");
let selectedFile=null;
const setStatus=(message,type="")=>{status.textContent=message;status.className=type;};
const slugify=value=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,55)||"mailey-image";
fileInput.addEventListener("change",()=>{
 selectedFile=fileInput.files&&fileInput.files[0]||null;
 result.style.display="none";
 if(!selectedFile){preview.style.display="none";return;}
 if(!["image/jpeg","image/png","image/webp"].includes(selectedFile.type)){selectedFile=null;fileInput.value="";preview.style.display="none";setStatus("Formato no compatible. Usa JPG, PNG o WebP.","error");return;}
 if(selectedFile.size>8*1024*1024){selectedFile=null;fileInput.value="";preview.style.display="none";setStatus("La imagen supera 8 MB. Reduce su tamaño antes de subirla.","error");return;}
 preview.src=URL.createObjectURL(selectedFile);preview.style.display="block";
 setStatus("Imagen lista: "+selectedFile.name+" ("+(selectedFile.size/1024/1024).toFixed(2)+" MB).");
});
function toBase64(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const value=String(reader.result||"");const comma=value.indexOf(",");if(comma<0)return reject(new Error("No se pudo codificar la imagen."));resolve(value.slice(comma+1));};reader.onerror=()=>reject(new Error("No se pudo leer el archivo."));reader.readAsDataURL(file);});}
async function uploadToGithub(token,path,content,message){
 const url="https://api.github.com/repos/"+REPO+"/contents/"+path.split("/").map(encodeURIComponent).join("/");
 const response=await fetch(url,{method:"PUT",headers:{"Accept":"application/vnd.github+json","Authorization":"Bearer "+token,"X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},body:JSON.stringify({message,content,branch:BRANCH})});
 const payload=await response.json().catch(()=>({}));
 if(!response.ok){const reason=payload.message||("HTTP "+response.status);if(response.status===401)throw new Error("GitHub rechazó el token. Comprueba que no haya expirado y que tenga acceso al repositorio.");if(response.status===403)throw new Error("GitHub denegó la operación. Revisa el permiso Contents: Read and write y la autorización del token.");if(response.status===404)throw new Error("No se encontró el repositorio o la rama de pruebas.");throw new Error("GitHub no pudo guardar la imagen: "+reason);}
 return payload;
}
form.addEventListener("submit",async event=>{
 event.preventDefault();
 const token=$("token").value.trim(),product=$("product").value.trim(),kind=$("kind").value;
 if(!selectedFile||!token||!product){setStatus("Completa el token, la imagen y el producto.","error");return;}
 button.disabled=true;button.textContent="Subiendo imagen…";
 result.style.display="none";
 try{
  setStatus("Codificando la imagen para transferirla a GitHub…");
  const base64=await toBase64(selectedFile);
  const extension=selectedFile.type==="image/png"?"png":selectedFile.type==="image/webp"?"webp":"jpg";
  const stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
  const path="assets/generated/"+slugify(product)+"-"+kind+"-"+stamp+"."+extension;
  setStatus("Enviando archivo a la rama privada de pruebas…");
  const saved=await uploadToGithub(token,path,base64,"Add generated MAILEY image: "+product);
  const htmlUrl=saved.content&&saved.content.html_url;
  const rawUrl="https://raw.githubusercontent.com/"+REPO+"/"+BRANCH+"/"+path;
  result.innerHTML="<strong>Imagen guardada correctamente.</strong><br>Ruta: <code>"+path+"</code><br><a href=\""+rawUrl+"\" target=\"_blank\" rel=\"noopener\">Abrir imagen guardada</a>"+(htmlUrl?" · <a href=\""+htmlUrl+"\" target=\"_blank\" rel=\"noopener\">Ver archivo en GitHub</a>":"");
  result.style.display="block";
  setStatus("Carga completada. El original del catálogo no fue modificado.","success");
  $("token").value="";
 }catch(error){console.error("MAILEY image bridge:",error);setStatus(error.message||"No se pudo subir la imagen.","error");}
 finally{button.disabled=false;button.textContent="Guardar imagen en rama de pruebas";}
});
window.addEventListener("pagehide",()=>{if(preview.src.startsWith("blob:"))URL.revokeObjectURL(preview.src);$("token").value="";});
})();