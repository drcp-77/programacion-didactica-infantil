/* Practica tu UPD · generador de documentos Word (.docx) sin servidor, con JSZip.
   Uso: DOCX.descargar(bloques, nombreArchivo, textoPie)
   Bloques: {t:"h1",x}, {t:"h2",x}, {t:"h3",x}, {t:"p",x,b}, {t:"lista",items:[]}, {t:"tabla",cab:[],filas:[[]]} */
(function () {
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function run(texto, opts) {
    opts = opts || {};
    var rpr = "";
    if (opts.b) rpr += "<w:b/>";
    if (opts.i) rpr += "<w:i/>";
    if (opts.color) rpr += '<w:color w:val="' + opts.color + '"/>';
    if (opts.sz) rpr += '<w:sz w:val="' + opts.sz + '"/><w:szCs w:val="' + opts.sz + '"/>';
    return "<w:r>" + (rpr ? "<w:rPr>" + rpr + "</w:rPr>" : "") +
      '<w:t xml:space="preserve">' + esc(texto) + "</w:t></w:r>";
  }
  function parrafo(texto, estilo, opts) {
    var lineas = String(texto == null ? "" : texto).split(/\n/);
    var runs = lineas.map(function (l, i) { return (i ? "<w:r><w:br/></w:r>" : "") + run(l, opts); }).join("");
    return "<w:p>" + (estilo ? '<w:pPr><w:pStyle w:val="' + estilo + '"/></w:pPr>' : "") + runs + "</w:p>";
  }
  function vineta(texto) {
    return '<w:p><w:pPr><w:pStyle w:val="Vineta"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr>' + run(texto) + "</w:p>";
  }
  function tabla(cab, filas) {
    var n = cab.length, ancho = 9000, col = Math.floor(ancho / n);
    var grid = "<w:tblGrid>" + cab.map(function () { return '<w:gridCol w:w="' + col + '"/>'; }).join("") + "</w:tblGrid>";
    function celda(t, esCab) {
      return '<w:tc><w:tcPr><w:tcW w:w="' + col + '" w:type="dxa"/>' +
        (esCab ? '<w:shd w:val="clear" w:color="auto" w:fill="F1F1F1"/>' : "") +
        "</w:tcPr>" + parrafo(t, "Tabla", esCab ? { b: true } : null) + "</w:tc>";
    }
    var borde = '<w:top w:val="single" w:sz="4" w:color="BBBBBB"/><w:left w:val="single" w:sz="4" w:color="BBBBBB"/><w:bottom w:val="single" w:sz="4" w:color="BBBBBB"/><w:right w:val="single" w:sz="4" w:color="BBBBBB"/><w:insideH w:val="single" w:sz="4" w:color="BBBBBB"/><w:insideV w:val="single" w:sz="4" w:color="BBBBBB"/>';
    var xml = '<w:tbl><w:tblPr><w:tblW w:w="' + ancho + '" w:type="dxa"/><w:tblBorders>' + borde + "</w:tblBorders></w:tblPr>" + grid;
    xml += '<w:tr><w:trPr><w:tblHeader/></w:trPr>' + cab.map(function (c) { return celda(c, true); }).join("") + "</w:tr>";
    filas.forEach(function (f) { xml += "<w:tr>" + f.map(function (c) { return celda(c, false); }).join("") + "</w:tr>"; });
    return xml + "</w:tbl>" + parrafo("", null);
  }

  function documento(bloques) {
    var cuerpo = bloques.map(function (b) {
      switch (b.t) {
        case "h1": return parrafo(b.x, "Titulo1");
        case "h2": return parrafo(b.x, "Titulo2");
        case "h3": return parrafo(b.x, "Titulo3");
        case "p": return parrafo(b.x, null, b.b ? { b: true } : (b.i ? { i: true, color: "555555" } : null));
        case "lista": return (b.items || []).map(vineta).join("");
        case "tabla": return tabla(b.cab, b.filas);
        default: return "";
      }
    }).join("");
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      "<w:body>" + cuerpo +
      '<w:sectPr><w:footerReference w:type="default" r:id="rIdPie"/><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="1417" w:right="1417" w:bottom="1417" w:left="1417" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr>' +
      "</w:body></w:document>";
  }

  var estilos = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="es-ES"/></w:rPr></w:rPrDefault>' +
    '<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Titulo1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="120" w:after="200"/><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="CB0017"/></w:pBdr><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="34"/><w:szCs w:val="34"/><w:color w:val="111111"/></w:rPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Titulo2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="100"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/><w:szCs w:val="26"/><w:color w:val="9E0012"/></w:rPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Titulo3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Tabla"><w:name w:val="Tabla"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="40" w:after="40" w:line="260" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Vineta"><w:name w:val="Viñeta"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="60"/><w:ind w:left="567" w:hanging="283"/></w:pPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Pie"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="16"/><w:szCs w:val="16"/><w:color w:val="555555"/></w:rPr></w:style>' +
    "</w:styles>";

  var numeracion = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    '<w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="567" w:hanging="283"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/></w:rPr></w:lvl></w:abstractNum>' +
    '<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>';

  function pie(texto) {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' + parrafo(texto, "Pie") + "</w:ftr>";
  }

  var tipos = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
    '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>' +
    '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' +
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
    "</Types>";
  var relsRaiz = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
    "</Relationships>";
  var relsDoc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rIdEst" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '<Relationship Id="rIdNum" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>' +
    '<Relationship Id="rIdPie" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' +
    "</Relationships>";
  function core(titulo) {
    var ahora = new Date().toISOString().replace(/\.\d+Z$/, "Z");
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      "<dc:title>" + esc(titulo) + "</dc:title><dc:creator>Practica tu UPD</dc:creator>" +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + ahora + "</dcterms:created></cp:coreProperties>";
  }

  function construir(bloques, titulo, textoPie) {
    var zip = new JSZip();
    zip.file("[Content_Types].xml", tipos);
    zip.file("_rels/.rels", relsRaiz);
    zip.file("docProps/core.xml", core(titulo));
    zip.file("word/document.xml", documento(bloques));
    zip.file("word/styles.xml", estilos);
    zip.file("word/numbering.xml", numeracion);
    zip.file("word/footer1.xml", pie(textoPie || ""));
    zip.file("word/_rels/document.xml.rels", relsDoc);
    return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }

  /* En la vista previa de Claude las descargas pasan por la capacidad «downloads»;
     en GitHub Pages u otro servidor, descarga normal del navegador. */
  var nsDescargas = null;
  if (window.claude && window.claude.use) {
    setTimeout(function () { nsDescargas = window.claude.use("downloads"); }, 0);
  }
  function guardarArchivo(blob, nombre) {
    if (nsDescargas) {
      return nsDescargas.then(function (d) {
        if (!d) return descargaNormal(blob, nombre);
        return d.save({ filename: nombre, data: blob }).catch(function (e) {
          if (e && e.code === "declined") return;
          if (e && e.code === "rate_limited") return;
          return descargaNormal(blob, nombre);
        });
      });
    }
    return Promise.resolve(descargaNormal(blob, nombre));
  }
  function descargaNormal(blob, nombre) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = nombre;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function descargar(bloques, nombre, textoPie, titulo) {
    return construir(bloques, titulo || nombre, textoPie).then(function (blob) {
      return guardarArchivo(blob, nombre);
    });
  }
  window.DOCX = { construir: construir, descargar: descargar };
})();
