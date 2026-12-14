/* Practica tu UPD · aplicación (sin servidor, sin recogida de datos)
   Autora: Dra. Cristina Prego de Oliver López (URJC). Licencia CC BY-SA 4.0. */
(function () {
  "use strict";
  var L = window.LISTAS, T = window.TEXTOS, C = window.CURRICULO;
  var app = document.getElementById("app");

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function leer(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* almacenamiento no disponible */ } }
  function uid() { return "id" + Math.random().toString(36).slice(2, 9); }
  function idx(arr, v) { return arr.indexOf(v) >= 0; }
  function alternar(arr, v, on) { var i = arr.indexOf(v); if (on && i < 0) arr.push(v); if (!on && i >= 0) arr.splice(i, 1); }
  function nombreEje(id) { var e = L.ejes.filter(function (x) { return x.id === id; })[0]; return e ? e.nombre : id; }

  /* ---------- índices del currículo ---------- */
  var CRIT = {}, COMP = {}, CONT = {};
  C.areas.forEach(function (a) {
    a.competencias.forEach(function (c) {
      var cid = a.id + "-" + c.cod;
      COMP[cid] = { id: cid, area: a.id, areaNombre: a.nombre, cod: c.cod, texto: c.texto, prov: c.prov };
      Object.keys(c.criterios).forEach(function (ciclo) {
        c.criterios[ciclo].forEach(function (cr) {
          var id = a.id + "-" + ciclo + "-" + cr.cod;
          CRIT[id] = { id: id, area: a.id, ciclo: ciclo, comp: cid, cod: cr.cod, texto: cr.texto, ejes: cr.ejes || [], prov: cr.prov };
        });
      });
    });
    a.contenidos.forEach(function (b) {
      b.items.forEach(function (it) {
        CONT[it.id] = { id: it.id, area: a.id, bloque: b.bloque, ciclo: it.ciclo, texto: it.texto, ejes: it.ejes || [], prov: it.prov };
      });
    });
  });
  function areaNombre(id) { var a = C.areas.filter(function (x) { return x.id === id; })[0]; return a ? a.nombre : id; }

  /* ---------- preferencias de lectura ---------- */
  var prefs = leer("ptu_prefs", { escala: "1", fondo: "blanco", espaciado: "normal", velocidad: "1", voz: "" });
  if (!prefs.velocidad) prefs.velocidad = "1";
  function aplicarPrefs() {
    document.documentElement.style.setProperty("--escala", prefs.escala);
    document.body.classList.remove("fondo-crema", "fondo-azul", "fondo-gris");
    if (prefs.fondo !== "blanco") document.body.classList.add("fondo-" + prefs.fondo);
    document.body.classList.toggle("espaciado-amplio", prefs.espaciado === "amplio");
    document.querySelectorAll(".panel-lectura .grupo-opc").forEach(function (g) {
      var p = g.getAttribute("data-pref");
      g.querySelectorAll(".opc").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-valor") === String(prefs[p]))); });
    });
  }
  document.getElementById("btn-lectura").addEventListener("click", function () {
    var p = document.getElementById("panel-lectura"), abierto = p.hidden;
    p.hidden = !abierto; this.setAttribute("aria-expanded", String(abierto));
  });
  function cerrarLectura() {
    var p = document.getElementById("panel-lectura"); if (p.hidden) return;
    p.hidden = true; document.getElementById("btn-lectura").setAttribute("aria-expanded", "false");
  }
  function abrirLectura() {
    var p = document.getElementById("panel-lectura"); p.hidden = false; document.getElementById("btn-lectura").setAttribute("aria-expanded", "true");
  }
  window.addEventListener("hashchange", function () { if (location.hash === "#accesibilidad") abrirLectura(); else cerrarLectura(); });
  if (location.hash === "#accesibilidad") setTimeout(abrirLectura, 0);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarLectura(); });
  document.addEventListener("click", function (e) {
    if (e.target.id === "btn-abrir-lectura") { abrirLectura(); document.getElementById("panel-lectura").scrollIntoView({ block: "nearest" }); var f = document.querySelector("#panel-lectura button"); if (f) f.focus(); return; }
    if (e.target.closest("#panel-lectura, #btn-lectura")) return;
    if (e.target.closest("a[href^='#'], .btn-cab, #btn-inicio")) cerrarLectura();
  });
  document.querySelectorAll(".panel-lectura .grupo-opc").forEach(function (g) {
    g.addEventListener("click", function (e) {
      var b = e.target.closest(".opc"); if (!b) return;
      prefs[g.getAttribute("data-pref")] = b.getAttribute("data-valor");
      guardar("ptu_prefs", prefs); aplicarPrefs();
    });
  });
  aplicarPrefs();
  document.getElementById("pie-version").textContent = T.version + " · Actualizado el " + T.actualizado;

  /* ---------- cita con botón de copiar (en el pie de todas las pantallas) ---------- */
  function urlRecurso() {
    var h = location.hostname;
    if (/github\.io$/i.test(h) || (h && !/claude\.ai|localhost|^$/i.test(h) && location.protocol.indexOf("http") === 0)) return location.origin + location.pathname.replace(/index\.html$/, "");
    return T.url || "[URL]";
  }
  var citaHTML = T.cita.replace("[URL]", urlRecurso());
  function citaTexto() { var d = document.createElement("div"); d.innerHTML = citaHTML; return d.textContent; }
  var NORMATIVA_REF = "Normativa de referencia: Ley Orgánica 3/2020 (LOMLOE); Real Decreto 95/2022; Decreto 36/2022 de la Comunidad de Madrid; Orden 460/2023 de la Comunidad de Madrid.";
  document.getElementById("cita-texto").innerHTML = citaHTML;
  document.getElementById("btn-copiar-cita").addEventListener("click", function () {
    var btn = this, txt = document.getElementById("cita-texto").innerText;
    function ok() { btn.classList.add("copiado"); btn.querySelector(".txt-copiar").textContent = "Copiado ✓"; setTimeout(function () { btn.classList.remove("copiado"); btn.querySelector(".txt-copiar").textContent = "Copiar"; }, 2000); }
    function seleccionar() { var r = document.createRange(); r.selectNodeContents(document.getElementById("cita-texto")); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); btn.querySelector(".txt-copiar").textContent = "Pulsa Ctrl+C"; }
    try {
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([citaHTML], { type: "text/html" }), "text/plain": new Blob([txt], { type: "text/plain" }) })]).then(ok, function () {
          navigator.clipboard.writeText(txt).then(ok, seleccionar);
        });
      } else if (navigator.clipboard) { navigator.clipboard.writeText(txt).then(ok, seleccionar); }
      else seleccionar();
    } catch (e) { seleccionar(); }
  });

  /* ---------- audio (síntesis de voz del navegador) ---------- */
  var voz = null, voces = [], synth = window.speechSynthesis;
  /* Puntuación de calidad: voces neuronales («Natural», «Online», Google, mejoradas) primero */
  function calidad(v) {
    var n = v.name, q = 0;
    if (/natural|neural/i.test(n)) q += 50;
    if (/online/i.test(n)) q += 20;
    if (/google/i.test(n)) q += 25;
    if (/premium|enhanced|mejorad|siri/i.test(n)) q += 30;
    if (/es-ES/i.test(v.lang)) q += 10;
    if (/compact|espeak/i.test(n)) q -= 40;
    return q;
  }
  function buscarVoz() {
    if (!synth) return;
    voces = synth.getVoices().filter(function (v) { return /^es/i.test(v.lang); })
      .sort(function (a, b) { return calidad(b) - calidad(a); });
    var elegida = prefs.voz && voces.filter(function (v) { return v.name === prefs.voz; })[0];
    voz = elegida || voces[0] || null;
    document.body.classList.toggle("oculto-sin-voz", !voz);
    pintarSelectorVoz();
  }
  function pintarSelectorVoz() {
    var sel = document.getElementById("sel-voz"); if (!sel) return;
    sel.innerHTML = voces.map(function (v) {
      return "<option" + (voz && v.name === voz.name ? " selected" : "") + ">" + esc(v.name) + "</option>";
    }).join("") || "<option>No hay voces en español en este navegador</option>";
  }
  var barra = document.getElementById("barra-audio"), btnPausa = document.getElementById("audio-pausa");
  function hablar(texto) {
    if (!synth || !texto) return;
    synth.cancel();
    /* Una locución por frase u oración: el motor entona según la puntuación final (¿…? ¡…!) */
    /* números romanos de las áreas: «Área I» se lee «área uno», no «área i» */
    texto = texto.replace(/([ÁáAa]reas?)((?:\s*(?:,|y|·)?\s*\b(?:III|II|I)\b)+)/g, function (m, pal, nums) {
      return pal + nums.replace(/\bIII\b/g, "tres").replace(/\bII\b/g, "dos").replace(/\bI\b/g, "uno");
    });
    var trozos = texto.replace(/[ \t]+/g, " ").split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
    var frases = [];
    trozos.forEach(function (t) { (t.match(/[^.!?…]+[.!?…]+["»)]*|[^.!?…]+$/g) || [t]).forEach(function (f) { if (f.trim()) frases.push(f.trim()); }); });
    /* unir numeraciones sueltas («1.», «3.3.») y abreviaturas con la frase siguiente */
    frases = frases.reduce(function (acc, f) {
      var u = acc.length - 1;
      if (u >= 0 && /^(\d+(\.\d+)*\.|n\.º|art\.|p\. ej\.|s\. f\.)$/i.test(acc[u])) acc[u] += " " + f; else acc.push(f);
      return acc;
    }, []);
    frases.forEach(function (t, i) {
      var u = new SpeechSynthesisUtterance(t);
      u.lang = voz ? voz.lang : "es-ES"; if (voz) u.voice = voz;
      u.rate = parseFloat(prefs.velocidad || "1"); u.pitch = 1;
      if (i === frases.length - 1) u.onend = function () { barra.hidden = true; };
      synth.speak(u);
    });
    barra.hidden = false; btnPausa.textContent = "⏸ Pausa";
  }
  if (synth) { buscarVoz(); synth.onvoiceschanged = buscarVoz; } else { document.body.classList.add("oculto-sin-voz"); }
  btnPausa.addEventListener("click", function () {
    if (synth.paused) { synth.resume(); this.textContent = "⏸ Pausa"; } else { synth.pause(); this.textContent = "▶ Seguir"; }
  });
  document.getElementById("sel-voz").addEventListener("change", function () {
    prefs.voz = this.value; guardar("ptu_prefs", prefs);
    voz = voces.filter(function (v) { return v.name === prefs.voz; })[0] || voz;
  });
  document.getElementById("probar-voz").addEventListener("click", function () {
    hablar("Hola. ¿Qué es una unidad de programación didáctica? Es cada una de las unidades en que se organiza la programación. ¡Vamos a crear la tuya!");
  });
  document.getElementById("audio-parar").addEventListener("click", function () { synth.cancel(); barra.hidden = true; });
  /* Extrae el texto con pausas: cada título, párrafo, elemento de lista o celda termina en punto
     (si no tiene ya puntuación) y va en su propia línea, para que la voz haga pausa y entone. */
  var BLOQUES = "H1,H2,H3,H4,P,LI,DT,DD,TD,TH,LABEL,LEGEND,CAPTION,SUMMARY,DIV,SECTION,ARTICLE,TR";
  function textoLegible(el) {
    var out = [];
    function cerrar() {
      var u = out.length - 1; if (u < 0) return;
      out[u] = out[u].replace(/\s+$/, "");
      if (out[u] && !/[.!?…:;,»)\]]$/.test(out[u])) out[u] += ".";
      out.push("\n");
    }
    function rec(n) {
      if (n.nodeType === 3) { out.push(n.nodeValue.replace(/\s+/g, " ")); return; }
      if (n.nodeType !== 1) return;
      if (n.hidden || n.matches(".no-leer, button, script, style, input, select, .ayuda-ficha[hidden], .solo-lector")) return;
      if (n.tagName === "TEXTAREA") { if (n.value) { out.push(n.value); cerrar(); } return; }
      var bloque = BLOQUES.indexOf(n.tagName) >= 0;
      if (bloque) cerrar();
      for (var c = n.firstChild; c; c = c.nextSibling) rec(c);
      if (bloque) cerrar();
    }
    rec(el);
    return out.join("").replace(/\(\*\)/g, "").replace(/\n\s*\.?\s*\n/g, "\n").replace(/\n{2,}/g, "\n").trim();
  }
  document.getElementById("btn-leer-pantalla").addEventListener("click", function () { hablar(textoLegible(app)); });
  /* leer selección */
  var btnSel = document.createElement("button");
  btnSel.className = "btn-leer-sel"; btnSel.type = "button"; btnSel.textContent = "🔊 Leer selección"; btnSel.hidden = true;
  document.body.appendChild(btnSel);
  document.addEventListener("mouseup", function (e) {
    if (e.target === btnSel || !voz) return;
    setTimeout(function () {
      var s = window.getSelection(), t = s ? String(s).trim() : "";
      if (t.length > 2 && s.rangeCount) {
        var r = s.getRangeAt(0).getBoundingClientRect();
        btnSel.style.left = (window.scrollX + r.left) + "px";
        btnSel.style.top = (window.scrollY + r.bottom + 6) + "px";
        btnSel.hidden = false; btnSel.dataset.texto = t;
      } else { btnSel.hidden = true; }
    }, 10);
  });
  btnSel.addEventListener("click", function () { hablar(btnSel.dataset.texto); btnSel.hidden = true; });

  /* ---------- componentes ---------- */
  function ayuda(clave) {
    var a = T.ayudas[clave]; if (!a) return "";
    var id = "ay-" + clave + "-" + uid();
    return '<button type="button" class="ayuda-btn no-leer" aria-expanded="false" aria-controls="' + id + '" aria-label="Ayuda">?</button>' +
      '<div class="ayuda-ficha" id="' + id + '" hidden role="note">' +
      "<p>" + esc(a.que) + "</p>" +
      '<p class="ej"><strong>Ejemplo.</strong> ' + esc(a.ej) + "</p>" +
      '<button type="button" class="btn-audio" data-leer="#' + id + '">🔊 Escuchar</button></div>';
  }
  function btnAudio(sel) { return '<button type="button" class="btn-audio no-leer" data-leer="' + sel + '">🔊 Escuchar</button>'; }
  app.addEventListener("click", function (e) {
    var a = e.target.closest(".ayuda-btn");
    if (a) {
      var f = document.getElementById(a.getAttribute("aria-controls"));
      var abrir = f.hidden; f.hidden = !abrir; a.setAttribute("aria-expanded", String(abrir));
      if (abrir && a.parentNode !== f.parentNode) { /* no-op */ }
      return;
    }
    var l = e.target.closest("[data-leer]");
    if (l) { var el = document.querySelector(l.getAttribute("data-leer")); if (el) hablar(textoLegible(el)); }
  });
  /* las fichas de ayuda se colocan tras la etiqueta: mover la ficha justo después del bloque que contiene el botón */
  function colocarFichas() {
    app.querySelectorAll(".ayuda-btn").forEach(function (b) {
      var f = document.getElementById(b.getAttribute("aria-controls"));
      var bloque = b.closest("label, .lbl, h2, h3, legend, .pregunta") || b;
      if (f && f.previousElementSibling !== bloque && bloque.parentNode) bloque.parentNode.insertBefore(f, bloque.nextSibling);
    });
  }

  function checks(nombre, opciones, marcadas, extra) {
    return '<ul class="lista-check">' + opciones.map(function (o) {
      var v = typeof o === "string" ? o : o.v, txt = typeof o === "string" ? esc(o) : o.html;
      var cls = (extra && extra.resaltar && idx(extra.resaltar, v)) ? ' class="en-upd"' : "";
      return "<li><label" + cls + '><input type="checkbox" name="' + nombre + '" value="' + esc(v) + '"' + (idx(marcadas, v) ? " checked" : "") + "><span>" + txt + "</span></label></li>";
    }).join("") + "</ul>";
  }
  function otroCampo(nombre) {
    return '<div class="otro"><label class="solo-lector" for="otro-' + nombre + '">Añadir otra opción</label><input type="text" id="otro-' + nombre + '" placeholder="Añadir otra opción…"><button type="button" class="btn btn-sec btn-peq" data-anadir="' + nombre + '">+ Añadir</button></div>';
  }
  function select(id, opciones, valor, vacio) {
    return '<select id="' + id + '"><option value="">' + (vacio || "Elige una opción") + "</option>" +
      opciones.map(function (o) { return "<option" + (o === valor ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select>";
  }

  /* Filtro por ejes: estado compartido */
  var filtroEjes = [];
  function botonesEjes() {
    var todos = filtroEjes.length === L.ejes.length;
    return '<div class="ejes" role="group" aria-label="Filtrar por ejes del medio social">' +
      '<button type="button" class="eje" data-eje="todos" aria-pressed="' + todos + '">Todos los ejes</button>' +
      L.ejes.map(function (e) { return '<button type="button" class="eje" data-eje="' + e.id + '" aria-pressed="' + (!todos && idx(filtroEjes, e.id)) + '">' + e.nombre + "</button>"; }).join("") +
      (filtroEjes.length ? '<button type="button" class="btn btn-sec btn-peq" data-eje="quitar">Quitar filtro</button>' : "") + "</div>";
  }
  function manejarEje(btn, rerender) {
    var e = btn.getAttribute("data-eje");
    if (e === "todos") filtroEjes = filtroEjes.length === L.ejes.length ? [] : L.ejes.map(function (x) { return x.id; });
    else if (e === "quitar") filtroEjes = [];
    else { if (filtroEjes.length === L.ejes.length) filtroEjes = []; alternar(filtroEjes, e, !idx(filtroEjes, e)); }
    rerender();
  }
  function pasaFiltro(item) {
    if (!filtroEjes.length) return true;
    return item.ejes.some(function (x) { return idx(filtroEjes, x); });
  }
  /* Tabla resumen «Todos los ejes»: marcados = ids ya usados (en la UPD de ejemplo o en la propia) */
  function tablaEjes(marcados, etiquetaUso, ciclo) {
    var filas = L.ejes.map(function (e) {
      var crit = Object.keys(CRIT).filter(function (k) { return idx(CRIT[k].ejes, e.id) && (!ciclo || CRIT[k].ciclo === ciclo); });
      var cont = Object.keys(CONT).filter(function (k) { return idx(CONT[k].ejes, e.id) && (!ciclo || CONT[k].ciclo === ciclo); });
      var usados = crit.concat(cont).filter(function (k) { return idx(marcados, k); });
      return "<tr><th scope=\"row\">" + e.nombre + "</th><td>" +
        (crit.map(function (k) { return "Área " + CRIT[k].area + " · " + CRIT[k].cod + (CRIT[k].ciclo === "1" ? " (1.er ciclo)" : ""); }).join("; ") || "-") + "</td><td>" +
        (cont.length ? cont.length + " contenido" + (cont.length > 1 ? "s" : "") : "-") + "</td><td>" +
        (usados.length ? "✓ " + usados.map(function (k) { return CRIT[k] ? "Área " + CRIT[k].area + " · " + CRIT[k].cod : "contenido"; }).join("; ") : "Ninguno") + "</td></tr>";
    }).join("");
    return '<table class="tabla-ejes"><caption class="solo-lector">Resumen por ejes</caption><thead><tr><th>Eje</th><th>Criterios del decreto</th><th>Contenidos del decreto</th><th>' + esc(etiquetaUso) + "</th></tr></thead><tbody>" + filas + "</tbody></table>";
  }
  function avisoProvisional() {
    return C.provisional ? '<div class="caja aviso no-leer"><p><strong>Versión de prueba.</strong> Los textos del currículo marcados con (*) son provisionales y se sustituirán por el texto literal del Decreto 36/2022.</p></div>' : "";
  }
  function marcaProv(x) { return x.prov ? " (*)" : ""; }

  /* ---------- estado de la UPD ---------- */
  function updVacia() {
    return { titulo: "", docente: "", centro: "", localidad: "", curso: "", ciclo: "", edad: "", trimestre: "", duracion: "", contexto: "",
      areas: { I: { on: false, txt: "" }, II: { on: false, txt: "" }, III: { on: false, txt: "" } },
      competencias: [], criterios: [], contenidos: [],
      metod: { principios: [], estrategias: [], agrupamientos: [], espacios: [], tiempos: [] },
      extras: { principios: [], estrategias: [], espacios: [], tiempos: [], recursos: [] },
      sas: [], borradores: [], recursos: [], evaluacion: {}, dua: [], medidas: "" };
  }
  var upd = leer("ptu_upd", null) || updVacia();
  /* limpiar identificadores que ya no existen (p. ej., tras actualizar el currículo) */
  (function () {
    var v = updVacia(); Object.keys(v).forEach(function (k) { if (!(k in upd)) upd[k] = v[k]; });
    upd.competencias = upd.competencias.filter(function (k) { return COMP[k]; });
    upd.criterios = upd.criterios.filter(function (k) { return CRIT[k]; });
    upd.contenidos = upd.contenidos.filter(function (k) { return CONT[k]; });
    upd.sas.concat(upd.borradores || []).forEach(function (sa) {
      (sa.actividades || []).forEach(function (a) { a.criterios = (a.criterios || []).filter(function (k) { return CRIT[k]; }); if (!a.momento) a.momento = "Continua"; });
      if (sa.desarrollo && !sa.antes && !sa.durante && !sa.despues) sa.durante = sa.desarrollo;
      delete sa.desarrollo;
      if (!sa.actividades) {
        sa.actividades = [];
        sa.crit = (sa.criterios || []).filter(function (k) { return CRIT[k]; });
      }
      delete sa.criterios; delete sa.agrup; delete sa.duracion;
      if (!sa.crit) { sa.crit = []; sa.actividades.forEach(function (a) { a.criterios.forEach(function (k) { if (sa.crit.indexOf(k) < 0) sa.crit.push(k); }); }); }
      /* versiones anteriores creaban una «Actividad principal» vacía al convertir: se quita y sus criterios quedan en la situación */
      sa.actividades = sa.actividades.filter(function (a) {
        var vacia = a.nombre === "Actividad principal" && a.grupo === "otra" && !a.antes && !a.durante && !a.despues;
        if (vacia) a.criterios.forEach(function (k) { if (sa.crit.indexOf(k) < 0) sa.crit.push(k); });
        return !vacia;
      });
      sa.crit = sa.crit.filter(function (k) { return CRIT[k]; });
      if (!sa.espacios) sa.espacios = []; if (!sa.areas) sa.areas = [];
      ["antes", "durante", "despues"].forEach(function (m) { if (sa[m] == null) sa[m] = ""; });
    });
    Object.keys(upd.evaluacion).forEach(function (k) { if (!CRIT[k]) delete upd.evaluacion[k]; });
    if (leer("ptu_upd", null)) guardar("ptu_upd", upd);
  })();
  function guardarUPD() { guardar("ptu_upd", upd); }

  /* ---------- actividades dentro de las situaciones de aprendizaje ---------- */
  var B = window.BANCO, GR = {};
  B.grupos.forEach(function (g) { GR[g.id] = g; });
  var panelSA = null, actAbierta = null;
  function nuevaActividad(grupo, nombre, min) {
    var g = GR[grupo] || { p: { antes: ["", ""], durante: ["", ""], despues: ["", ""] }, min: 30, ev: "", ins: "" };
    function m(k) { return g.p[k][0] ? "Docente: " + g.p[k][0] + "\nAlumnado: " + g.p[k][1] : ""; }
    return { id: uid(), nombre: nombre, grupo: grupo || "otra", min: min || g.min || 30, antes: m("antes"), durante: m("durante"), despues: m("despues"),
      agrup: "", criterios: [], instrumento: g.ins || "", evidencia: g.ev || "", momento: "Continua" };
  }
  function areasSA(s) {
    var out = [];
    (s.crit || []).concat.apply(s.crit || [], s.actividades.map(function (a) { return a.criterios; })).forEach(function (k) { if (CRIT[k] && out.indexOf(CRIT[k].area) < 0) out.push(CRIT[k].area); });
    return out.sort(function (x, y) { return x.length - y.length || (x < y ? -1 : 1); });
  }
  function textoAreas(ar) { return ar.length ? "Área" + (ar.length > 1 ? "s " : " ") + listaAreas(ar) : "aún ninguna"; }
  function critsSA(s) {
    var out = [];
    s.actividades.forEach(function (a) { a.criterios.forEach(function (k) { if (CRIT[k] && out.indexOf(k) < 0) out.push(k); }); });
    return out;
  }
  function compsSA(s) {
    var out = []; (s.crit || []).forEach(function (k) { var c = CRIT[k] && CRIT[k].comp; if (c && out.indexOf(c) < 0) out.push(c); }); return out;
  }
  function critSinSA() { return upd.criterios.filter(function (k) { return CRIT[k] && !upd.sas.some(function (s) { return (s.crit || []).indexOf(k) >= 0; }); }); }
  function nombreArea(id) { var a = C.areas.filter(function (x) { return x.id === id; })[0]; return a ? a.nombre : ""; }
  function htmlVinculoSA(s) {
    if (!upd.criterios.length) return '<div class="sa-vinculo"><p class="lbl">Criterios de evaluación de esta situación' + ayuda("saVinculo") + '</p><p><em>Elige primero los criterios en el <button type="button" class="enlace-btn" data-ir="4">paso 4</button>.</em></p></div>';
    var h = "", porArea = {};
    upd.criterios.forEach(function (k) { if (!CRIT[k]) return; (porArea[CRIT[k].area] = porArea[CRIT[k].area] || []).push(k); });
    C.areas.forEach(function (ar) {
      var ks = porArea[ar.id]; if (!ks) return;
      h += '<p class="vinc-area">Área ' + ar.id + ". " + esc(ar.nombre) + "</p>";
      var porComp = {};
      ks.forEach(function (k) { (porComp[CRIT[k].comp] = porComp[CRIT[k].comp] || []).push(k); });
      Object.keys(porComp).forEach(function (cid) {
        var co = COMP[cid];
        h += '<p class="vinc-comp">Competencia específica ' + (co ? co.cod + ". " + esc(co.texto) : "") + "</p>" +
          checks("sa-crit", porComp[cid].map(function (k) { return { v: k, html: '<span class="cod">' + CRIT[k].cod + ".</span> " + esc(CRIT[k].texto) }; }), s.crit || []);
      });
    });
    var sinAct = (s.crit || []).filter(function (k) { return !s.actividades.some(function (a) { return a.criterios.indexOf(k) >= 0; }); });
    var n = (s.crit || []).length;
    return '<details class="sa-vinculo" data-vinc="' + s.id + '"' + (n && !vincAbierto[s.id] ? "" : " open") + '><summary><strong>Criterios, competencias y áreas que trabaja</strong> <span class="version">(' + n + (n === 1 ? " criterio vinculado" : " criterios vinculados") + ")</span></summary>" +
      '<p class="version">Marca los criterios del paso 4 que trabaja esta situación. Las competencias específicas y las áreas se vinculan solas, porque cada criterio pertenece a una competencia y a un área.' + ayuda("saVinculo") + "</p>" + h + "</details>" +
      (n ? '<p class="sa-derivado"><strong>Competencias específicas:</strong> ' + esc(listaAreas(compsSA(s).map(function (c) { return "Área " + COMP[c].area + " · " + COMP[c].cod; }))) + "</p>" : "") +
      (sinAct.length && s.actividades.length ? '<p class="estado"><span class="falta">⚠ ' + (sinAct.length === 1 ? "El criterio " : "Los criterios ") + esc(listaAreas(sinAct.map(function (k) { return CRIT[k].area + " · " + CRIT[k].cod; }))) + (sinAct.length === 1 ? " está vinculado a la situación, pero ninguna actividad lo evalúa" : " están vinculados a la situación, pero ninguna actividad los evalúa") + ": márcalo en «Criterios que evalúa» de alguna actividad.</span></p>" : "");
  }
  function htmlAvisoSiguiente(pend) {
    var opts = upd.sas.map(function (s, i) { return '<option value="' + s.id + '">SA ' + (i + 1) + (s.titulo ? ". " + esc(s.titulo) : "") + "</option>"; }).join("");
    return '<div class="caja aviso" id="aviso-sig" role="alert"><p><strong>⚠ Antes de seguir:</strong> ' + (pend.length === 1 ? "te falta por vincular este criterio" : "te faltan por vincular estos criterios") + " a una situación de aprendizaje.</p>" +
      pend.map(function (k) {
        var id = "vsa-" + k.replace(/[^\w]/g, "_");
        return '<div class="crit-pend-item"><p>Te falta por vincular el criterio <strong>' + CRIT[k].cod + "</strong> del <strong>Área " + CRIT[k].area + ". " + esc(nombreArea(CRIT[k].area)) + "</strong>: " + esc(CRIT[k].texto) + "</p>" +
          (opts ? '<div class="crit-ctrl"><label class="mini" for="' + id + '">Vincúlalo a una situación de aprendizaje</label><select id="' + id + '" data-vincular-sa="' + k + '"><option value="">Elige la situación…</option>' + opts + "</select>" : '<div class="crit-ctrl"><span class="version">Aún no hay situaciones de aprendizaje.</span>') +
          '<button type="button" class="btn btn-sec btn-peq" data-quitar-crit="' + k + '">Quitar este criterio de la UPD</button></div></div>';
      }).join("") +
      '<p class="no-leer"><button type="button" class="btn btn-sec btn-peq" data-ir="8" data-forzar="1">Seguir de todos modos</button></p></div>';
  }
  function mostrarAvisoSig(pend) {
    var old = document.getElementById("aviso-sig"); if (old) old.remove();
    var nav = app.querySelector(".nav-pasos"); if (!nav) return;
    nav.insertAdjacentHTML("beforebegin", htmlAvisoSiguiente(pend)); colocarFichas();
    var b = document.getElementById("aviso-sig"); b.scrollIntoView({ block: "center" }); b.setAttribute("tabindex", "-1"); b.focus();
  }
  function pendientesCriterios() {
    var hayActs = upd.sas.some(function (x) { return x.actividades.length; });
    var pend = upd.criterios.filter(function (k) { return CRIT[k] && !actividadesDeCriterio(k).length; });
    if (!hayActs || !pend.length) return "";
    return '<div class="caja aviso crit-pend"><p><span class="falta">⚠ Te falta vincular ' + (pend.length === 1 ? "este criterio" : "estos " + pend.length + " criterios") + " del paso 4 a alguna actividad.</span> Elige en qué actividad se evalúa" + (pend.length === 1 ? "" : " cada uno") + " o quítalo de la UPD:</p>" +
      pend.map(function (k) {
        var ar = C.areas.filter(function (x) { return x.id === CRIT[k].area; })[0];
        return '<div class="crit-pend-item"><p><strong>Área ' + CRIT[k].area + (ar ? ". " + esc(ar.nombre) : "") + " · " + CRIT[k].cod + ".</strong> " + esc(CRIT[k].texto) + "</p>" + controlesCriterio(k, []) + "</div>";
      }).join("") + "</div>";
  }
  function controlesCriterio(k, acts) {
    var ya = acts.map(function (x) { return x.a.id; }), opts = [];
    upd.sas.forEach(function (s, i) {
      var o = s.actividades.filter(function (a) { return ya.indexOf(a.id) < 0; }).map(function (a) { return '<option value="' + s.id + "|" + a.id + '">' + esc(a.nombre) + "</option>"; });
      if (o.length) opts.push('<optgroup label="SA ' + (i + 1) + (s.titulo ? ". " + esc(s.titulo) : "") + '">' + o.join("") + "</optgroup>");
    });
    var id = "vinc-" + k.replace(/[^\w]/g, "_");
    return '<div class="crit-ctrl no-leer">' +
      (opts.length ? '<label class="mini" for="' + id + '">' + (acts.length ? "¿Lo evalúa también otra de tus actividades? Elígela" : "¿Qué actividad de tus situaciones de aprendizaje lo evalúa? Elígela") + '</label><select id="' + id + '" data-vincular="' + k + '"><option value="">Elige la actividad…</option>' + opts.join("") + "</select>"
        : '<span class="version">' + (upd.sas.length ? "Todas tus actividades ya evalúan este criterio." : "Aún no hay actividades: créalas en el paso 7.") + "</span>") +
      '<button type="button" class="btn btn-sec btn-peq" data-quitar-crit="' + k + '">Quitar este criterio de la UPD</button></div>';
  }
  function htmlEvalSA(s) { var t = textoEvalSA(s); return t ? esc(t) : '<span class="falta">⚠ Se completará cuando sus actividades evalúen algún criterio.</span>'; }
  function textoEvalSA(s) {
    var cr = critsSA(s), ins = uniq(s.actividades.map(function (a) { return a.instrumento; }));
    if (!s.actividades.length || !cr.length) return "";
    return "Evaluación integrada a partir de los resultados de " + (s.actividades.length === 1 ? "su actividad" : "sus " + s.actividades.length + " actividades") +
      ", con referencia " + (cr.length === 1 ? "al criterio " : "a los criterios ") + listaAreas(cr.map(function (k) { return CRIT[k].area + " · " + CRIT[k].cod; })) +
      (ins.length ? ". Instrumentos: " + listaAreas(ins.map(function (x) { return x.charAt(0).toLowerCase() + x.slice(1); })) : "") + ".";
  }
  function listaAreas(arr) { return arr.length ? (arr.length > 1 ? arr.slice(0, -1).join(", ") + " y " + arr[arr.length - 1] : arr[0]) : ""; }
  function datalists() {
    return '<datalist id="lista-evidencias">' + B.evidencias.map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist>" +
      '<datalist id="lista-instrumentos">' + L.instrumentos.map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist>";
  }
  function actCompleta(a) { return !!(a.antes && a.durante && a.despues); }
  function actividadesDeCriterio(k) {
    var out = [];
    upd.sas.forEach(function (s) { s.actividades.forEach(function (a) { if (idx(a.criterios, k)) out.push({ s: s, a: a }); }); });
    return out;
  }
  /* desplegable con todas las opciones + «Otro…» que abre un campo de texto */
  function selOtro(id, campo, lista, valor) {
    var ops = lista.slice(); if (valor && ops.indexOf(valor) < 0) ops.unshift(valor);
    return '<select id="' + id + '" data-act-campo="' + campo + '" data-con-otro="1"><option value="">Elige una opción</option>' +
      ops.map(function (o) { return "<option" + (o === valor ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") +
      '<option value="__otro">Otro (escríbelo)…</option></select>' +
      '<input type="text" class="otro-inp" data-act-campo="' + campo + '" aria-label="Escribe otro" placeholder="Escribe aquí" hidden>';
  }
  function htmlActividad(s, a, j) {
    var g = GR[a.grupo], abierta = actAbierta === a.id, ok = actCompleta(a);
    var agr = upd.metod.agrupamientos.length ? upd.metod.agrupamientos : L.agrupamientos;
    return '<details class="act' + (ok ? "" : " act-falta") + '" data-act="' + a.id + '"' + (abierta ? " open" : "") + '><summary><span class="act-nom">' + esc(a.nombre) + '</span> <span class="version">' + (g ? esc(g.nombre) + " · " : "") + esc(a.min) + " min</span> " +
      '<span class="' + (ok ? "ok" : "falta") + '">' + (ok ? "✓" : "⚠ Faltan momentos") + "</span></summary>" +
      '<div class="act-cuerpo">' +
      '<p class="lbl">Tres momentos de la actividad' + ayuda("momentos") + "</p>" +
      [["antes", "Antes"], ["durante", "Durante"], ["despues", "Después"]].map(function (m) {
        return '<label for="act-' + m[0] + "-" + a.id + '" class="mini">' + m[1] + '</label><textarea id="act-' + m[0] + "-" + a.id + '" data-act-campo="' + m[0] + '" rows="2" placeholder="Docente: …&#10;Alumnado: …">' + esc(a[m[0]]) + "</textarea>";
      }).join("") +
      '<div class="cuatro-col">' +
      '<div><label for="act-min-' + a.id + '" class="mini">Duración (min)</label>' + ayuda("actMin") + '<input type="number" min="5" max="240" step="5" id="act-min-' + a.id + '" data-act-campo="min" value="' + esc(a.min) + '"></div>' +
      '<div><label for="act-agr-' + a.id + '" class="mini">Agrupamiento</label>' + select("act-agr-" + a.id, agr, a.agrup).replace("<select ", '<select data-act-campo="agrup" ') + "</div>" +
      '<div><label for="act-ins-' + a.id + '" class="mini">Instrumento</label>' + ayuda("actInstr") + selOtro("act-ins-" + a.id, "instrumento", L.instrumentos, a.instrumento) + "</div>" +
      '<div><label for="act-mom-' + a.id + '" class="mini">Momento de la evaluación</label>' + ayuda("momento") + select("act-mom-" + a.id, L.momentos, a.momento).replace("<select ", '<select data-act-campo="momento" ') + "</div>" +
      '<div><label for="act-ev-' + a.id + '" class="mini">Evidencia</label>' + ayuda("evidencia") + selOtro("act-ev-" + a.id, "evidencia", B.evidencias, a.evidencia) + "</div>" +
      "</div>" +
      '<p class="lbl">Criterios que evalúa' + ayuda("saCrit") + "</p>" +
      ((s.crit || []).length ? checks("act-crit", s.crit.filter(function (k) { return CRIT[k]; }).map(function (k) { return { v: k, html: '<span class="cod">' + CRIT[k].area + " · " + CRIT[k].cod + ".</span> " + esc(CRIT[k].texto) }; }), a.criterios) : "<p><em>Vincula primero criterios a la situación de aprendizaje (arriba, en «Criterios, competencias y áreas que trabaja»).</em></p>") +
      '<p class="sa-acciones no-leer"><button type="button" class="btn btn-sec btn-peq" data-act-acc="subir" ' + (j ? "" : "disabled") + ' aria-label="Subir actividad">↑</button>' +
      '<button type="button" class="btn btn-sec btn-peq" data-act-acc="bajar" ' + (j < s.actividades.length - 1 ? "" : "disabled") + ' aria-label="Bajar actividad">↓</button>' +
      '<button type="button" class="btn btn-sec btn-peq" data-act-acc="borrar">Quitar actividad</button></p>' +
      "</div></details>";
  }
  function saPorId(id) { return upd.sas.concat(upd.borradores).filter(function (x) { return x.id === id; })[0]; }
  var saAbiertas = {}, ideasAbiertas = false, vincAbierto = {}, espAbierto = {};
  function saCompleta(s) { return !!(s.titulo && s.reto && (s.crit || []).length && s.actividades.length && s.actividades.every(actCompleta)); }
  function actPorId(s, id) { return s.actividades.filter(function (x) { return x.id === id; })[0]; }
  function refrescarResumenAct(s, a, el) {
    var sum = el.querySelector("summary"), ok = actCompleta(a), g = GR[a.grupo];
    sum.querySelector(".version").textContent = (g ? g.nombre + " · " : "") + a.min + " min";
    var est = sum.querySelector(".ok, .falta"); est.className = ok ? "ok" : "falta"; est.textContent = ok ? "✓" : "⚠ Faltan momentos";
    el.classList.toggle("act-falta", !ok);
    var tot = s.actividades.reduce(function (t, x) { return t + (parseInt(x.min, 10) || 0); }, 0);
    var cab = el.closest("[data-sa]").querySelector(".act-tit .version"); if (cab) cab.textContent = "(" + s.actividades.length + " · " + tot + " min en total)";
  }
  /* Búsqueda con holgura: sin tildes, por raíz de la palabra (pregunta, preguntas, preguntar),
     basta con que coincida una palabra y busca también en la descripción de la actividad. */
  var VACIAS = ["de", "del", "la", "las", "el", "los", "y", "e", "o", "u", "en", "con", "para", "por", "un", "una", "unos", "unas", "a", "al", "que", "se", "su", "sus", "lo", "le"];
  var SINONIMOS = { leer: "lectura libro cuento", lectura: "leer libro cuento", libro: "lectura cuento", cuento: "lectura libro cuentacuentos", video: "audiovisual proyeccion", proyeccion: "audiovisual video", pelicula: "audiovisual video",
    pregunta: "indagacion dialogo", preguntar: "indagacion dialogo", jugar: "juego", juego: "jugar", cancion: "musica", musica: "cancion", baile: "danza", bailar: "danza baile", danza: "baile",
    teatro: "dramatizacion titeres", excursion: "salida visita", salida: "visita excursion", visita: "salida", familia: "familias", abuelo: "abuelos mayores", dibujo: "plastica dibujar", pintar: "plastica pintura", reciclar: "residuos reciclaje", basura: "residuos",
    muneco: "titere titeres marioneta", marioneta: "titere titeres", titere: "muneco marioneta", disfraz: "dramatizacion juego simbolico", cantar: "cancion musica",
    mapa: "plano", plano: "mapa", foto: "fotografia", fotografia: "foto", tableta: "digital", ordenador: "digital", robot: "digital",
    planta: "huerto naturaleza", huerto: "planta", animal: "naturaleza", naturaleza: "natural huerto", oficio: "profesion trabajo", trabajo: "oficio", mercado: "tienda compra",
    tienda: "mercado compra", fiesta: "tradicion celebracion", tradicion: "fiesta", celebracion: "fiesta", norma: "asamblea acuerdos convivencia", emocion: "sentimientos",
    historia: "pasado antes", pasado: "antiguo historia", antiguo: "pasado", barrio: "entorno calle", calle: "barrio", mascota: "animal", agua: "experimento", cocina: "receta", receta: "cocina" };
  function normal(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function raiz(w) { return w.length > 5 ? w.slice(0, 5) : w.replace(/(es|s)$/, "").slice(0, 5); }
  function palabras(t) { return normal(t).split(/[^a-z0-9ñ]+/).filter(function (w) { return w.length > 1 && VACIAS.indexOf(w) < 0; }); }
  function textoBusqueda(g, x) {
    var p = g.p || {}; return [x[1], g.nombre, g.ev, g.ins].concat(["antes", "durante", "despues"].map(function (m) { return (p[m] || []).join(" "); })).join(" ");
  }
  function coincide(q, hay) {
    var toks = palabras(q); if (!toks.length) return true;
    var raices = {}; palabras(hay).forEach(function (w) { raices[raiz(w)] = 1; });
    return toks.some(function (t) {
      var cand = [t]; Object.keys(SINONIMOS).forEach(function (k) { if (raiz(k) === raiz(t)) cand = cand.concat(SINONIMOS[k].split(" ")); });
      return cand.some(function (c) { return raices[raiz(c)]; });
    });
  }
  function filtrarBanco(inp) {
    var q = inp.value.trim(), banco = inp.closest("[data-banco]"), res = banco.querySelector(".banco-resultados");
    banco.querySelectorAll(".banco-grupo").forEach(function (g) { g.hidden = !!q; });
    if (!q) { res.innerHTML = ""; return; }
    var prim = [], sec = [];
    banco.querySelectorAll(".banco-act").forEach(function (b) {
      var nom = b.dataset.nombre || "";
      if (coincide(q, nom)) prim.push(b); else if (coincide(q, b.dataset.busca || "")) sec.push(b);
    });
    function lista(arr) { return '<div class="banco-acts">' + arr.map(function (b) { return b.outerHTML.replace(" hidden", ""); }).join("") + "</div>"; }
    res.innerHTML = (prim.length ? '<p class="mini">Coinciden con el nombre (' + prim.length + ")</p>" + lista(prim) : "") +
      (sec.length ? '<details' + (prim.length ? "" : " open") + '><summary class="mini">Relacionadas por su descripción (' + sec.length + ")</summary>" + lista(sec) + "</details>" : "") +
      (!prim.length && !sec.length ? '<p class="version">No hay resultados. Prueba con otra palabra o escribe tu actividad abajo, en «Otra actividad».</p>' : "");
  }
  function htmlSA(s, i, borrador) {
    var esp = upd.metod.espacios.length ? upd.metod.espacios : L.espacios;
    var total = s.actividades.reduce(function (t, a) { return t + (parseInt(a.min, 10) || 0); }, 0);
    var abierta = borrador || !!saAbiertas[s.id], ok = saCompleta(s);
    var titulo = borrador ? "Tu adaptación de esta idea" : "Situación de aprendizaje " + (i + 1) + ': <span class="sa-tit-txt">' + (s.titulo ? esc(s.titulo) : '<span class="sin-titulo">sin título</span>') + "</span>";
    var resumen = '<span class="version">' + s.actividades.length + (s.actividades.length === 1 ? " actividad" : " actividades") + " · " + total + " min</span> " +
      '<span class="estado"><span class="' + (ok ? "ok" : "falta") + '">' + (ok ? "✓ Completa" : "⚠ Falta") + "</span></span>";
    var acciones = borrador
      ? '<button type="button" class="btn btn-peq" data-borrador="guardar">Guardar en mi UPD</button><button type="button" class="btn btn-sec btn-peq" data-borrador="eliminar">Eliminar</button>'
      : '<button type="button" class="btn btn-sec btn-peq" data-sa-acc="subir" ' + (i ? "" : "disabled") + ' aria-label="Subir">↑</button>' +
        '<button type="button" class="btn btn-sec btn-peq" data-sa-acc="bajar" ' + (i < upd.sas.length - 1 ? "" : "disabled") + ' aria-label="Bajar">↓</button>' +
        '<button type="button" class="btn btn-sec btn-peq" data-sa-acc="duplicar">Duplicar</button>' +
        '<button type="button" class="btn btn-sec btn-peq" data-sa-acc="borrar">Eliminar</button>';
    var cab = '<div class="sa-cab">' + (borrador ? "<h3>" + titulo + "</h3>" :
      '<h3><button type="button" class="sa-plegar" data-sa-plegar aria-expanded="' + abierta + '"><span aria-hidden="true">' + (abierta ? "▾" : "▸") + "</span> " + titulo + "</button></h3>") +
      '<div class="sa-acciones no-leer">' + acciones + (borrador ? "" : '<button type="button" class="btn btn-sec btn-peq" data-sa-plegar>' + (abierta ? "Recoger" : "Expandir") + "</button>") + "</div></div>" +
      '<p class="sa-resumen">' + resumen + "</p>";
    if (!abierta) return '<article class="sa sa-cerrada' + (ok ? "" : " sa-incompleta") + '" data-sa="' + s.id + '">' + cab + "</article>";
    return '<article class="sa' + (borrador ? " sa-borrador" : ok ? "" : " sa-incompleta") + '" data-sa="' + s.id + '">' + cab +
      '<div class="dos-col"><div><label for="sa-t-' + s.id + '">Título</label>' + ayuda("saTitulo") + '<input type="text" id="sa-t-' + s.id + '" data-sa-campo="titulo" value="' + esc(s.titulo) + '"></div>' +
          '<div><label for="sa-r-' + s.id + '">Reto o problema</label>' + ayuda("reto") + '<input type="text" id="sa-r-' + s.id + '" data-sa-campo="reto" value="' + esc(s.reto) + '"></div></div>' +
          htmlVinculoSA(s) +
          '<p class="lbl">Idea general de los tres momentos' + ayuda("momentosSA") + '</p>' +
          '<div class="tres-col">' + [["antes", "Antes"], ["durante", "Durante"], ["despues", "Después"]].map(function (m) {
            return '<div><label for="sa-' + m[0] + '-' + s.id + '" class="mini">' + m[1] + '</label><input type="text" id="sa-' + m[0] + '-' + s.id + '" data-sa-campo="' + m[0] + '" value="' + esc(s[m[0]] || "") + '" placeholder="Una línea"></div>';
          }).join("") + "</div>" +
          (function () { var ar = areasSA(s); return '<p class="sa-areas-auto"><strong>Áreas implicadas:</strong> <span class="sa-areas-txt">' + textoAreas(ar) + '</span> <span class="version">(se calculan a partir de los criterios vinculados)</span>' + ayuda("saAreas") + "</p>" +
            '<p class="estado sa-aviso-area"' + (ar.length === 1 ? "" : " hidden") + '><span class="falta">⚠ Solo implica un área. En Infantil se recomienda un enfoque globalizado: vincula también algún criterio de otra área.</span></p>'; })() +
          '<details class="sa-mas" data-esp="' + s.id + '"' + (espAbierto[s.id] ? " open" : "") + '><summary>Espacios</summary><p class="lbl">Espacio' + ayuda("saEsp") + '</p>' + checks("sa-esp", esp.concat(s.espacios.filter(function (x) { return esp.indexOf(x) < 0; })), s.espacios) + '<div class="otro"><label class="solo-lector" for="otro-esp-' + s.id + '">Otro espacio</label><input type="text" id="otro-esp-' + s.id + '" placeholder="Añadir otro espacio…"><button type="button" class="btn btn-sec btn-peq" data-otro-esp="' + s.id + '">+ Añadir</button></div>' + "</details>" +
          '<h4 class="act-tit">Actividades <span class="version">(' + s.actividades.length + " · " + total + " min en total)</span>" + ayuda("actividades") + "</h4>" +
          s.actividades.map(function (a, j) { return htmlActividad(s, a, j); }).join("") +
          '<p class="sa-eval"><strong>Evaluación de la situación de aprendizaje:</strong> <span class="sa-eval-txt">' + htmlEvalSA(s) + "</span>" + ayuda("evalSA") + "</p>" +
          '<p class="no-leer"><button type="button" class="btn btn-sec btn-peq" data-abrir-banco="' + s.id + '" aria-expanded="' + (panelSA === s.id) + '">+ Añadir actividad</button></p>' +
          (panelSA === s.id ? htmlBanco(s.id) : "") +
      (borrador ? '<p class="no-leer sa-pie"><button type="button" class="btn btn-peq" data-borrador="guardar">Guardar en mi UPD</button> <button type="button" class="btn btn-sec btn-peq" data-borrador="eliminar">Eliminar</button></p>' : '<p class="no-leer sa-pie"><button type="button" class="btn btn-sec btn-peq" data-sa-plegar>Recoger esta situación</button></p>') +
      "</article>";
  }
  function htmlBanco(saId) {
    var ordenEjes = L.ejes.map(function (e) { return e.id; });
    return '<div class="banco" data-banco="' + saId + '">' +
      '<label for="banco-buscar-' + saId + '" class="mini">Buscar actividad</label>' + ayuda("bancoAct") +
      '<input type="text" id="banco-buscar-' + saId + '" data-banco-buscar placeholder="Por ejemplo: títeres, museo, huerto, familia">' +
      '<p class="mini version">' + B.actividades.length + " actividades en " + B.grupos.length + " grupos, propuestas por la autora del recurso (no forman parte del currículo). Busca por cualquier palabra (no hace falta escribirla entera ni con tildes) o pulsa un grupo para verlo. Pulsa una actividad para añadirla.</p>" + '<div class="banco-resultados" aria-live="polite"></div>' +
      B.grupos.map(function (g) {
        var acts = B.actividades.filter(function (x) { return x[0] === g.id; });
        return '<details class="banco-grupo" data-grupo="' + g.id + '"><summary>' + esc(g.nombre) + (g.tipo === "eje" ? " (eje)" : "") + ' <span class="version">' + acts.length + (g.fuente ? " · " + esc(g.fuente) : "") + "</span></summary>" +
          '<div class="banco-acts">' + acts.map(function (x) {
            return '<button type="button" class="opc banco-act" data-busca="' + esc(textoBusqueda(g, x)) + '" data-nombre="' + esc(x[1] + " " + g.nombre) + '" data-add-act="' + esc(g.id) + "|" + esc(x[1]) + "|" + (x[2] || "") + '">' + esc(x[1]) + " · " + (x[2] || g.min) + " min</button>";
          }).join("") + "</div></details>";
      }).join("") +
      '<div class="otro"><label class="solo-lector" for="otra-act-' + saId + '">Otra actividad</label><input type="text" id="otra-act-' + saId + '" placeholder="Otra actividad…"><button type="button" class="btn btn-sec btn-peq" data-otra-act="' + saId + '">+ Añadir</button></div>' +
      "</div>";
  }

  /* ---------- pasos del asistente ---------- */
  var PASOS = [
    { id: "datos", titulo: "Datos y contexto" },
    { id: "areas", titulo: "Relación con las áreas" },
    { id: "competencias", titulo: "Competencias específicas" },
    { id: "criterios", titulo: "Criterios de evaluación" },
    { id: "contenidos", titulo: "Contenidos" },
    { id: "metodologia", titulo: "Metodología" },
    { id: "situaciones", titulo: "Situaciones de aprendizaje" },
    { id: "recursos", titulo: "Recursos" },
    { id: "evaluacion", titulo: "Evaluación" },
    { id: "diferencias", titulo: "Diferencias individuales (DUA)" },
    { id: "comprobar", titulo: "Comprobar" },
    { id: "generar", titulo: "Generar UPD" }
  ];
  function comprobaciones() {
    var areasOn = ["I", "II", "III"].filter(function (a) { return upd.areas[a].on; });
    var saOk = upd.sas.filter(saCompleta);
    var evalOk = upd.criterios.length && upd.criterios.every(function (c) {
      var e = upd.evaluacion[c], acts = actividadesDeCriterio(c);
      return acts.length && acts.every(function (x) { return x.a.instrumento && x.a.evidencia && x.a.momento; });
    });
    var m = upd.metod;
    return [
      { paso: 1, txt: "Título, ciclo, edad, trimestre y duración", ok: !!(upd.titulo && upd.ciclo && upd.edad && upd.trimestre && upd.duracion) },
      { paso: 1, txt: "Contexto del grupo y del centro", ok: upd.contexto.trim().length > 20 },
      { paso: 2, txt: "Relación con las tres áreas (enfoque globalizador)", ok: areasOn.length === 3 && areasOn.every(function (a) { return upd.areas[a].txt.trim(); }), aviso: areasOn.length && areasOn.length < 3 ? "Has marcado " + areasOn.length + " área(s). En Infantil se recomienda relacionar las tres." : "" },
      { paso: 3, txt: "Competencias específicas", ok: upd.competencias.length > 0 },
      { paso: 4, txt: "Criterios de evaluación", ok: upd.criterios.length > 0 },
      { paso: 5, txt: "Contenidos", ok: upd.contenidos.length > 0 },
      { paso: 6, txt: "Metodología (principios, estrategias, agrupamientos, espacios y tiempos)", ok: m.principios.length && m.estrategias.length && m.agrupamientos.length && m.espacios.length && m.tiempos.length },
      { paso: 7, txt: "Al menos 3 situaciones de aprendizaje completas (título, reto y actividades con sus tres momentos)", ok: saOk.length >= 3, aviso: saOk.length ? "Tienes " + saOk.length + " completa(s)." : "" },
      { paso: 8, txt: "Recursos", ok: upd.recursos.length > 0 },
      { paso: 9, txt: "Evaluación: cada criterio evaluado en alguna actividad, con instrumento, evidencia y momento", ok: !!evalOk },
      { paso: 10, txt: "Atención a las diferencias individuales (DUA)", ok: upd.dua.length > 0 }
    ];
  }

  /* ---------- vistas ---------- */
  function vInicio() {
    var ej = C.ejemploUPD;
    return '<p class="etiqueta-inst">Universidad Rey Juan Carlos · Área de Didáctica de las Ciencias Sociales</p><p class="etiqueta-autora">Dra. Cristina Prego de Oliver López</p>' +
      "<h1>Practica tu UPD</h1>" +
      '<p class="subtitulo">Asistente para diseñar Unidades de Programación Didáctica y situaciones de aprendizaje de conocimiento del medio social en Educación Infantil (LOMLOE · Comunidad de Madrid)</p>' +
      '<p class="version">Recurso educativo en abierto · Versión ' + esc(T.version) + " · Actualizado el " + esc(T.actualizado) + "</p>" +
      '<nav class="botones-inicio" aria-label="Elige qué quieres hacer">' +
      '<a class="btn-grande" href="#instrucciones"><strong>Instrucciones</strong><span>Qué es una UPD, normativa vigente y cómo usar el asistente</span></a>' +
      '<a class="btn-grande" href="#analiza"><strong>1. Analiza una UPD</strong><span>Comprueba si una UPD tiene todos sus elementos</span></a>' +
      '<a class="btn-grande" href="#crea/1"><strong>2. Crea tu UPD</strong><span>Diseña tu UPD y sus situaciones de aprendizaje, paso a paso</span></a></nav>' +
      '<section id="s-quees"><div class="seccion-leer"><h2>¿Qué es?</h2>' + btnAudio("#s-quees") + "</div>" +
      "<p>Es un recurso educativo en abierto que guía, paso a paso, el análisis y el diseño de Unidades de Programación Didáctica (UPD) para la etapa de Educación Infantil, conforme a la normativa curricular vigente en la Comunidad de Madrid.</p>" +
      "<p>Una <strong>Unidad de Programación Didáctica (UPD)</strong> es cada una de las unidades en que se organiza la programación didáctica en la Comunidad de Madrid. Incluye las competencias, los criterios de evaluación, los contenidos, la metodología, la evaluación y, dentro de ella, las <strong>situaciones de aprendizaje</strong>, término que emplea el currículo estatal (Real Decreto 95/2022).</p></section>" +
      '<section id="s-para"><div class="seccion-leer"><h2>¿Para qué sirve?</h2>' + btnAudio("#s-para") + "</div><ul>" +
      "<li><strong>Analizar</strong> una UPD y comprobar si incluye todos los elementos que exige la normativa.</li>" +
      "<li><strong>Crear</strong> una UPD propia a partir del texto del currículo (competencias, criterios y contenidos), con sus situaciones de aprendizaje, metodología, evaluación y atención a las diferencias individuales.</li>" +
      "<li><strong>Descargar</strong> la UPD en Word o PDF para el Prácticum, la preparación de oposiciones o la práctica docente.</li></ul></section>" +
      '<section id="s-marco"><div class="seccion-leer"><h2>¿Dónde se enmarca?</h2>' + btnAudio("#s-marco") + "</div>" +
      "<p>Se ha diseñado para la asignatura <strong>" + esc(T.asignatura) + "</strong> del Grado en Educación Infantil de la Universidad Rey Juan Carlos (Módulo II, Tema 4: Diseño de programaciones de conocimiento del medio, adaptadas a la etapa de Educación Infantil y a la normativa curricular).</p>" +
      "<p>Se basa en la Ley Orgánica 3/2020 (LOMLOE), el Real Decreto 95/2022, el Decreto 36/2022 y la Orden 460/2023 de la Comunidad de Madrid. Presta especial atención a los ejes del medio social: <strong>espacio, tiempo, patrimonio, ciudadanía y sostenibilidad</strong>.</p>" +
      '<div class="caja"><p><strong>Solo para la Comunidad de Madrid.</strong> Este recurso usa el currículo de Educación Infantil de la Comunidad de Madrid (Decreto 36/2022 y Orden 460/2023). No sirve para programar en otras comunidades autónomas, que tienen su propio currículo.</p></div>' +
      '</section>' +
      '<section id="s-incl"><div class="seccion-leer"><h2>Inclusión y accesibilidad</h2>' + btnAudio("#s-incl") + "</div>" +
      "<p>Este recurso se ha diseñado desde el enfoque de la <strong>inclusión educativa</strong> y conforme a los <strong>principios y pautas del Diseño Universal para el Aprendizaje (DUA 3.0, CAST, 2024)</strong>, que la normativa vigente establece como referencia para la atención a las diferencias individuales del alumnado. Ofrece múltiples formas de <strong>compromiso</strong> (retos y ejemplos cercanos), de <strong>representación</strong> (texto, audio, tamaño de letra, color de fondo y espaciado ajustables) y de <strong>acción y expresión</strong> (selección guiada o redacción libre, y exportación en Word o PDF). Es compatible con los lectores de pantalla habituales.</p>" +
      "<p>Para atender a las diferencias individuales del propio alumnado universitario, <strong>cada apartado incluye una ayuda opcional (?) a modo de andamiaje</strong>, con una pregunta guía y un ejemplo: quien la necesita la abre y quien no, avanza sin ella.</p></section>" +
      '<section class="autoria" aria-label="Autoría"><p><strong>Autora:</strong> Dra. Cristina Prego de Oliver López</p>' +
      "<p>Universidad Rey Juan Carlos · Área de Didáctica de las Ciencias Sociales</p>" +
      '<p><a href="mailto:cristina.prego@urjc.es">cristina.prego@urjc.es</a> · <a href="https://orcid.org/0000-0001-7997-7700" target="_blank" rel="noopener">ORCID 0000-0001-7997-7700</a> · <a href="https://pregodeoliver-lopez.com" target="_blank" rel="noopener">pregodeoliver-lopez.com</a></p>' +
      '<p><strong>Dirección del recurso:</strong> <a href="https://drcp-77.github.io/programacion-didactica-infantil/" target="_blank" rel="noopener">https://drcp-77.github.io/programacion-didactica-infantil/</a></p>' +
      '<p><strong>Privacidad:</strong> no requiere registro ni recoge datos. Todo lo que escribes se queda en tu dispositivo.</p>' +
      '<p><strong>Licencia:</strong> <a href="#licencia">CC BY-SA 4.0</a> · <a href="#licencia">Cómo citar</a></p></section>';
  }

  function vInstrucciones(sub) {
    var idxs = [["que", "1. Qué es una UPD"], ["normativa", "2. Normativa vigente"], ["ejes", "3. Los cinco ejes del medio social"],
      ["analiza", "4. Cómo usar «Analiza»"], ["crea", "5. Cómo usar «Crea»"], ["lectura", "6. Lectura y audio"], ["glosario", "7. Glosario"], ["mas", "8. Referencias, créditos y licencia"]];
    var h = "<h1>Instrucciones</h1><p>Lo esencial para usar el asistente por tu cuenta.</p>" +
      '<nav aria-label="Índice de las instrucciones"><ol class="indice">' + idxs.map(function (x) { return '<li><a href="#instrucciones/' + x[0] + '">' + x[1].replace(/^\d+\. /, "") + "</a></li>"; }).join("") + "</ol></nav>";
    function sec(id, titulo, cuerpo) { return '<section id="i-' + id + '"><div class="seccion-leer"><h2>' + titulo + "</h2>" + btnAudio("#i-" + id) + "</div>" + cuerpo + "</section>"; }
    h += sec("que", "1. Qué es una UPD",
      "<p>Es cada unidad de la programación didáctica en la Comunidad de Madrid. Recoge competencias, criterios, contenidos, metodología, evaluación, atención a las diferencias individuales y, <strong>dentro de ella, varias situaciones de aprendizaje</strong>.</p>");
    h += sec("normativa", "2. Normativa vigente",
      "<p>LOMLOE (LO 3/2020), Real Decreto 95/2022 (currículo estatal), Decreto 36/2022 (currículo de Madrid, el que usa este asistente) y Orden 460/2023 (Madrid). Revisada a " + esc(T.actualizado) + ". <a href=\"#referencias\">Enlaces</a>.</p>" +
      "<p><strong>Importante:</strong> en Madrid los criterios de evaluación son distintos en cada ciclo. Por eso el asistente solo muestra los del ciclo que elijas en el paso 1.</p>");
    h += sec("ejes", "3. Los cinco ejes del medio social",
      "<p>Espacio, tiempo, patrimonio, ciudadanía y sostenibilidad. Pulsa un eje para ver solo los criterios y contenidos relacionados, o «Todos los ejes» para ver un resumen. Una UPD no tiene que trabajar los cinco.</p>" +
      "<p><strong>Nota:</strong> las etiquetas de los ejes son una propuesta didáctica de este recurso, no forman parte del decreto. El texto de los criterios y contenidos sí es literal.</p>");
    h += sec("analiza", "4. Cómo usar «Analiza»",
      "<ol><li>Abre la UPD que vas a analizar (hay un enlace a la UPD oficial de Madrid).</li><li>Responde Sí, En parte o No a cada pregunta y añade una nota breve.</li><li>Revisa los ejes que trabaja.</li><li>Descarga tu análisis en Word.</li></ol>");
    h += sec("crea", "5. Cómo usar «Crea»",
      "<p>12 pasos. Avanza en orden o salta con la barra superior. Lo que escribes se guarda en tu navegador. En cada apartado, el botón <strong>?</strong> te da una pregunta guía y un ejemplo: úsalo siempre que lo necesites. Al final, «Generar UPD» muestra la vista previa y puedes descargarla en Word o PDF.</p>" +
      "<p><strong>Situaciones de aprendizaje (paso 7):</strong> en cada situación añade actividades desde el banco (" + B.actividades.length + " actividades en " + B.grupos.length + " grupos, con buscador) o escribe las tuyas. Cada actividad llega con sus tres momentos orientados (qué hace el docente y qué hace el alumnado), una duración en minutos y una propuesta de evaluación: adáptalas a tu grupo. En cada situación marcas qué criterios del paso 4 trabaja (sus competencias específicas y áreas se vinculan solas) y, en cada actividad, cuáles de ellos evalúa. Si al pulsar «Siguiente» queda algún criterio sin situación, la app te avisa y te deja vincularlo ahí mismo, y la evaluación del paso 9 se completa con lo que indiques en cada actividad (allí puedes revisarla, área por área).</p>" +
      "<p><strong>Avisos:</strong> el símbolo ⚠ en naranja señala algo que falta o que conviene revisar (por ejemplo, un criterio que ninguna actividad evalúa). No impide avanzar: es una ayuda para que la UPD quede coherente. ✓ en azul indica que el apartado está completo.</p>" +
      "<p><strong>Descargas:</strong> el navegador puede pedirte que confirmes la descarga del Word. Para el PDF se abre la ventana de impresión: elige «Guardar como PDF». Si tu navegador o la aplicación desde la que abres el recurso no permite imprimir, descarga el Word y guárdalo como PDF desde Word.</p>");
    h += sec("lectura", "6. Lectura y audio",
      "<p><strong>Aa Lectura</strong>: tamaño de letra, color de fondo, espaciado, voz y velocidad. <strong>🔊</strong>: lee la pantalla, el texto seleccionado o la ayuda. La voz depende de tu navegador (Edge y Chrome suelen tener las mejores).</p>");
    h += sec("glosario", "7. Glosario", "<dl>" + T.glosario.map(function (g) { return "<dt>" + esc(g[0]) + "</dt><dd>" + esc(g[1]) + "</dd>"; }).join("") + "</dl>");
    h += sec("mas", "8. Referencias, créditos y licencia", '<p><a href="#referencias">Referencias</a> · <a href="#creditos">Créditos</a> · <a href="#licencia">Licencia y cómo citar</a> · <a href="#accesibilidad">Accesibilidad</a></p>');
    h += '<p class="no-leer" style="margin-top:2rem"><a class="btn btn-sec" href="#inicio">⌂ Volver al inicio</a></p>';
    setTimeout(function () { if (sub) { var el = document.getElementById("i-" + sub); if (el) el.scrollIntoView(); } }, 30);
    return h;
  }

  function vReferencias() {
    return '<section id="v-ref"><div class="seccion-leer"><h1>Referencias</h1>' + btnAudio("#v-ref") + "</div><ul>" +
      T.referencias.map(function (r) { return "<li>" + r + "</li>"; }).join("") + "</ul></section>";
  }
  function vCreditos() {
    var filas = [
      ["Autoría, diseño pedagógico y contenidos", "Dra. Cristina Prego de Oliver López"],
      ["Afiliación", "Área de Didáctica de las Ciencias Sociales, Universidad Rey Juan Carlos"],
      ["Texto curricular", "Decreto 36/2022, Comunidad de Madrid, reproducido literalmente. Las disposiciones legales no son objeto de propiedad intelectual (art. 13 del Texto Refundido de la Ley de Propiedad Intelectual). En el título del bloque D del Área I (primer ciclo), «El niño en sociedad Sus primeras interacciones.», falta un punto en el original del BOCM; se reproduce tal cual."],
      ["Propuestas didácticas de la autora", "No forman parte del currículo: las etiquetas de ejes, el banco de actividades (con sus tres momentos, duraciones orientativas, evidencias e instrumentos sugeridos), las seis ideas de situaciones de aprendizaje y las ayudas con ejemplos. Se fundamentan en las referencias citadas en cada caso, que avalan el tipo de actividad o el enfoque, no las actividades concretas."],
      ["UPD de ejemplo", "Comunidad de Madrid (2023). Se enlaza al documento oficial; no se reproduce."],
      ["Desarrollo técnico", "Realizado con asistencia de inteligencia artificial (Claude, Anthropic), bajo diseño y supervisión de la autora."],
      ["Tipografía", "Inter, de Rasmus Andersson (SIL Open Font License 1.1)."],
      ["Colores", "Manual de identidad visual de la Universidad Rey Juan Carlos."],
      ["Biblioteca de código", "JSZip (licencia MIT o GPLv3), para generar los documentos Word."],
      ["Alojamiento", "GitHub Pages (GitHub, Inc.). El recurso no usa servidores propios ni bases de datos."],
      ["Dirección del recurso", '<a href="https://drcp-77.github.io/programacion-didactica-infantil/" target="_blank" rel="noopener">https://drcp-77.github.io/programacion-didactica-infantil/</a>'],
      ["Código fuente", '<a href="https://github.com/drcp-77/programacion-didactica-infantil" target="_blank" rel="noopener">https://github.com/drcp-77/programacion-didactica-infantil</a>']
    ];
    return "<h1>Créditos</h1><table class=\"tabla\"><tbody>" + filas.map(function (f) { return "<tr><th scope=\"row\">" + f[0] + "</th><td>" + f[1] + "</td></tr>"; }).join("") + "</tbody></table>";
  }
  function vLicencia() {
    return "<h1>Licencia y cómo citar</h1>" +
      '<p>Este recurso se publica con licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener">Creative Commons Atribución-CompartirIgual 4.0 Internacional (CC BY-SA 4.0)</a>: puedes usarlo, copiarlo y adaptarlo, también con fines comerciales, siempre que cites la autoría y compartas tus adaptaciones con la misma licencia.</p>' +
      "<h2>Cómo citar</h2><p>Encontrarás la cita, con el botón para copiarla, al pie de todas las pantallas.</p>" +
      '<h2>Dirección y código fuente</h2><p>Recurso: <a href="https://drcp-77.github.io/programacion-didactica-infantil/" target="_blank" rel="noopener">https://drcp-77.github.io/programacion-didactica-infantil/</a><br>Código fuente: <a href="https://github.com/drcp-77/programacion-didactica-infantil" target="_blank" rel="noopener">https://github.com/drcp-77/programacion-didactica-infantil</a></p>' +
      "<h2>Las UPD que crees</h2><p>Las UPD que elabores con este asistente son tuyas. Se agradece que mantengas la nota del pie de página que indica que se elaboraron con este recurso.</p>";
  }
  function vAccesibilidad() {
    return '<section id="v-acc"><div class="seccion-leer"><h1>Accesibilidad</h1>' + btnAudio("#v-acc") + "</div>" +
      "<p>En el diseño de este recurso se han tenido en cuenta las Pautas de Accesibilidad para el Contenido Web (WCAG 2.1). No se ha realizado una auditoría formal de conformidad.</p>" +
      '<p class="no-leer"><button type="button" class="btn" id="btn-abrir-lectura">Aa Opciones de lectura (tamaño, fondo, espaciado y voz)</button></p>' +
      "<ul><li>Navegación completa con teclado y enlace para saltar al contenido.</li><li>Etiquetas en todos los campos y estructura de títulos para lectores de pantalla.</li>" +
      "<li>Ampliación del texto hasta el doble, fondos de bajo contraste y espaciado amplio.</li><li>Lectura en voz alta de la pantalla, de la selección y de las ayudas.</li>" +
      "<li>El estado (completo o pendiente) se indica con texto e iconos, no solo con color.</li></ul>" +
      "<p><strong>Limitaciones conocidas:</strong> la voz depende del navegador y del dispositivo; los documentos descargados en Word usan estilos de título para facilitar su lectura con lectores de pantalla.</p>" + "</section>";
  }

  /* ---------- ANALIZA ---------- */
  var ITEMS_ANALISIS = [
    { id: "contexto", q: "¿Describe el contexto del grupo y del centro?", ay: "contexto" },
    { id: "areas", q: "¿Se relaciona con las tres áreas de forma globalizada?", ay: "areas" },
    { id: "competencias", q: "¿Indica las competencias específicas?", ay: "competencias" },
    { id: "criterios", q: "¿Selecciona criterios de evaluación relevantes (no todos)?", ay: "criterios" },
    { id: "contenidos", q: "¿Recoge los contenidos del ciclo?", ay: "contenidos" },
    { id: "metodologia", q: "¿Hace explícita la metodología (principios, estrategias, agrupamientos, espacios y tiempos)?", ay: "estrategias" },
    { id: "sa", q: "¿Incluye situaciones de aprendizaje con un reto, conectadas con la vida real y que impliquen varias áreas?", ay: "sa" },
    { id: "recursos", q: "¿Concreta los recursos?", ay: "recursos" },
    { id: "evaluacion", q: "¿Indica instrumentos y momentos de evaluación para los criterios?", ay: "evaluacion" },
    { id: "diferencias", q: "¿Contempla la atención a las diferencias individuales (DUA)?", ay: "dua" }
  ];
  var analisis = leer("ptu_analisis", { nombre: "", items: {}, ejes: "" });
  function vAnaliza() {
    var ej = C.ejemploUPD, usados = ej.criterios;
    var h = '<section id="v-an-intro"><div class="seccion-leer"><h1>1. Analiza una UPD</h1>' + btnAudio("#v-an-intro") + "</div>" +
      "<p>Vas a comprobar si una UPD incluye todos los elementos que exige la normativa vigente (Real Decreto 95/2022, Decreto 36/2022 y Orden 460/2023 de la Comunidad de Madrid) y qué ejes del medio social trabaja.</p>" +
      '<div class="caja"><p><strong>UPD oficial de ejemplo:</strong> «' + esc(ej.titulo) + "» (" + esc(ej.datos) + '). <a href="' + ej.enlace + '" target="_blank" rel="noopener">Abrir el PDF de la Comunidad de Madrid</a>. Ábrelo en otra pestaña y analízalo con este checklist.</p></div>' +
      "</section>" +
      avisoProvisional() +
      '<label for="an-nombre">UPD que analizas</label>' + ayuda("anNombre") + '<input type="text" id="an-nombre" value="' + esc(analisis.nombre) + '" placeholder="Por ejemplo: ¿Quién cuida de mi barrio? (Comunidad de Madrid)">' +
      "<h2>Checklist</h2>";
    ITEMS_ANALISIS.forEach(function (it, i) {
      var r = analisis.items[it.id] || { resp: "", nota: "" };
      h += '<fieldset class="check-analisis"><legend class="pregunta">' + (i + 1) + ". " + esc(it.q) + ayuda(it.ay) + '</legend><div class="opciones">' +
        [["si", "Sí"], ["parcial", "En parte"], ["no", "No"]].map(function (o) {
          return '<label><input type="radio" name="an-' + it.id + '" value="' + o[0] + '"' + (r.resp === o[0] ? " checked" : "") + "> " + o[1] + "</label>";
        }).join("") + "</div>" +
        '<label class="solo-lector" for="an-nota-' + it.id + '">Nota</label><textarea id="an-nota-' + it.id + '" data-nota="' + it.id + '" placeholder="Qué has visto (opcional)">' + esc(r.nota) + "</textarea></fieldset>";
    });
    h += '<h2>¿Qué ejes del medio social trabaja?' + ayuda("ejes") + "</h2>" +
      "<p>Pulsa un eje para ver los criterios y contenidos del decreto relacionados. Los que usa la UPD de ejemplo aparecen marcados con una barra azul. Recuerda: una UPD no tiene que trabajar los cinco ejes.</p>" +
      '<div id="an-ejes">' + bloqueEjesAnaliza(usados) + "</div>" +
      '<label for="an-ejes-txt">Conclusión: ¿qué ejes trabaja y a través de qué criterios?</label>' + ayuda("anConclusion") + '<textarea id="an-ejes-txt">' + esc(analisis.ejes) + "</textarea>" +
      '<div class="nav-pasos"><a class="btn btn-sec" href="#inicio">⌂ Volver al inicio</a><span><button type="button" class="btn btn-sec" id="an-borrar">Borrar análisis</button> <button type="button" class="btn" id="an-word">Descargar mi análisis (Word)</button></span></div>';
    return h;
  }
  function bloqueEjesAnaliza(usados) {
    var h = botonesEjes();
    if (filtroEjes.length === L.ejes.length) return h + tablaEjes(usados, "Los usa la UPD de ejemplo");
    if (!filtroEjes.length) return h + "<p><em>Elige un eje para ver la lista.</em></p>";
    var crit = Object.keys(CRIT).filter(function (k) { return pasaFiltro(CRIT[k]); });
    var cont = Object.keys(CONT).filter(function (k) { return pasaFiltro(CONT[k]); });
    h += "<h3>Criterios de evaluación</h3><ul class=\"lista-check\">" + (crit.map(function (k) {
      var c = CRIT[k];
      return '<li><label class="' + (idx(usados, k) ? "en-upd" : "") + '" style="cursor:default"><span class="cod">' + c.area + " · " + c.cod + ".</span><span>" + '<em class="version">(' + (c.ciclo === "1" ? "1.er ciclo" : "2.º ciclo") + ")</em> " + esc(c.texto) + marcaProv(c) + (idx(usados, k) ? " <strong>(la usa la UPD)</strong>" : "") + " <em>[" + c.ejes.map(nombreEje).join(", ") + "]</em></span></label></li>";
    }).join("") || "<li>Ninguno</li>") + "</ul>";
    h += "<h3>Contenidos</h3><ul class=\"lista-check\">" + (cont.map(function (k) {
      var c = CONT[k];
      return '<li><label style="cursor:default"><span class="cod">' + c.area + "</span><span>" + esc(c.texto) + marcaProv(c) + " <em>[" + c.ejes.map(nombreEje).join(", ") + "]</em></span></label></li>";
    }).join("") || "<li>Ninguno</li>") + "</ul>";
    return h;
  }
  function enlazarAnaliza() {
    var cont = document.getElementById("an-ejes");
    cont.addEventListener("click", function (e) { var b = e.target.closest("[data-eje]"); if (b) manejarEje(b, function () { cont.innerHTML = bloqueEjesAnaliza(C.ejemploUPD.criterios); }); });
    app.oninput = guardarAnalisis;
    app.onchange = guardarAnalisis;
    document.getElementById("an-borrar").addEventListener("click", function () {
      if (this.dataset.conf) { analisis = { nombre: "", items: {}, ejes: "" }; guardar("ptu_analisis", analisis); render(); }
      else { this.dataset.conf = "1"; this.textContent = "Pulsa otra vez para confirmar"; }
    });
    document.getElementById("an-word").addEventListener("click", function () {
      var nombre = analisis.nombre || ("«" + C.ejemploUPD.titulo + "»");
      var ej = C.ejemploUPD, esEjemplo = !analisis.nombre || /barrio/i.test(analisis.nombre);
      var bl = [{ t: "h1", x: "Análisis de la UPD: " + nombre }];
      if (esEjemplo) bl.push({ t: "p", x: "UPD analizada: Comunidad de Madrid (2023). " + ej.titulo + " (" + ej.datos + "). " + ej.enlace });
      bl.push({ t: "p", x: NORMATIVA_REF });
      bl.push({ t: "tabla", cab: ["Elemento", "¿Lo incluye?", "Observaciones"], filas: ITEMS_ANALISIS.map(function (it, i) {
        var r = analisis.items[it.id] || {}; return [(i + 1) + ". " + it.q, { si: "Sí", parcial: "En parte", no: "No" }[r.resp] || "Sin responder", r.nota || ""];
      }) });
      bl.push({ t: "h2", x: "Ejes del medio social" }, { t: "p", x: analisis.ejes || "Sin responder" });
      bl.push({ t: "h2", x: "Recurso utilizado" }, { t: "p", x: "Análisis elaborado con el recurso educativo en abierto:" }, { t: "p", x: citaTexto() });
      DOCX.descargar(bl, "Analisis_UPD.docx", "Análisis elaborado con Practica tu UPD · Prego de Oliver López (2026) · CC BY-SA 4.0 · https://drcp-77.github.io/programacion-didactica-infantil/ · pregodeoliver-lopez.com", "Análisis de UPD");
    });
    colocarFichas();
  }
  function guardarAnalisis(e) {
    var t = e.target;
    if (t.id === "an-nombre") analisis.nombre = t.value;
    else if (t.id === "an-ejes-txt") analisis.ejes = t.value;
    else if (t.name && t.name.indexOf("an-") === 0) { var k = t.name.slice(3); analisis.items[k] = analisis.items[k] || { resp: "", nota: "" }; analisis.items[k].resp = t.value; }
    else if (t.dataset && t.dataset.nota) { var n = t.dataset.nota; analisis.items[n] = analisis.items[n] || { resp: "", nota: "" }; analisis.items[n].nota = t.value; }
    else return;
    guardar("ptu_analisis", analisis);
  }

  /* ---------- CREA ---------- */
  function vCrea(n) {
    n = Math.min(Math.max(parseInt(n, 10) || 1, 1), 12);
    var p = PASOS[n - 1], chk = comprobaciones();
    var hechoPaso = function (i) { var cs = chk.filter(function (c) { return c.paso === i; }); return cs.length && cs.every(function (c) { return c.ok; }); };
    var h = '<h1 class="solo-lector">2. Crea tu UPD</h1><nav aria-label="Pasos del asistente"><ol class="progreso">' + PASOS.map(function (q, i) {
      return '<li><button type="button" data-ir="' + (i + 1) + '"' + (i + 1 === n ? ' aria-current="step"' : "") + (hechoPaso(i + 1) ? ' class="hecho"' : "") + ">" + (i + 1) + ". " + q.titulo + "</button></li>";
    }).join("") + "</ol></nav>";
    h += '<section id="paso"><div class="seccion-leer"><h2 style="margin-top:0">Paso ' + n + " de 12. " + p.titulo + "</h2>" + btnAudio("#paso") + "</div>";
    h += PASO_HTML[p.id]() + "</section>";
    h += '<div class="nav-pasos">' + (n > 1 ? '<button type="button" class="btn btn-sec" data-ir="' + (n - 1) + '">← Anterior</button>' : '<a class="btn btn-sec" href="#inicio">⌂ Volver al inicio</a>') +
      (n < 12 ? '<button type="button" class="btn" data-ir="' + (n + 1) + '">Siguiente →</button>' : "<span></span>") + "</div>";
    return h;
  }
  var PASO_HTML = {
    datos: function () {
      var ciclo = L.ciclos.filter(function (c) { return c.nombre === upd.ciclo; })[0];
      return '<p class="intro-paso">Empieza por identificar tu UPD. Las situaciones de aprendizaje las añadirás en el paso 7, dentro de la UPD.</p>' +
        '<label for="f-titulo">Título de la UPD</label>' + ayuda("titulo") + '<input type="text" id="f-titulo" data-campo="titulo" value="' + esc(upd.titulo) + '">' +
        '<div class="dos-col"><div><label for="f-docente">Docente que elabora la UPD</label>' + ayuda("docente") + '<input type="text" id="f-docente" data-campo="docente" autocomplete="name" value="' + esc(upd.docente || "") + '"></div>' +
        '<div><label for="f-centro">Centro educativo</label>' + ayuda("centro") + '<input type="text" id="f-centro" data-campo="centro" autocomplete="organization" value="' + esc(upd.centro || "") + '"></div>' +
        '<div><label for="f-localidad">Localidad</label><input type="text" id="f-localidad" data-campo="localidad" value="' + esc(upd.localidad || "") + '"></div>' +
        '<div><label for="f-curso">Curso escolar</label><input type="text" id="f-curso" data-campo="curso" placeholder="Por ejemplo: 2026-2027" value="' + esc(upd.curso || "") + '"></div></div>' +
        '<div class="dos-col"><div><label for="f-ciclo">Ciclo</label>' + ayuda("ciclo") + select("f-ciclo", L.ciclos.map(function (c) { return c.nombre; }), upd.ciclo) + "</div>" +
        '<div><label for="f-edad">Edad</label>' + ayuda("edad") + select("f-edad", ciclo ? ciclo.edades : [], upd.edad, ciclo ? "Elige una opción" : "Elige antes el ciclo") + "</div>" +
        '<div><label for="f-trimestre">Trimestre</label>' + ayuda("trimestre") + select("f-trimestre", L.trimestres, upd.trimestre) + "</div>" +
        '<div><label for="f-duracion">Duración</label>' + ayuda("duracion") + select("f-duracion", L.duraciones, upd.duracion) + "</div></div>" +
        '<label for="f-contexto">Contexto del grupo y del centro</label>' + ayuda("contexto") + '<textarea id="f-contexto" data-campo="contexto">' + esc(upd.contexto) + "</textarea>";
    },
    areas: function () {
      return '<p class="intro-paso">En Educación Infantil se trabaja de forma globalizada: tu UPD debe relacionarse con las tres áreas. Marca cada área y explica en una o dos frases qué aporta.</p>' +
        C.areas.map(function (a) {
          var s = upd.areas[a.id];
          return '<div class="grupo-area"><label><input type="checkbox" data-area-on="' + a.id + '"' + (s.on ? " checked" : "") + "> Área " + a.id + ". " + esc(a.nombre) + "</label>" + ayuda("area" + a.id) +
            (s.on ? '<label for="f-area-' + a.id + '" class="solo-lector">Relación con el área ' + a.id + '</label><textarea id="f-area-' + a.id + '" data-area-txt="' + a.id + '" placeholder="¿Qué aporta esta área a tu UPD? Una o dos frases.">' + esc(s.txt) + "</textarea>" : "") + "</div>";
        }).join("");
    },
    competencias: function () {
      return '<p class="intro-paso">Cada área tiene varias competencias específicas (' + C.areas.map(function (a) { return "Área " + a.id + ": " + a.competencias.length; }).join("; ") + '). Marca las que trabaja tu UPD; lo habitual es elegir una o dos por área. El texto es el literal del decreto.' + ayuda("competencias") + "</p>" + avisoProvisional() +
        C.areas.map(function (a) {
          return '<div class="grupo-area"><h3>Área ' + a.id + ". " + esc(a.nombre) + ayuda("comp" + a.id) + "</h3>" +
            checks("comp", a.competencias.map(function (c) { var id = a.id + "-" + c.cod; return { v: id, html: '<span class="cod">' + c.cod + ".</span> " + esc(c.texto) + marcaProv(c) }; }), upd.competencias) + "</div>";
        }).join("");
    },
    criterios: function () {
      if (!upd.competencias.length) return '<div class="caja aviso"><p>Primero elige competencias en el <button type="button" class="enlace-btn" data-ir="3">paso 3</button>. Aquí solo aparecen los criterios de las competencias elegidas.</p></div>';
      return '<p class="intro-paso">Marca solo los criterios que vas a trabajar y evaluar en esta UPD.' + ayuda("criterios") + "</p>" + avisoProvisional() +
        (cicloActual() ? "" : '<div class="caja aviso"><p>En la Comunidad de Madrid los criterios de evaluación son distintos en cada ciclo. Elige el ciclo en el <button type="button" class="enlace-btn" data-ir="1">paso 1</button> para ver solo los tuyos.</p></div>') +
        '<p class="lbl">Filtrar por ejes del medio social' + ayuda("ejes") + "</p>" + '<div id="zona-crit">' + listaCriterios() + "</div>";
    },
    contenidos: function () {
      return '<p class="intro-paso">Marca los contenidos que trabaja tu UPD. Puedes buscar por palabra o filtrar por ejes.' + ayuda("contenidos") + "</p>" + avisoProvisional() +
        '<div class="buscador"><div style="flex:1"><label for="f-buscar">Buscar en los contenidos</label>' + ayuda("buscar") + '<input type="text" id="f-buscar" placeholder="Por ejemplo: tradiciones, barrio, residuos"></div></div>' +
        '<p class="lbl">Filtrar por ejes del medio social' + ayuda("ejes") + "</p>" + '<div id="zona-cont">' + listaContenidos("") + "</div>";
    },
    metodologia: function () {
      function grupo(clave, titulo, lista, conOtro) {
        var todas = lista.concat(upd.extras[clave] || []);
        return '<div class="grupo-area"><h3>' + titulo + ayuda(clave) + "</h3>" + checks("met-" + clave, todas, upd.metod[clave]) + (conOtro ? otroCampo(clave) : "") + "</div>";
      }
      return '<p class="intro-paso">Haz explícito cómo vas a enseñar. Marca las opciones y añade las tuyas si no están.</p>' +
        grupo("principios", "Principios pedagógicos", L.principios, true) + grupo("estrategias", "Estrategias", L.estrategias, true) +
        grupo("agrupamientos", "Agrupamientos", L.agrupamientos, false) + grupo("espacios", "Espacios", L.espacios, true) + grupo("tiempos", "Tiempos", L.tiempos, true);
    },
    situaciones: function () {
      var h = '<p class="intro-paso">Las situaciones de aprendizaje van dentro de tu UPD (mínimo 3). Cada situación tiene un reto, una idea general de sus tres momentos y varias actividades. Cada actividad tiene, a su vez, su antes, durante y después, su duración y su evaluación.' + ayuda("sa") + "</p>";
      h += '<details class="ideas"' + (ideasAbiertas ? " open" : "") + '><summary>Ideas de situaciones de aprendizaje (' + T.ideasSA.length + ' ejemplos para adaptar)</summary>' +
        '<p class="version">Son propuestas de la autora del recurso, no del currículo: úsalas como punto de partida y adáptalas a tu grupo y a tu tema. La organización en antes, durante y después se inspira en Parejo et al. (2021).</p>' +
        T.ideasSA.map(function (d, i) {
          return '<div class="idea" id="idea-' + i + '"><div class="seccion-leer"><h3>' + esc(d.titulo) + ' <span class="version">(' + esc(d.eje) + ')</span></h3>' + btnAudio("#idea-" + i) + '</div>' +
            '<p><strong>Reto:</strong> ' + esc(d.reto) + '</p>' +
            [["antes", "Antes"], ["durante", "Durante"], ["despues", "Después"]].map(function (m) {
              return '<p><strong>' + m[1] + '.</strong> Docente: ' + esc(d[m[0]].d) + ' Alumnado: ' + esc(d[m[0]].a) + '</p>';
            }).join("") +
            '<p class="no-leer"><button type="button" class="btn btn-sec btn-peq" data-usar-idea="' + i + '">Usar como punto de partida</button></p>' +
            upd.borradores.filter(function (b) { return b.idea === i; }).map(function (b) { return htmlSA(b, -1, true); }).join("") + "</div>";
        }).join("") + "</details>";
      h += datalists();
      if (!upd.sas.length) h += "<p><em>Todavía no hay situaciones de aprendizaje.</em></p>";
      var esp = upd.metod.espacios.length ? upd.metod.espacios : L.espacios;
      if (upd.sas.length > 1) h += '<p class="no-leer sa-todas"><button type="button" class="btn btn-sec btn-peq" data-sa-todas="abrir">Expandir todas</button> <button type="button" class="btn btn-sec btn-peq" data-sa-todas="cerrar">Recoger todas</button></p>';
      upd.sas.forEach(function (s, i) { h += htmlSA(s, i, false); });
      h += '<p class="no-leer"><button type="button" class="btn" id="sa-anadir">+ Añadir situación de aprendizaje</button></p>';
      return h;
    },
    recursos: function () {
      return '<p class="intro-paso">Marca los recursos que necesitas y añade los tuyos.' + ayuda("recursos") + "</p>" +
        Object.keys(L.recursos).map(function (cat) {
          var clave = "rec-" + cat.replace(/[^A-Za-z]/g, ""), propios = upd.extras[clave] || [];
          return '<div class="grupo-area"><h3>' + cat + ayuda("rec" + cat.replace(/[^A-Za-z]/g, "")) + "</h3>" + checks("rec", L.recursos[cat].concat(propios), upd.recursos) + otroCampo(clave) + "</div>"; }).join("") +
        '<div class="grupo-area"><h3>Otros recursos' + ayuda("recOtros") + '</h3>' + checks("rec", upd.extras.recursos, upd.recursos) + otroCampo("recursos") + "</div>";
    },
    evaluacion: function () {
      if (!upd.criterios.length) return '<div class="caja aviso"><p>Primero elige criterios en el <button type="button" class="enlace-btn" data-ir="4">paso 4</button>.</p></div>';
      var h = '<p class="intro-paso">En Educación Infantil la evaluación es global, continua y formativa, y la observación directa y sistemática es la técnica principal (Real Decreto 95/2022, art. 12). Aquí tienes el resumen, área por área: para cada criterio, las actividades de sus situaciones de aprendizaje. Marca qué actividades lo evalúan (una o varias). El instrumento, la evidencia y el momento son los que pusiste en cada actividad en el paso 7.' + ayuda("evaluacion") + "</p>";
      C.areas.forEach(function (ar) {
        var crits = upd.criterios.filter(function (k) { return CRIT[k] && CRIT[k].area === ar.id; });
        if (!crits.length) return;
        h += '<h3 class="eval-area">Área ' + ar.id + ". " + esc(ar.nombre) + "</h3>";
        crits.forEach(function (k) {
          var sas = upd.sas.filter(function (x) { return (x.crit || []).indexOf(k) >= 0; });
          h += '<div class="grupo-area" data-eval="' + k + '"><p><span class="cod">' + CRIT[k].cod + ".</span> " + esc(CRIT[k].texto) + "</p>";
          if (!sas.length) {
            var opts = upd.sas.map(function (x, i) { return '<option value="' + x.id + '">SA ' + (i + 1) + (x.titulo ? ". " + esc(x.titulo) : "") + "</option>"; }).join("");
            h += '<p class="estado"><span class="falta">⚠ Este criterio no está vinculado a ninguna situación de aprendizaje.</span></p>' +
              '<div class="crit-ctrl no-leer">' + (opts ? '<label class="mini" for="vsa9-' + k.replace(/[^\w]/g, "_") + '">Vincúlalo a una situación de aprendizaje</label><select id="vsa9-' + k.replace(/[^\w]/g, "_") + '" data-vincular-sa="' + k + '"><option value="">Elige la situación…</option>' + opts + "</select>" : "") +
              '<button type="button" class="btn btn-sec btn-peq" data-quitar-crit="' + k + '">Quitar este criterio de la UPD</button></div>';
          }
          sas.forEach(function (x) {
            var n = upd.sas.indexOf(x) + 1;
            var faltaSA = []; if (!x.titulo) faltaSA.push("sin título"); if (!x.reto) faltaSA.push("sin reto");
            h += '<p class="eval-sa">SA ' + n + ":" + (x.titulo ? " " + esc(x.titulo) : "") + (faltaSA.length ? ' <span class="falta">⚠ ' + faltaSA.join(" · ") + "</span>" : "") + "</p>";
            if (!x.actividades.length) { h += '<p class="estado"><span class="falta">⚠ Esta situación aún no tiene actividades.</span></p>'; return; }
            h += '<ul class="lista-check eval-acts">' + x.actividades.map(function (a) {
              var on = a.criterios.indexOf(k) >= 0;
              var det = [a.instrumento, a.evidencia, a.momento ? "evaluación " + a.momento.toLowerCase() : "", a.min ? a.min + " min" : ""].filter(Boolean);
              var falta = [];
              if (!a.instrumento) falta.push("sin instrumento"); if (!a.evidencia) falta.push("sin evidencia"); if (!a.momento) falta.push("sin momento de evaluación");
              if (!a.min) falta.push("sin duración");
              var mf = [["antes", "antes"], ["durante", "durante"], ["despues", "después"]].filter(function (m) { return !a[m[0]]; }).map(function (m) { return m[1]; });
              if (mf.length) falta.push("sin " + listaAreas(mf));
              return '<li><label><input type="checkbox" name="ev-act" value="' + x.id + "|" + a.id + '"' + (on ? " checked" : "") + "><span><strong>" + esc(a.nombre) + '</strong> <span class="version">' + esc(det.join(" · ")) + "</span>" +
                (falta.length ? '<span class="falta eval-falta">⚠ ' + esc(falta.join(" · ")) + ' <button type="button" class="enlace-btn no-leer" data-ir="7">completar en el paso 7</button></span>' : "") + "</span></label></li>";
            }).join("") + "</ul>";
          });
          if (sas.length && !actividadesDeCriterio(k).length) h += '<p class="estado"><span class="falta">⚠ Marca al menos una actividad que evalúe este criterio.</span></p>';
          h += "</div>";
        });
      });
      return h;
    },
    diferencias: function () {
      return '<p class="intro-paso">Diseña desde el principio para todo el alumnado. Marca las pautas DUA que aplicas y concreta tus medidas.' + ayuda("dua") + "</p>" +
        L.dua.map(function (pr) {
          return '<div class="grupo-area"><h3>' + esc(pr.principio) + ayuda(pr.ayuda) + "</h3>" + checks("dua", pr.pautas.map(function (p) { return { v: p.cod, html: "<strong>Pauta " + p.cod + ". " + esc(p.nombre) + ".</strong> <span class=\"version\">Ejemplo: " + esc(p.ej) + "</span>" }; }), upd.dua) + "</div>";
        }).join("") + '<p class="version">Principios y pautas según CAST (2024), Pautas DUA 3.0.</p>' +
        '<label for="f-medidas">Medidas propias para tu grupo</label>' + ayuda("medidas") + '<textarea id="f-medidas" data-campo="medidas">' + esc(upd.medidas) + "</textarea>";
    },
    comprobar: function () {
      var chk = comprobaciones(), ok = chk.filter(function (c) { return c.ok; }).length;
      return '<p class="intro-paso">Revisa qué tienes completo y qué te falta.' + ayuda("comprobar") + "</p><p>Tienes completos <strong>" + ok + " de " + chk.length + "</strong> elementos.</p><ul class=\"estado\">" + chk.map(function (c) {
        return "<li><span class=\"ico " + (c.ok ? "ok" : "falta") + "\">" + (c.ok ? "✓ Completo" : "⚠ Falta") + "</span><span>" + esc(c.txt) + (c.aviso ? " <em>(" + esc(c.aviso) + ")</em>" : "") +
          (c.ok ? "" : ' <button type="button" class="enlace-btn no-leer" data-ir="' + c.paso + '">Ir al paso ' + c.paso + "</button>") + "</span></li>";
      }).join("") + "</ul>";
    },
    generar: function () {
      var falta = comprobaciones().filter(function (c) { return !c.ok; });
      return (falta.length ? '<div class="caja aviso"><p><strong>Faltan ' + falta.length + " elemento(s).</strong> Puedes generar la UPD igualmente; los huecos aparecerán marcados. <button type=\"button\" class=\"enlace-btn\" data-ir=\"11\">Ver qué falta</button></p></div>" : "") +
        '<p class="intro-paso">Genera la vista previa de tu UPD completa.' + ayuda("generar") + "</p>" +
        '<p class="no-leer"><button type="button" class="btn" id="btn-generar">Generar UPD</button></p><div id="zona-doc"></div>';
    }
  };

  function cicloActual() { return (L.ciclos.filter(function (c) { return c.nombre === upd.ciclo; })[0] || {}).id || ""; }
  function listaCriterios() {
    var h = botonesEjes();
    if (filtroEjes.length === L.ejes.length) h += tablaEjes(upd.criterios.concat(upd.contenidos), "Ya en tu UPD", cicloActual());
    C.areas.forEach(function (a) {
      var comps = a.competencias.filter(function (c) { return idx(upd.competencias, a.id + "-" + c.cod); });
      if (!comps.length) return;
      var bloques = comps.map(function (c) {
        var cicloSel = cicloActual();
        var crits = Object.keys(c.criterios).filter(function (ci) { return !cicloSel || ci === cicloSel; }).reduce(function (acc, ci) {
          return acc.concat(c.criterios[ci].map(function (cr) { return CRIT[a.id + "-" + ci + "-" + cr.cod]; }));
        }, []).filter(pasaFiltro);
        if (!crits.length) return "";
        return "<p class=\"lbl\">Competencia " + c.cod + "</p>" + checks("crit", crits.map(function (cr) {
          return { v: cr.id, html: '<span class="cod">' + cr.cod + ".</span> " + (cicloActual() ? "" : '<em class="version">(' + (cr.ciclo === "1" ? "1.er ciclo" : "2.º ciclo") + ")</em> ") + esc(cr.texto) + marcaProv(cr) + (cr.ejes.length ? ' <em class="version">[' + cr.ejes.map(nombreEje).join(", ") + "]</em>" : "") };
        }), upd.criterios, { resaltar: upd.criterios });
      }).join("");
      if (bloques) h += '<div class="grupo-area"><h3>Área ' + a.id + ". " + esc(a.nombre) + "</h3>" + bloques + "</div>";
    });
    return h;
  }
  function listaContenidos(q) {
    var h = botonesEjes(), qn = (q || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    var cicloId = (L.ciclos.filter(function (c) { return c.nombre === upd.ciclo; })[0] || {}).id;
    if (filtroEjes.length === L.ejes.length) h += tablaEjes(upd.criterios.concat(upd.contenidos), "Ya en tu UPD", cicloActual());
    var hay = false;
    C.areas.forEach(function (a) {
      var html = "";
      a.contenidos.forEach(function (b) {
        var its = b.items.map(function (i) { return CONT[i.id]; }).filter(function (c) {
          if (cicloId && c.ciclo && c.ciclo !== cicloId) return false;
          if (!pasaFiltro(c)) return false;
          if (qn && c.texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").indexOf(qn) < 0) return false;
          return true;
        });
        if (its.length) { hay = true; html += '<p class="lbl">' + esc(b.bloque) + "</p>" + checks("cont", its.map(function (c) { return { v: c.id, html: esc(c.texto) + marcaProv(c) + (c.ejes.length ? ' <em class="version">[' + c.ejes.map(nombreEje).join(", ") + "]</em>" : "") }; }), upd.contenidos); }
      });
      if (html) h += '<div class="grupo-area"><h3>Área ' + a.id + ". " + esc(a.nombre) + "</h3>" + html + "</div>";
    });
    if (!hay) h += "<p><em>No hay contenidos con ese filtro.</em></p>";
    return h;
  }

  /* --- documento de la UPD (vista previa y Word) --- */
  function datosDoc() {
    var v = function (x) { return x && String(x).trim() ? x : null; };
    var s = [];
    s.push({ id: "datos", paso: 1, t: "Datos de identificación", tabla: [["Título", v(upd.titulo)], ["Docente", v(upd.docente || "")], ["Centro educativo", v(upd.centro || "")], ["Localidad", v(upd.localidad || "")], ["Curso escolar", v(upd.curso || "")], ["Ciclo", v(upd.ciclo)], ["Edad", v(upd.edad)], ["Trimestre", v(upd.trimestre)], ["Duración", v(upd.duracion)]] });
    s.push({ id: "contexto", paso: 1, t: "Contexto", p: v(upd.contexto) });
    s.push({ id: "areas", paso: 2, t: "Relación con las áreas", lista: ["I", "II", "III"].filter(function (a) { return upd.areas[a].on; }).map(function (a) { return "Área " + a + ". " + areaNombre(a) + ": " + (upd.areas[a].txt || "(sin describir)"); }) });
    s.push({ id: "competencias", paso: 3, t: "Competencias específicas", lista: upd.competencias.filter(function (k) { return COMP[k]; }).map(function (k) { return "Área " + COMP[k].area + ", competencia " + COMP[k].cod + ". " + COMP[k].texto; }) });
    s.push({ id: "criterios", paso: 4, t: "Criterios de evaluación", lista: upd.criterios.filter(function (k) { return CRIT[k]; }).map(function (k) { return "Área " + CRIT[k].area + ", " + CRIT[k].cod + ". " + CRIT[k].texto; }) });
    s.push({ id: "contenidos", paso: 5, t: "Contenidos", lista: upd.contenidos.filter(function (k) { return CONT[k]; }).map(function (k) { return "Área " + CONT[k].area + ". " + CONT[k].texto; }) });
    var m = upd.metod;
    s.push({ id: "metodologia", paso: 6, t: "Metodología", tabla: [["Principios", v(m.principios.join("; "))], ["Estrategias", v(m.estrategias.join("; "))], ["Agrupamientos", v(m.agrupamientos.join("; "))], ["Espacios", v(m.espacios.join("; "))], ["Tiempos", v(m.tiempos.join("; "))]] });
    s.push({ id: "situaciones", paso: 7, t: "Situaciones de aprendizaje", sas: upd.sas });
    s.push({ id: "recursos", paso: 8, t: "Recursos", lista: upd.recursos.slice() });
    s.push({ id: "evaluacion", paso: 9, t: "Evaluación", evalu: upd.criterios.filter(function (k) { return CRIT[k]; }).map(function (k) {
      var e = upd.evaluacion[k] || { mom: [] }, acts = actividadesDeCriterio(k);
      return ["Área " + CRIT[k].area + ", " + CRIT[k].cod, acts.map(function (x) { return x.a.nombre; }).join("; "), uniq(acts.map(function (x) { return x.a.instrumento; })).join("; "), uniq(acts.map(function (x) { return x.a.evidencia; })).join("; "), uniq(acts.map(function (x) { return x.a.momento; })).join("; ")];
    }) });
    var pautas = []; L.dua.forEach(function (pr) { pr.pautas.forEach(function (p) { if (idx(upd.dua, p.cod)) pautas.push(pr.principio.split(" (")[0] + ". Pauta " + p.cod + ": " + p.nombre); }); });
    s.push({ id: "diferencias", paso: 10, t: "Atención a las diferencias individuales (DUA)", lista: pautas, p2: v(upd.medidas) });
    return s;
  }
  var PIE_DOC = "UPD elaborada con «Practica tu UPD» (Prego de Oliver López, 2026). Área de Didáctica de las Ciencias Sociales, URJC. CC BY-SA 4.0. Currículo: Decreto 36/2022, Comunidad de Madrid. https://drcp-77.github.io/programacion-didactica-infantil/ · pregodeoliver-lopez.com";
  function uniq(arr) { return arr.filter(function (x, i) { return x && arr.indexOf(x) === i; }); }
  function totalMin(sa) { return sa.actividades.reduce(function (t, a) { return t + (parseInt(a.min, 10) || 0); }, 0); }
  function filasSA(sa) {
    return [["Reto", sa.reto], ["Antes", sa.antes], ["Durante", sa.durante], ["Después", sa.despues],
      ["Áreas", areasSA(sa).map(function (a) { return "Área " + a; }).join(", ")], ["Espacio", sa.espacios.join("; ")], ["Evaluación", textoEvalSA(sa)], ["Duración total", sa.actividades.length ? totalMin(sa) + " min" : ""]];
  }
  function filasAct(a) {
    return [["Antes", a.antes], ["Durante", a.durante], ["Después", a.despues], ["Agrupamiento", a.agrup], ["Duración", a.min ? a.min + " min" : ""],
      ["Criterios", a.criterios.filter(function (k) { return CRIT[k]; }).map(function (k) { return CRIT[k].area + " · " + CRIT[k].cod; }).join("; ")], ["Instrumento", a.instrumento], ["Evidencia", a.evidencia], ["Momento de la evaluación", a.momento]];
  }
  function htmlDoc() {
    var VACIO = '<p class="vacio">Pendiente de completar.</p>';
    var h = '<article class="documento" id="documento" aria-label="Vista previa de la UPD"><h1>' + esc(upd.titulo || "UPD sin título") + "</h1>";
    datosDoc().forEach(function (s) {
      h += "<h2>" + esc(s.t) + ' <button type="button" class="enlace-btn editar no-leer" data-ir="' + s.paso + '">Editar</button></h2>';
      if (s.tabla) h += "<table><tbody>" + s.tabla.map(function (f) { return "<tr><th scope=\"row\">" + f[0] + "</th><td>" + (f[1] ? esc(f[1]) : '<span class="vacio">Pendiente</span>') + "</td></tr>"; }).join("") + "</tbody></table>";
      if ("p" in s) h += s.p ? "<p>" + esc(s.p).replace(/\n/g, "<br>") + "</p>" : VACIO;
      if (s.lista) h += s.lista.length ? "<ul>" + s.lista.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : VACIO;
      if (s.p2) h += "<p><strong>Medidas propias:</strong> " + esc(s.p2).replace(/\n/g, "<br>") + "</p>";
      if (s.sas) h += s.sas.length ? s.sas.map(function (sa, i) {
        var fila = function (f) { return "<tr><th scope=\"row\">" + f[0] + "</th><td>" + (f[1] ? esc(f[1]).replace(/\n/g, "<br>") : '<span class="vacio">Pendiente</span>') + "</td></tr>"; };
        return "<h3>SA " + (i + 1) + ". " + esc(sa.titulo || "(sin título)") + "</h3><table><tbody>" + filasSA(sa).map(fila).join("") + "</tbody></table>" +
          (sa.actividades.length ? sa.actividades.map(function (a, j) {
            return '<h4 class="doc-act">Actividad ' + (i + 1) + "." + (j + 1) + ". " + esc(a.nombre) + "</h4><table><tbody>" + filasAct(a).map(fila).join("") + "</tbody></table>";
          }).join("") : '<p class="vacio">Sin actividades.</p>');
      }).join("") : VACIO;
      if (s.evalu) h += s.evalu.length ? "<table><thead><tr><th>Criterio</th><th>Actividades</th><th>Instrumento</th><th>Evidencia</th><th>Momento</th></tr></thead><tbody>" + s.evalu.map(function (f) {
        return "<tr>" + f.map(function (c) { return "<td>" + (c ? esc(c) : '<span class="vacio">Pendiente</span>') + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table>" : VACIO;
    });
    h += "<h2>Referencias</h2><p>" + esc(NORMATIVA_REF) + "</p><p>UPD elaborada con el recurso educativo en abierto:</p><p>" + citaHTML + "</p>";
    return h + '<p class="pie-doc">' + esc(PIE_DOC) + "</p></article>" +
      '<div class="nav-pasos no-leer"><button type="button" class="btn btn-sec" id="btn-escuchar-doc">🔊 Escuchar mi UPD</button><span><button type="button" class="btn" id="btn-word">Descargar Word</button> <button type="button" class="btn" id="btn-pdf">Descargar PDF</button></span></div>' +
      '<p class="no-leer version">Para el PDF, en la ventana de impresión elige «Guardar como PDF».</p>' +
      '<div class="caja aviso no-leer" id="aviso-pdf" hidden><p>Este navegador o aplicación no permite imprimir. Descarga el Word y guárdalo como PDF desde Word.</p></div>' +
      '<p class="no-leer"><button type="button" class="btn btn-sec btn-peq" id="btn-nueva">Empezar una UPD nueva (borra la actual)</button></p>';
  }
  function bloquesWord() {
    var P = "Pendiente de completar.";
    var bl = [{ t: "h1", x: upd.titulo || "UPD sin título" }];
    datosDoc().forEach(function (s) {
      bl.push({ t: "h2", x: s.t });
      if (s.tabla) bl.push({ t: "tabla", cab: ["Elemento", "Descripción"], filas: s.tabla.map(function (f) { return [f[0], f[1] || "Pendiente"]; }) });
      if ("p" in s) bl.push({ t: "p", x: s.p || P });
      if (s.lista) bl.push(s.lista.length ? { t: "lista", items: s.lista } : { t: "p", x: P });
      if (s.p2) bl.push({ t: "p", x: "Medidas propias: " + s.p2 });
      if (s.sas) { if (!s.sas.length) bl.push({ t: "p", x: P }); s.sas.forEach(function (sa, i) {
        bl.push({ t: "h3", x: "SA " + (i + 1) + ". " + (sa.titulo || "(sin título)") });
        bl.push({ t: "tabla", cab: ["Elemento", "Descripción"], filas: filasSA(sa).map(function (f) { return [f[0], f[1] || "Pendiente"]; }) });
        sa.actividades.forEach(function (a, j) {
          bl.push({ t: "p", x: "Actividad " + (i + 1) + "." + (j + 1) + ". " + a.nombre, b: true });
          bl.push({ t: "tabla", cab: ["Elemento", "Descripción"], filas: filasAct(a).map(function (f) { return [f[0], f[1] || "Pendiente"]; }) });
        });
      }); }
      if (s.evalu) bl.push(s.evalu.length ? { t: "tabla", cab: ["Criterio", "Actividades", "Instrumento", "Evidencia", "Momento"], filas: s.evalu.map(function (f) { return f.map(function (c) { return c || "Pendiente"; }); }) } : { t: "p", x: P });
    });
    bl.push({ t: "h2", x: "Referencias" }, { t: "p", x: NORMATIVA_REF }, { t: "p", x: "UPD elaborada con el recurso educativo en abierto:" }, { t: "p", x: citaTexto() });
    return bl;
  }
  function nombreArchivo(ext) { return "UPD_" + (upd.titulo || "sin_titulo").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").replace(/^_|_$/g, "").slice(0, 50) + "." + ext; }

  function enlazarCrea(n) {
    var p = PASOS[n - 1].id;
    colocarFichas();
    app.querySelectorAll("details.sa-mas[data-esp]").forEach(function (d) { d.addEventListener("toggle", function () { espAbierto[d.dataset.esp] = d.open; }); });
    app.querySelectorAll("details.sa-vinculo").forEach(function (d) { d.addEventListener("toggle", function () { vincAbierto[d.dataset.vinc] = d.open; }); });
    var di = app.querySelector("details.ideas"); if (di) di.addEventListener("toggle", function () { ideasAbiertas = di.open; });
    app.querySelectorAll("details.act").forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (d.open) { actAbierta = d.dataset.act; app.querySelectorAll("details.act[open]").forEach(function (o) { if (o !== d) o.open = false; }); }
        else if (actAbierta === d.dataset.act) actAbierta = null;
      });
    });
    /* campos simples */
    app.oninput = function (e) {
      var t = e.target;
      if (t.dataset.campo) { upd[t.dataset.campo] = t.value; guardarUPD(); return; }
      if (t.dataset.areaTxt) { upd.areas[t.dataset.areaTxt].txt = t.value; guardarUPD(); return; }
      if (t.id === "f-buscar") { document.getElementById("zona-cont").innerHTML = listaContenidos(t.value); return; }
      if (t.hasAttribute("data-banco-buscar")) { filtrarBanco(t); return; }
      var sa = t.closest("[data-sa]");
      if (!sa) return;
      var s = saPorId(sa.dataset.sa), ac = t.closest("[data-act]");
      if (ac && t.dataset.actCampo) {
        var a = actPorId(s, ac.dataset.act); a[t.dataset.actCampo] = t.dataset.actCampo === "min" ? (parseInt(t.value, 10) || "") : t.value; guardarUPD();
        if (ac.tagName === "TD") { var fx = ac.querySelector(".falta"); if (fx) fx.hidden = !!t.value.trim(); return; }
        if (t.dataset.actCampo === "min" || /antes|durante|despues/.test(t.dataset.actCampo)) refrescarResumenAct(s, a, ac);
        return;
      }
      if (t.dataset.saCampo) {
        s[t.dataset.saCampo] = t.value; guardarUPD();
        if (t.dataset.saCampo === "titulo") { var tt = sa.querySelector(".sa-tit-txt"); if (tt) tt.innerHTML = t.value.trim() ? esc(t.value) : '<span class="sin-titulo">sin título</span>'; }
      }
    };
    app.onchange = function (e) {
      var t = e.target;
      if (t.id === "f-ciclo") { upd.ciclo = t.value; upd.edad = ""; guardarUPD(); render(); return; }
      if (t.id === "f-edad") { upd.edad = t.value; guardarUPD(); return; }
      if (t.id === "f-trimestre") { upd.trimestre = t.value; guardarUPD(); return; }
      if (t.id === "f-duracion") { upd.duracion = t.value; guardarUPD(); return; }
      if (t.dataset.areaOn) { upd.areas[t.dataset.areaOn].on = t.checked; guardarUPD(); render(); return; }
      if (t.dataset.vincularSa !== undefined) {
        if (!t.value) return;
        var vsa = saPorId(t.value); vsa.crit = vsa.crit || []; if (vsa.crit.indexOf(t.dataset.vincularSa) < 0) vsa.crit.push(t.dataset.vincularSa);
        guardarUPD(); var pend = critSinSA(), box = document.getElementById("aviso-sig");
        var yv = window.scrollY; render(); window.scrollTo(0, yv); if (box && pend.length) mostrarAvisoSig(pend); return;
      }
      if (t.dataset.vincular !== undefined && !t.value) return;
      if (t.dataset.vincular && t.value) {
        var vk = t.dataset.vincular, pr = t.value.split("|"), vs = saPorId(pr[0]), va = vs && actPorId(vs, pr[1]);
        if (va && va.criterios.indexOf(vk) < 0) va.criterios.push(vk);
        if (vs) { vs.crit = vs.crit || []; if (vs.crit.indexOf(vk) < 0) vs.crit.push(vk); }
        var y = window.scrollY; guardarUPD(); render(); window.scrollTo(0, y); return;
      }
      var sa = t.closest("[data-sa]");
      if (sa) {
        var s = saPorId(sa.dataset.sa), ac = t.closest("[data-act]");
        if (ac) {
          var a = actPorId(s, ac.dataset.act);
          if (t.name === "act-crit") {
            alternar(a.criterios, t.value, t.checked);
            var ar = areasSA(s), art = sa.querySelector(".sa-areas-txt"), av = sa.querySelector(".sa-aviso-area");
            if (art) art.textContent = textoAreas(ar); if (av) av.hidden = ar.length !== 1;
            var evt = sa.querySelector(".sa-eval-txt"); if (evt) evt.innerHTML = htmlEvalSA(s);
          }
          else if (t.dataset.conOtro && t.value === "__otro") { var oi = t.nextElementSibling; oi.hidden = false; oi.focus(); return; }
          else if (t.dataset.actCampo) { a[t.dataset.actCampo] = t.value; if (t.dataset.conOtro && t.nextElementSibling) t.nextElementSibling.hidden = true; }
          guardarUPD(); return;
        }
        if (t.name === "sa-crit") {
          s.crit = s.crit || []; alternar(s.crit, t.value, t.checked); vincAbierto[s.id] = true;
          if (!t.checked) s.actividades.forEach(function (a) { a.criterios = a.criterios.filter(function (x) { return x !== t.value; }); });
          var y3 = window.scrollY; guardarUPD(); render(); window.scrollTo(0, y3); return;
        }
        if (t.dataset.saCampo) s[t.dataset.saCampo] = t.value;
        var mapa = { "sa-esp": "espacios", "sa-areas": "areas" };
        if (mapa[t.name]) alternar(s[mapa[t.name]], t.value, t.checked);
        guardarUPD(); return;
      }
      var ev = t.closest("[data-eval]");
      if (ev && t.name === "ev-act") {
        var pk = t.value.split("|"), es = saPorId(pk[0]), ea = es && actPorId(es, pk[1]);
        if (ea) alternar(ea.criterios, ev.dataset.eval, t.checked);
        var y5 = window.scrollY; guardarUPD(); render(); window.scrollTo(0, y5); return;
      }
      if (ev) return;
      if (t.name === "comp") { alternar(upd.competencias, t.value, t.checked);
        if (!t.checked) upd.criterios = upd.criterios.filter(function (k) { return CRIT[k].comp !== t.value; });
        guardarUPD(); return; }
      if (t.name === "crit") { alternar(upd.criterios, t.value, t.checked); guardarUPD(); t.closest("label").classList.toggle("en-upd", t.checked); return; }
      if (t.name === "cont") { alternar(upd.contenidos, t.value, t.checked); guardarUPD(); return; }
      if (t.name === "rec") { alternar(upd.recursos, t.value, t.checked); guardarUPD(); return; }
      if (t.name === "dua") { alternar(upd.dua, t.value, t.checked); guardarUPD(); return; }
      if (t.name && t.name.indexOf("met-") === 0) { alternar(upd.metod[t.name.slice(4)], t.value, t.checked); guardarUPD(); return; }
    };
    app.onclick = function (e) {
      var ir = e.target.closest("[data-ir]");
      if (ir) {
        var actual = (location.hash.match(/^#crea\/(\d+)/) || [])[1];
        if (actual === "7" && +ir.dataset.ir > 7 && !ir.dataset.forzar && upd.sas.length && critSinSA().length) { mostrarAvisoSig(critSinSA()); return; }
        location.hash = "#crea/" + ir.dataset.ir; return;
      }
      var eje = e.target.closest("[data-eje]");
      if (eje) {
        if (p === "criterios") manejarEje(eje, function () { document.getElementById("zona-crit").innerHTML = listaCriterios(); });
        if (p === "contenidos") manejarEje(eje, function () { document.getElementById("zona-cont").innerHTML = listaContenidos(document.getElementById("f-buscar").value); });
        return;
      }
      var an = e.target.closest("[data-anadir]");
      if (an) {
        var clave = an.dataset.anadir, inp = document.getElementById("otro-" + clave), val = inp.value.trim();
        if (!val) return;
        upd.extras[clave] = upd.extras[clave] || [];
        alternar(upd.extras[clave], val, true);
        if (clave === "recursos" || clave.indexOf("rec-") === 0) alternar(upd.recursos, val, true); else alternar(upd.metod[clave], val, true);
        guardarUPD(); render(); return;
      }
      var ui = e.target.closest("[data-usar-idea]");
      if (ui) {
        var d = T.ideasSA[+ui.dataset.usarIdea];
        var act = nuevaActividad(d.grupo, d.actividad, d.min);
        ["antes", "durante", "despues"].forEach(function (m) { act[m] = "Docente: " + d[m].d + "\nAlumnado: " + d[m].a; });
        act.agrup = d.agrup[0];
        var nsa = { id: uid(), crit: [], titulo: d.titulo, reto: d.reto, antes: d.general[0], durante: d.general[1], despues: d.general[2], espacios: [], areas: d.areas.slice(), actividades: [act] };
        nsa.idea = +ui.dataset.usarIdea;
        upd.borradores = upd.borradores.filter(function (b) { return b.idea !== nsa.idea; });
        upd.borradores.push(nsa); actAbierta = null; ideasAbiertas = true;
        guardarUPD(); render(); setTimeout(function () { var el = app.querySelector('[data-sa="' + nsa.id + '"]'); if (el) el.scrollIntoView({ block: "start" }); }, 30); return;
      }
      if (e.target.id === "sa-anadir") {
        var nid = uid(); saAbiertas[nid] = true;
        upd.sas.push({ id: nid, titulo: "", reto: "", antes: "", durante: "", despues: "", espacios: [], areas: [], crit: [], actividades: [] });
        guardarUPD(); render(); setTimeout(function () { var a = app.querySelectorAll(".sa"); if (a.length) { a[a.length - 1].scrollIntoView(); a[a.length - 1].querySelector("input").focus(); } }, 30); return;
      }
      var ab = e.target.closest("[data-abrir-banco]");
      if (ab) { panelSA = panelSA === ab.dataset.abrirBanco ? null : ab.dataset.abrirBanco; render(); setTimeout(function () { var b = app.querySelector("[data-banco]"); if (b) { b.scrollIntoView({ block: "nearest" }); var i2 = b.querySelector("input"); if (i2) i2.focus(); } }, 30); return; }
      var ad = e.target.closest("[data-add-act]");
      if (ad) {
        var sx = saPorId(ad.closest("[data-sa]").dataset.sa), partes = ad.dataset.addAct.split("|");
        var na = nuevaActividad(partes[0], partes[1], parseInt(partes[2], 10) || null);
        sx.actividades.push(na); actAbierta = na.id; saAbiertas[sx.id] = true; panelSA = null; guardarUPD(); render();
        setTimeout(function () { var el = app.querySelector('[data-act="' + na.id + '"]'); if (el) el.scrollIntoView({ block: "start" }); }, 30); return;
      }
      var oe = e.target.closest("[data-otro-esp]");
      if (oe) {
        var se = saPorId(oe.dataset.otroEsp), ie = document.getElementById("otro-esp-" + se.id), ve = ie.value.trim(); if (!ve) return;
        alternar(se.espacios, ve, true); espAbierto[se.id] = true; guardarUPD(); var y4 = window.scrollY; render(); window.scrollTo(0, y4); return;
      }
      var oa = e.target.closest("[data-otra-act]");
      if (oa) {
        var inp2 = document.getElementById("otra-act-" + oa.dataset.otraAct), v2 = inp2.value.trim(); if (!v2) return;
        var sy = saPorId(oa.dataset.otraAct), na2 = nuevaActividad("otra", v2, 30);
        sy.actividades.push(na2); actAbierta = na2.id; panelSA = null; guardarUPD(); render(); return;
      }
      var aa = e.target.closest("[data-act-acc]");
      if (aa) {
        var sz = saPorId(aa.closest("[data-sa]").dataset.sa), aid = aa.closest("[data-act]").dataset.act, k2 = sz.actividades.findIndex(function (x) { return x.id === aid; }), op = aa.dataset.actAcc;
        if (op === "borrar") { if (!aa.dataset.conf) { aa.dataset.conf = "1"; aa.textContent = "¿Seguro? Pulsa otra vez"; return; } sz.actividades.splice(k2, 1); }
        if (op === "subir" && k2 > 0) sz.actividades.splice(k2 - 1, 0, sz.actividades.splice(k2, 1)[0]);
        if (op === "bajar" && k2 < sz.actividades.length - 1) sz.actividades.splice(k2 + 1, 0, sz.actividades.splice(k2, 1)[0]);
        guardarUPD(); render(); return;
      }
      var qc = e.target.closest("[data-quitar-crit]");
      if (qc) {
        if (!qc.dataset.conf) { qc.dataset.conf = "1"; qc.textContent = "¿Seguro? Pulsa otra vez"; return; }
        var qk = qc.dataset.quitarCrit;
        upd.criterios = upd.criterios.filter(function (x) { return x !== qk; });
        upd.sas.concat(upd.borradores).forEach(function (s) { s.crit = (s.crit || []).filter(function (x) { return x !== qk; }); s.actividades.forEach(function (a) { a.criterios = a.criterios.filter(function (x) { return x !== qk; }); }); });
        delete upd.evaluacion[qk];
        var y2 = window.scrollY, habiaAviso = !!document.getElementById("aviso-sig"); guardarUPD(); render(); window.scrollTo(0, y2);
        if (habiaAviso && critSinSA().length) mostrarAvisoSig(critSinSA()); return;
      }
      var bor = e.target.closest("[data-borrador]");
      if (bor) {
        var bid = bor.closest("[data-sa]").dataset.sa, bo = saPorId(bid);
        upd.borradores = upd.borradores.filter(function (x) { return x.id !== bid; });
        if (bor.dataset.borrador === "guardar") { delete bo.idea; upd.sas.push(bo); saAbiertas = {}; ideasAbiertas = false; }
        guardarUPD(); render();
        if (bor.dataset.borrador === "guardar") setTimeout(function () { var el = app.querySelector('[data-sa="' + bid + '"]'); if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("recien"); } }, 30);
        return;
      }
      var pl = e.target.closest("[data-sa-plegar]");
      if (pl) { var pid = pl.closest("[data-sa]").dataset.sa; saAbiertas[pid] = !saAbiertas[pid]; panelSA = null; render(); setTimeout(function () { var el = app.querySelector('[data-sa="' + pid + '"]'); if (el) el.scrollIntoView({ block: "nearest" }); }, 30); return; }
      var tod = e.target.closest("[data-sa-todas]");
      if (tod) { saAbiertas = {}; if (tod.dataset.saTodas === "abrir") upd.sas.forEach(function (x) { saAbiertas[x.id] = true; }); render(); return; }
      var acc = e.target.closest("[data-sa-acc]");
      if (acc) {
        var id = acc.closest("[data-sa]").dataset.sa, i = upd.sas.findIndex(function (x) { return x.id === id; }), a2 = acc.dataset.saAcc;
        if (a2 === "borrar") { if (!acc.dataset.conf) { acc.dataset.conf = "1"; acc.textContent = "¿Seguro? Pulsa otra vez"; return; } upd.sas.splice(i, 1); }
        if (a2 === "duplicar") { var c = JSON.parse(JSON.stringify(upd.sas[i])); c.id = uid(); saAbiertas[c.id] = true; c.actividades.forEach(function (x) { x.id = uid(); }); c.titulo = c.titulo ? c.titulo + " (copia)" : ""; upd.sas.splice(i + 1, 0, c); }
        if (a2 === "subir" && i > 0) upd.sas.splice(i - 1, 0, upd.sas.splice(i, 1)[0]);
        if (a2 === "bajar" && i < upd.sas.length - 1) upd.sas.splice(i + 1, 0, upd.sas.splice(i, 1)[0]);
        guardarUPD(); render(); return;
      }
      if (e.target.id === "btn-generar") { document.getElementById("zona-doc").innerHTML = htmlDoc(); document.getElementById("documento").scrollIntoView(); return; }
      if (e.target.id === "btn-word") { DOCX.descargar(bloquesWord(), nombreArchivo("docx"), PIE_DOC, upd.titulo || "UPD"); return; }
      if (e.target.id === "btn-pdf") {
        if (window.claude) { var av = document.getElementById("aviso-pdf"); if (av) av.hidden = false; return; }
        document.title = nombreArchivo("pdf").replace(/\.pdf$/, ""); window.print(); return; }
      if (e.target.id === "btn-escuchar-doc") { hablar(textoLegible(document.getElementById("documento"))); return; }
      if (e.target.id === "btn-nueva") {
        if (!e.target.dataset.conf) { e.target.dataset.conf = "1"; e.target.textContent = "Se borrará la UPD actual. Pulsa otra vez para confirmar"; return; }
        upd = updVacia(); guardarUPD(); location.hash = "#crea/1"; return;
      }
    };
  }

  /* ---------- router ---------- */
  function render() {
    if (synth) synth.cancel(); barra.hidden = true; btnSel.hidden = true;
    app.oninput = app.onchange = app.onclick = null;
    var h = (location.hash || "#inicio").slice(1).split("/"), vista = h[0], sub = h[1];
    var html;
    switch (vista) {
      case "instrucciones": html = vInstrucciones(sub); break;
      case "referencias": html = vReferencias(); break;
      case "creditos": html = vCreditos(); break;
      case "licencia": html = vLicencia(); break;
      case "accesibilidad": html = vAccesibilidad(); break;
      case "analiza": html = vAnaliza(); break;
      case "crea": html = vCrea(sub); break;
      default: html = vInicio(); vista = "inicio";
    }
    if (/^(referencias|creditos|licencia|accesibilidad)$/.test(vista)) html += '<p class="no-leer" style="margin-top:2rem"><a class="btn btn-sec" href="#inicio">⌂ Volver al inicio</a></p>';
    app.innerHTML = html;
    colocarFichas();
    if (vista === "analiza") enlazarAnaliza();
    if (vista === "crea") enlazarCrea(Math.min(Math.max(parseInt(sub, 10) || 1, 1), 12));
    var titulos = { inicio: "Inicio", instrucciones: "Instrucciones", referencias: "Referencias", creditos: "Créditos", licencia: "Licencia", accesibilidad: "Accesibilidad", analiza: "Analiza una UPD", crea: "Crea tu UPD" };
    document.title = "Practica tu UPD · " + (titulos[vista] || "") + " · Programación didáctica del medio social en Educación Infantil LOMLOE";
    if (!(vista === "instrucciones" && sub)) window.scrollTo(0, 0);
    var bi = document.getElementById("btn-inicio"); if (vista === "inicio") bi.setAttribute("aria-current", "page"); else bi.removeAttribute("aria-current");
  }
  window.addEventListener("hashchange", render);
  /* re-render sin perder el foco: en cambios de ciclo/áreas se llama a render() directamente */
  render();
})();
