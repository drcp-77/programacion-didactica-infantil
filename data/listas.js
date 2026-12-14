/* Practica tu UPD · listas orientativas (no normativas)
   Fuentes de referencia: RD 95/2022 (anexo III, situaciones de aprendizaje), Guía MEFD para la
   elaboración y supervisión de las programaciones didácticas de EI, CAST (2024) Pautas DUA 3.0.
   Revisar por la autora antes de publicar. */
window.LISTAS = {
  ciclos: [
    { id: "1", nombre: "Primer ciclo (0 a 3 años)", edades: ["0-1 años", "1-2 años", "2-3 años"] },
    { id: "2", nombre: "Segundo ciclo (3 a 6 años)", edades: ["3 años", "4 años", "5 años"] }
  ],
  trimestres: ["1.er trimestre", "2.º trimestre", "3.er trimestre"],
  duraciones: ["1 semana", "2 semanas", "3 semanas", "4 semanas", "5 semanas", "6 semanas"],
  duracionesSA: ["1 sesión", "2 sesiones", "3 sesiones", "1 semana", "2 semanas"],
  principios: [
    "Enfoque globalizador",
    "Aprendizaje significativo",
    "Juego como recurso de aprendizaje",
    "Actividad, experimentación y manipulación",
    "Clima de afecto, confianza y seguridad",
    "Interacción entre iguales y con las personas adultas",
    "Atención a las diferencias individuales",
    "Colaboración con las familias"
  ],
  estrategias: [
    "Asamblea",
    "Rincones",
    "Proyectos de trabajo",
    "Talleres",
    "Rutinas",
    "Salidas al entorno",
    "Juego simbólico",
    "Cuentos y narraciones",
    "Preguntas e indagación"
  ],
  agrupamientos: ["Gran grupo", "Pequeño grupo", "Parejas", "Individual"],
  espacios: ["Aula", "Rincones del aula", "Patio", "Otros espacios del centro", "Barrio o localidad", "Museo o institución cultural", "Espacio natural"],
  tiempos: ["Rutinas diarias", "Asamblea de entrada", "Sesiones de trabajo", "Juego libre", "Momento de cierre y reflexión"],
  recursos: {
    "Materiales": ["Material manipulativo", "Libros y cuentos", "Imágenes y fotografías", "Material artístico", "Objetos de la vida cotidiana"],
    "Personas": ["Familias", "Personas expertas invitadas", "Otros profesionales del centro"],
    "Entorno": ["Barrio", "Museo", "Biblioteca", "Espacios naturales", "Instituciones y servicios públicos"],
    "Digitales": ["Pizarra digital", "Fotografía y vídeo", "Grabaciones de audio", "Recursos web seleccionados"]
  },
  /* Instrumentos de registro. La técnica principal es la observación directa y sistemática (RD 95/2022, art. 12); estos instrumentos la concretan. */
  instrumentos: ["Lista de control", "Escala de observación", "Registro anecdótico", "Diario de clase", "Rúbrica sencilla", "Portafolio", "Historias de aprendizaje", "Documentación pedagógica", "Registro fotográfico o audiovisual", "Análisis de producciones del alumnado", "Conversación o asamblea de evaluación"],
  momentos: ["Inicial", "Continua", "Final"],
  /* DUA 3.0: tres principios y nueve pautas, con los nombres del organizador gráfico oficial en español (CAST, 2024) */
  dua: [
    { principio: "Diseño de múltiples medios de compromiso", ayuda: "duaCompromiso", pautas: [
      { cod: "7", nombre: "Opciones de diseño para la aceptación de intereses e identidades", ej: "Elegir entre varios materiales o rincones; partir de lo que traen de casa." },
      { cod: "8", nombre: "Opciones de diseño para mantener el esfuerzo y la constancia", ej: "Retos con distintos niveles; trabajo en pequeño grupo con apoyo." },
      { cod: "9", nombre: "Opciones de diseño para la capacidad emocional", ej: "Momento de calma; reconocer cómo se sienten en la asamblea." }
    ]},
    { principio: "Diseño de múltiples medios de representación", ayuda: "duaRepresentacion", pautas: [
      { cod: "1", nombre: "Opciones de diseño para la percepción", ej: "Información con imágenes, objetos reales, sonido y gestos." },
      { cod: "2", nombre: "Opciones de diseño para el idioma y los símbolos", ej: "Pictogramas; vocabulario clave anticipado; lenguas de las familias." },
      { cod: "3", nombre: "Opciones de diseño para el desarrollo de conocimientos", ej: "Conectar con lo que ya saben; mapas visuales del barrio." }
    ]},
    { principio: "Diseño de múltiples medios de acción y expresión", ayuda: "duaAccion", pautas: [
      { cod: "4", nombre: "Opciones de diseño para la interacción", ej: "Responder señalando, hablando, dibujando o moviéndose." },
      { cod: "5", nombre: "Opciones de diseño para la expresión y la comunicación", ej: "Expresarse con dibujo, fotografía, dramatización o maqueta." },
      { cod: "6", nombre: "Opciones de diseño para el desarrollo de estrategias", ej: "Secuencias visuales de pasos; revisar juntos lo conseguido." }
    ]}
  ],
  ejes: [
    { id: "espacio", nombre: "Espacio" },
    { id: "tiempo", nombre: "Tiempo" },
    { id: "patrimonio", nombre: "Patrimonio" },
    { id: "ciudadania", nombre: "Ciudadanía" },
    { id: "sostenibilidad", nombre: "Sostenibilidad" }
  ]
};
