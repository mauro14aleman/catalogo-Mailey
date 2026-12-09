(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const openButton = $("openChatGPT");
  const fileInput = $("chatgptResultFile");
  const status = $("chatgptFlowStatus");
  const preview = $("chatgptPreview");
  const previewWrap = $("chatgptPreviewWrap");
  const downloadButton = $("downloadChatGPTResult");
  let resultUrl = null;
  let resultName = "MAILEY-resultado-ChatGPT.png";

  function snapshot() {
    return window.MAILEY_TRYON && window.MAILEY_TRYON.getSnapshot
      ? window.MAILEY_TRYON.getSnapshot() : null;
  }
  function updateReady() {
    const s = snapshot();
    const ready = !!(s && s.photo && s.productImage && s.selected && s.consent);
    openButton.disabled = !ready;
    const productLink = $("productOriginalLink");
    if (s && s.selected && s.selected.image) {
      productLink.href = s.selected.image;
      productLink.hidden = false;
    } else {
      productLink.hidden = true;
      productLink.removeAttribute("href");
    }
  }
  window.addEventListener("mailey:tryon-updated", updateReady);\n  const observer = new MutationObserver(updateReady);
  const sourceButton = $("generateVton");
  if (sourceButton) observer.observe(sourceButton, {attributes:true, attributeFilter:["disabled"]});
  document.querySelectorAll(".tryon-tab").forEach(button => button.addEventListener("click", updateReady));
  $("productSearch").addEventListener("input", updateReady);
  $("cameraPhoto").addEventListener("change", () => setTimeout(updateReady, 250));
  $("galleryPhoto").addEventListener("change", () => setTimeout(updateReady, 250));
  $("removePhoto").addEventListener("click", () => setTimeout(updateReady, 0));
  $("photoConsent").addEventListener("change", updateReady);

  function buildPrompt(s) {
    const p = s.selected;
    const category = String(p.category || "").toLowerCase();
    let placement = "Integra el producto de forma natural en la zona correcta del cuerpo.";
    if (category === "anillos") placement = "Coloca el anillo en un dedo de la mano fotografiada, respetando anatomía y escala.";
    if (category === "pulseras") placement = "Coloca la pulsera alrededor de la muñeca, respetando perspectiva y anatomía.";
    if (category === "aretes") placement = "Coloca los aretes en las orejas visibles, respetando perspectiva y tamaño realista.";
    if (category === "cadenas") placement = "Coloca la cadena alrededor del cuello y sobre el pecho, siguiendo la gravedad.";
    if (category === "moda") placement = "Viste a la persona con la prenda, conservando pose, rostro y proporciones.";
    return [
      "Edita la PRIMERA imagen (mi fotografía) para mostrarme usando el producto exacto de la SEGUNDA imagen (fotografía original del producto MAILEY).",
      "Producto: " + (p.name || "Pieza MAILEY") + (p.code ? " · Código " + p.code : "") + ".",
      placement,
      "REGLAS IMPORTANTES: conserva mi identidad, rostro, tono de piel, manos, cuerpo, pose y fondo. No inventes ni rediseñes la joya o prenda. Respeta exactamente su forma, color, piedras, cierres, textura y detalles. No agregues accesorios. No elimines dedos ni deformes manos. Mantén un resultado fotográfico natural, nítido y realista.",
      "Si no puedes reproducir fielmente el producto, prioriza conservarlo idéntico a la segunda imagen y no inventes detalles.",
      "Devuelve solamente la imagen final, sin texto, marcos ni marcas de agua."
    ].join("\n\n");
  }

  openButton.addEventListener("click", async () => {
    const s = snapshot();
    if (!s || !s.photo || !s.productImage || !s.selected) {
      status.textContent = "Selecciona un producto, carga tu fotografía y confirma el permiso de uso.";
      return;
    }
    const prompt = buildPrompt(s);
    const chatTab = window.open("https://chatgpt.com/", "_blank");\n    if (chatTab) chatTab.opener = null;
    try {
      await navigator.clipboard.writeText(prompt);
      status.textContent = "Instrucciones copiadas. En ChatGPT adjunta tu foto personal y la foto original del producto; pega las instrucciones y genera.";
    } catch (error) {
      status.textContent = "ChatGPT se abrió. Copia las instrucciones desde el cuadro que aparecerá aquí.";
      const area = document.createElement("textarea");
      area.value = prompt;
      area.setAttribute("aria-label", "Instrucciones para ChatGPT");
      area.style.cssText = "width:100%;min-height:190px;margin-top:12px;padding:12px;border:1px solid #cbbda8;background:#fff;color:#342d29";
      const existing = $("chatgptPrompt");
      if (existing) existing.remove();
      area.id = "chatgptPrompt";
      status.insertAdjacentElement("afterend", area);
      area.focus();
      area.select();
    }
    if (!chatTab) status.textContent += " Si no se abrió una pestaña, permite las ventanas emergentes y pulsa de nuevo.";
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type)) {
      fileInput.value = "";
      status.textContent = "Formato no compatible. Usa JPG, PNG o WebP.";
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      fileInput.value = "";
      status.textContent = "La imagen supera 15 MB. Reduce el tamaño e inténtalo de nuevo.";
      return;
    }
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = URL.createObjectURL(file);
    resultName = "MAILEY-resultado-ChatGPT." + (file.type === "image/jpeg" ? "jpg" : file.type === "image/webp" ? "webp" : "png");
    preview.src = resultUrl;
    previewWrap.classList.remove("hidden");
    downloadButton.disabled = false;
    status.textContent = "Resultado cargado en este dispositivo. Revísalo antes de descargarlo.";
  });

  downloadButton.addEventListener("click", () => {
    if (!resultUrl) return;
    const link = document.createElement("a");
    link.href = resultUrl;
    link.download = resultName;
    link.click();
  });
  $("clearChatGPTResult").addEventListener("click", () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = null;
    preview.removeAttribute("src");
    previewWrap.classList.add("hidden");
    fileInput.value = "";
    downloadButton.disabled = true;
    status.textContent = "Resultado retirado de la vista previa.";
  });
  window.addEventListener("pagehide", () => { if (resultUrl) URL.revokeObjectURL(resultUrl); });
  updateReady();
})();
