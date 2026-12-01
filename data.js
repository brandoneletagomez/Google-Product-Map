// Catálogo de productos de Google y su estado de integración en Google Antigravity
// Fuente: Capacidades nativas de Antigravity y catálogo oficial del Marketplace de Antigravity.

window.GOOGLE_MAP_DATA = {
  meta: {
    title: "Ecosistema Google × Antigravity",
    subtitle: "Mapa interactivo de productos de Google y su nivel de integración en Antigravity",
    updatedAt: "2026"
  },
  statuses: {
    native: {
      id: "native",
      label: "Nativo en Antigravity",
      shortLabel: "Nativo",
      color: "#4285F4",
      glow: "rgba(66, 133, 244, 0.45)",
      ring: 1,
      description: "Integrado directamente en el núcleo de Google Antigravity sin necesidad de instalar plugins."
    },
    official: {
      id: "official",
      label: "Plugin Oficial",
      shortLabel: "Oficial",
      color: "#34A853",
      glow: "rgba(52, 168, 83, 0.42)",
      ring: 2,
      description: "Disponible en el Marketplace oficial de Antigravity mantenido por Google (antigravity-plugins-official)."
    },
    partial: {
      id: "partial",
      label: "Integración Parcial / Partner",
      shortLabel: "Parcial",
      color: "#FBBC05",
      glow: "rgba(251, 188, 5, 0.4)",
      ring: 3,
      description: "Acceso limitado, solo lectura vía plugins de terceros (partners), APIs de desarrollo o automatización por navegador."
    },
    not_included: {
      id: "not_included",
      label: "No incluido aún",
      shortLabel: "No incluido",
      color: "#94A3B8",
      glow: "rgba(148, 163, 184, 0.28)",
      ring: 4,
      description: "Producto del ecosistema Google que actualmente no cuenta con integración nativa ni plugin dedicado en Antigravity."
    }
  },
  categories: [
    {
      id: "ai",
      name: "IA, Modelos & Ciencia",
      shortName: "IA & Ciencia",
      color: "#4285F4",
      icon: "✦",
      description: "Plataformas de inteligencia artificial, modelos fundacionales Gemini, DeepMind y herramientas científicas."
    },
    {
      id: "workspace",
      name: "Google Workspace",
      shortName: "Workspace",
      color: "#34A853",
      icon: "◈",
      description: "Suite de productividad, correo, documentos, colaboración y comunicación empresarial."
    },
    {
      id: "dev",
      name: "Cloud & Desarrollo",
      shortName: "Cloud & Dev",
      color: "#00ACC1",
      icon: "⌘",
      description: "Infraestructura en la nube, bases de datos, SDKs, frameworks y herramientas para ingenieros."
    },
    {
      id: "search",
      name: "Búsqueda, Mapas & Web",
      shortName: "Web & Mapas",
      color: "#FBBC05",
      icon: "◎",
      description: "Buscador, navegadores, geolocalización, traducción y servicios de información."
    },
    {
      id: "consumer",
      name: "Medios, Consumo & Pagos",
      shortName: "Consumo",
      color: "#EA4335",
      icon: "▶",
      description: "Entretenimiento, video, música, fotos, tiendas digitales y pagos."
    },
    {
      id: "hardware",
      name: "Hardware & Sistemas",
      shortName: "Hardware & SO",
      color: "#A855F7",
      icon: "◧",
      description: "Dispositivos físicos Pixel y Nest, wearables y sistemas operativos."
    },
    {
      id: "business",
      name: "Marketing & Negocios",
      shortName: "Negocios",
      color: "#F97316",
      icon: "▲",
      description: "Publicidad digital, analítica web, comercio y gestión comercial."
    }
  ],
  products: [
    // ==================== IA, MODELOS & CIENCIA ====================
    {
      id: "antigravity",
      name: "Google Antigravity",
      category: "ai",
      status: "native",
      pluginId: "antigravity-plugins-official/plugin/google-antigravity-sdk",
      tagline: "Plataforma de desarrollo AI-first de Google",
      description: "Incluye Antigravity App 2.0, Antigravity IDE, CLI (agy) y el Python SDK oficial para crear y orquestar agentes autónomos.",
      antigravityRole: "Es el núcleo central de la plataforma: coordina subagentes, skills, plugins, MCP, navegador integrado y automatizaciones.",
      capabilities: ["App 2.0", "IDE", "CLI (agy)", "Python SDK", "Subagentes & Swarms"]
    },
    {
      id: "gemini",
      name: "Gemini (Modelos)",
      category: "ai",
      status: "native",
      pluginId: null,
      tagline: "Familia de modelos multimodales de Google",
      description: "Modelos de razonamiento avanzado, código, texto, imagen y contexto largo (Gemini Pro, Flash y generaciones recientes).",
      antigravityRole: "Motor de inteligencia nativo que impulsa a Antigravity y a sus subagentes especializados.",
      capabilities: ["Razonamiento", "Generación de código", "Multimodal", "Subagentes"]
    },
    {
      id: "gemini-api",
      name: "Gemini API",
      category: "ai",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/gemini-api",
      tagline: "API para desarrolladores de modelos Gemini y multimedia",
      description: "Acceso programático a Interactions API, Decisions API, Live API, Genie 4 y CLI para generar texto, imágenes, video, voz y música.",
      antigravityRole: "Plugin oficial para construir aplicaciones y flujos en terminal usando todas las APIs de Gemini.",
      capabilities: ["Interactions API", "Live API", "Genie 4", "Audio/Video/Imagen"]
    },
    {
      id: "deepmind-media",
      name: "Imagen / Veo / Lyria",
      category: "ai",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/gemini-api",
      tagline: "Modelos generativos multimedia de Google DeepMind",
      description: "Generación avanzada de imágenes fotorrealistas (Imagen), video de alta calidad (Veo) y música (Lyria).",
      antigravityRole: "Accesible vía el plugin oficial de Gemini API y mediante el subagente nativo generador de imágenes.",
      capabilities: ["Generación de imagen", "Video (Veo)", "Música (Lyria)"]
    },
    {
      id: "vertex-ai",
      name: "Vertex AI",
      category: "ai",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/google-cloud-developer",
      tagline: "Plataforma empresarial de ML e IA en Google Cloud",
      description: "Entrenamiento, evaluación, despliegue y gobierno de modelos de IA a escala corporativa.",
      antigravityRole: "Cubierto por el plugin oficial de Google Cloud Developer y documentación oficial en tiempo real.",
      capabilities: ["Model Garden", "MLOps", "Agentes empresariales", "gcloud"]
    },
    {
      id: "alphagenome",
      name: "AlphaGenome & Genomics",
      category: "ai",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/genomics",
      tagline: "IA científica para análisis de ADN y genómica",
      description: "Combina AlphaGenome y bases de datos genéticas líderes para analizar variantes de ADN y regulación génica.",
      antigravityRole: "Plugin oficial dentro de la colección Science de Antigravity.",
      capabilities: ["Variantes de ADN", "Regulación génica", "Bases genéticas"]
    },
    {
      id: "science-suite",
      name: "Google Science Suite",
      category: "ai",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/science-overview",
      tagline: "Investigación científica, literatura y química molecular",
      description: "Conjunto oficial de plugins científicos (Science Overview, Scientific Literature y Chemistry) para preprints, ensayos clínicos y moléculas.",
      antigravityRole: "Plugins oficiales dedicados a investigadores para revisar papers, ensayos clínicos y propiedades químicas.",
      capabilities: ["Literatura científica", "Ensayos clínicos", "Química molecular"]
    },
    {
      id: "notebooklm",
      name: "NotebookLM",
      category: "ai",
      status: "not_included",
      pluginId: null,
      tagline: "Cuaderno de investigación asistido por IA",
      description: "Permite subir fuentes propias para generar resúmenes, preguntas y resúmenes en audio tipo pódcast.",
      antigravityRole: "Sin plugin oficial en el Marketplace todavía; solo accesible desde el navegador web.",
      capabilities: ["Análisis de fuentes", "Audio Overviews"]
    },
    {
      id: "ai-studio",
      name: "Google AI Studio",
      category: "ai",
      status: "not_included",
      pluginId: null,
      tagline: "Interfaz web de prototipado rápido con Gemini",
      description: "Entorno visual en el navegador para probar prompts, obtener claves API y experimentar con modelos Gemini.",
      antigravityRole: "La interfaz web no tiene plugin propio, aunque sus claves y APIs se usan con el plugin Gemini API.",
      capabilities: ["Prototipado web", "Gestión de API Keys"]
    },
    {
      id: "colab",
      name: "Google Colab",
      category: "ai",
      status: "not_included",
      pluginId: null,
      tagline: "Notebooks de Python en la nube con GPU y TPU",
      description: "Entorno colaborativo basado en Jupyter para ciencia de datos y aprendizaje automático.",
      antigravityRole: "Sin integración oficial directa en el catálogo actual de Antigravity.",
      capabilities: ["Jupyter Cloud", "GPU/TPU", "Python"]
    },
    {
      id: "kaggle",
      name: "Kaggle",
      category: "ai",
      status: "not_included",
      pluginId: null,
      tagline: "Comunidad global de datasets, modelos y competencias ML",
      description: "Repositorio masivo de datasets públicos, notebooks y competencias de machine learning.",
      antigravityRole: "No cuenta con plugin oficial en Antigravity actualmente.",
      capabilities: ["Datasets", "Competencias ML", "Modelos abiertos"]
    },

    // ==================== GOOGLE WORKSPACE ====================
    {
      id: "gmail",
      name: "Gmail",
      category: "workspace",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/gmail",
      tagline: "Correo electrónico inteligente de Google",
      description: "Servicio de correo personal y corporativo con búsqueda avanzada, etiquetas e hilos.",
      antigravityRole: "Plugin oficial para buscar, leer, redactar borradores y enviar correos directamente desde Antigravity.",
      capabilities: ["Buscar correos", "Leer hilos", "Redactar", "Enviar emails"]
    },
    {
      id: "gdrive",
      name: "Google Drive",
      category: "workspace",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/gdrive",
      tagline: "Almacenamiento y colaboración en la nube",
      description: "Repositorio centralizado para almacenar, organizar y compartir archivos y carpetas en tiempo real.",
      antigravityRole: "Plugin oficial para buscar archivos, subir, descargar y gestionar permisos de uso compartido.",
      capabilities: ["Buscar archivos", "Subir y descargar", "Compartir"]
    },
    {
      id: "gdocs",
      name: "Google Docs",
      category: "workspace",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/gdocs",
      tagline: "Editor colaborativo de documentos",
      description: "Procesador de textos en la nube con edición simultánea, sugerencias y comentarios.",
      antigravityRole: "Plugin oficial para leer, redactar y editar documentos directamente con el agente.",
      capabilities: ["Leer documentos", "Redactar", "Editar contenido"]
    },
    {
      id: "gsheets",
      name: "Google Sheets",
      category: "workspace",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/gsheets",
      tagline: "Hojas de cálculo colaborativas en la nube",
      description: "Análisis de datos, fórmulas, tablas dinámicas y reportes financieros colaborativos.",
      antigravityRole: "Plugin oficial para leer rangos, escribir datos y aplicar formato en hojas de cálculo.",
      capabilities: ["Leer celdas", "Escribir datos", "Formatear tablas"]
    },
    {
      id: "gslides",
      name: "Google Slides",
      category: "workspace",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/gslides",
      tagline: "Creación de presentaciones colaborativas",
      description: "Herramienta para diseñar diapositivas y presentaciones interactivas en equipo.",
      antigravityRole: "Plugin oficial para leer, editar diapositivas y exportar presentaciones.",
      capabilities: ["Leer slides", "Editar diapositivas", "Exportar"]
    },
    {
      id: "gcalendar",
      name: "Google Calendar",
      category: "workspace",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/gcalendar",
      tagline: "Agenda y programación inteligente de eventos",
      description: "Gestión de calendarios personales y de equipo, disponibilidad y recordatorios.",
      antigravityRole: "Plugin oficial para consultar disponibilidad, crear eventos y responder invitaciones (RSVP).",
      capabilities: ["Disponibilidad", "Agendar eventos", "RSVP"]
    },
    {
      id: "gmeet",
      name: "Google Meet",
      category: "workspace",
      status: "not_included",
      pluginId: null,
      tagline: "Videoconferencias seguras para equipos",
      description: "Reuniones de video HD, subtítulos en vivo y grabaciones integradas en Workspace.",
      antigravityRole: "Sin plugin oficial dedicado; los enlaces se pueden generar indirectamente al agendar en Google Calendar.",
      capabilities: ["Videollamadas", "Reuniones en vivo"]
    },
    {
      id: "gchat",
      name: "Google Chat",
      category: "workspace",
      status: "not_included",
      pluginId: null,
      tagline: "Mensajería empresarial y espacios de trabajo",
      description: "Comunicación por canales, mensajes directos y bots internos de Google Workspace.",
      antigravityRole: "No dispone aún de plugin oficial en el catálogo de Antigravity.",
      capabilities: ["Mensajería", "Espacios de equipo"]
    },
    {
      id: "gkeep",
      name: "Google Keep",
      category: "workspace",
      status: "not_included",
      pluginId: null,
      tagline: "Notas rápidas, listas y recordatorios",
      description: "Aplicación ligera para capturar ideas, listas de verificación y notas de voz.",
      antigravityRole: "No incluido en Antigravity actualmente.",
      capabilities: ["Notas rápidas", "Listas"]
    },
    {
      id: "gforms",
      name: "Google Forms",
      category: "workspace",
      status: "not_included",
      pluginId: null,
      tagline: "Encuestas y formularios web",
      description: "Recolección de respuestas, cuestionarios y exportación automática a Sheets.",
      antigravityRole: "Sin plugin oficial directo (aunque sus respuestas en Sheets sí pueden leerse con Google Sheets).",
      capabilities: ["Encuestas", "Formularios"]
    },
    {
      id: "gtasks",
      name: "Google Tasks",
      category: "workspace",
      status: "not_included",
      pluginId: null,
      tagline: "Lista simple de tareas de Workspace",
      description: "Gestión personal de pendientes integrada en la barra lateral de Gmail y Calendar.",
      antigravityRole: "Sin plugin oficial dedicado en Antigravity.",
      capabilities: ["Pendientes", "Fechas límite"]
    },
    {
      id: "gsites",
      name: "Google Sites",
      category: "workspace",
      status: "not_included",
      pluginId: null,
      tagline: "Creador de sitios web e intranets sin código",
      description: "Construcción rápida de portales internos y wikis de equipo.",
      antigravityRole: "No incluido en Antigravity.",
      capabilities: ["Intranets", "Sitios no-code"]
    },
    {
      id: "gcontacts",
      name: "Google Contacts",
      category: "workspace",
      status: "not_included",
      pluginId: null,
      tagline: "Agenda y directorio de contactos",
      description: "Sincronización de contactos personales y directorio corporativo de Workspace.",
      antigravityRole: "No cuenta con plugin oficial independiente.",
      capabilities: ["Directorio", "Contactos"]
    },
    {
      id: "gclassroom",
      name: "Google Classroom",
      category: "workspace",
      status: "not_included",
      pluginId: null,
      tagline: "Plataforma educativa para docentes y estudiantes",
      description: "Gestión de aulas virtuales, entregas de tareas y calificaciones.",
      antigravityRole: "No incluido en el Marketplace de Antigravity.",
      capabilities: ["Aulas virtuales", "Calificaciones"]
    },

    // ==================== CLOUD & DESARROLLO ====================
    {
      id: "gcp",
      name: "Google Cloud Platform",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/google-cloud-developer",
      tagline: "Infraestructura cloud de Google (Compute, Run, IAM, Storage)",
      description: "Servicios de cómputo, redes, almacenamiento y despliegue serverless en la nube de Google.",
      antigravityRole: "Plugin oficial Google Cloud Developer: onboarding, credenciales, validación segura de gcloud CLI y docs MCP.",
      capabilities: ["gcloud CLI", "Cloud Run", "IAM & Auth", "Validación segura"]
    },
    {
      id: "bigquery-data",
      name: "BigQuery & GCP Databases",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/data-agent-kit-plugin",
      tagline: "Analítica de datos y bases de datos cloud (Spanner, AlloyDB, Cloud SQL)",
      description: "Data warehouse serverless BigQuery y bases de datos administradas de alto rendimiento en Google Cloud.",
      antigravityRole: "Cubierto por el plugin oficial Data Agent Kit para ingeniería de datos y arquitectura de bases de datos.",
      capabilities: ["BigQuery", "Cloud SQL", "Spanner", "Ingeniería de datos"]
    },
    {
      id: "gke",
      name: "Google Kubernetes Engine",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/google-cloud-developer",
      tagline: "Orquestación administrada de contenedores Kubernetes",
      description: "Despliegue escalable de microservicios y cargas de trabajo en clústeres Kubernetes.",
      antigravityRole: "Soportado mediante flujos gcloud y guías oficiales del plugin Google Cloud Developer.",
      capabilities: ["Clústeres K8s", "Autopilot", "Contenedores"]
    },
    {
      id: "firebase",
      name: "Firebase",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/firebase",
      tagline: "Plataforma de desarrollo backend y apps modernas",
      description: "Firestore, Authentication, Hosting, Cloud Functions, App Hosting e infraestructura de IA para aplicaciones.",
      antigravityRole: "Plugin oficial de Firebase para prototipar, construir y operar aplicaciones completas.",
      capabilities: ["Firestore", "Auth", "Hosting", "App Backend & IA"]
    },
    {
      id: "android-cli",
      name: "Android Developer CLI",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/android-cli-plugin",
      tagline: "Herramientas oficiales de desarrollo Android",
      description: "Compilación, pruebas, emuladores y buenas prácticas para crear aplicaciones Android nativas.",
      antigravityRole: "Plugin oficial Android CLI con herramientas y conocimiento especializado para agentes.",
      capabilities: ["Builds Android", "SDK & Emuladores", "Testing móvil"]
    },
    {
      id: "flutter",
      name: "Flutter & Dart",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/flutter",
      tagline: "Framework UI multiplataforma de Google",
      description: "Desarrollo compilado nativamente para móvil, web, escritorio y embebidos desde un solo código.",
      antigravityRole: "Plugin oficial con skills, reglas, agentes especializados y el servidor Dart MCP.",
      capabilities: ["Dart MCP Server", "iOS/Android/Web", "Skills & Rules"]
    },
    {
      id: "chrome-devtools",
      name: "Chrome DevTools",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/chrome-devtools-plugin",
      tagline: "Depuración, automatización y performance web",
      description: "Inspección profunda del DOM, red, consola, trazas de rendimiento y automatización con Puppeteer.",
      antigravityRole: "Plugin oficial de Chrome DevTools para debugging avanzado y pruebas automatizadas.",
      capabilities: ["Puppeteer", "Performance", "Inspección DOM/Red"]
    },
    {
      id: "maps-platform",
      name: "Google Maps Platform",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/google_maps_platform",
      tagline: "APIs geoespaciales para desarrolladores",
      description: "APIs de Maps JavaScript, Places, Routes, Geocoding y visualización de mapas en apps.",
      antigravityRole: "Plugin oficial con skills y herramientas para integrar Google Maps Platform APIs.",
      capabilities: ["Places API", "Routes API", "Geocoding", "Maps JS"]
    },
    {
      id: "looker",
      name: "Looker",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/looker",
      tagline: "Business Intelligence y modelado semántico LookML",
      description: "Plataforma de BI empresarial de Google Cloud para exploración gobernada de datos y dashboards.",
      antigravityRole: "Plugin oficial con servidor Looker MCP para consultar datos, ejecutar Looks y validar LookML.",
      capabilities: ["Looker MCP", "Looks & Dashboards", "LookML"]
    },
    {
      id: "home-dev",
      name: "Google Home Developer",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/google-home-developer",
      tagline: "Desarrollo de dispositivos inteligentes, Matter y OpenThread",
      description: "Integración cloud-to-cloud y protocolos de hogar inteligente para fabricantes y devs.",
      antigravityRole: "Plugin oficial con servidor MCP de Google Home Developer para documentación y diagnósticos.",
      capabilities: ["Matter", "OpenThread", "Diagnósticos C2C"]
    },
    {
      id: "dev-knowledge",
      name: "Google Developer Knowledge",
      category: "dev",
      status: "official",
      pluginId: "antigravity-plugins-official/plugin/google-developer-knowledge",
      tagline: "Base de documentación oficial unificada de Google",
      description: "Búsqueda fundamentada en documentación oficial de Cloud, Gemini, Android, Firebase, Flutter y Web.",
      antigravityRole: "Plugin oficial MCP que mantiene a los agentes actualizados con las docs oficiales de Google.",
      capabilities: ["Docs GCP", "Docs Gemini", "Docs Android/Web"]
    },
    {
      id: "angular",
      name: "Angular",
      category: "dev",
      status: "not_included",
      pluginId: null,
      tagline: "Framework web TypeScript de Google",
      description: "Framework completo para aplicaciones web empresariales de gran escala.",
      antigravityRole: "Antigravity programa en Angular sin problemas, pero no existe un plugin oficial dedicado en el Marketplace.",
      capabilities: ["TypeScript", "Frontend Web"]
    },
    {
      id: "golang",
      name: "Go (Golang)",
      category: "dev",
      status: "not_included",
      pluginId: null,
      tagline: "Lenguaje de programación concurrente creado por Google",
      description: "Lenguaje compilado de alto rendimiento para backends, microservicios e infraestructura cloud.",
      antigravityRole: "Soportado a nivel de código y terminal, sin plugin dedicado en el catálogo oficial.",
      capabilities: ["Backend", "Concurrencia", "Cloud Native"]
    },
    {
      id: "play-console",
      name: "Google Play Console",
      category: "dev",
      status: "not_included",
      pluginId: null,
      tagline: "Consola de publicación y analítica de apps Android",
      description: "Gestión de lanzamientos, pruebas cerradas, reseñas y monetización en Play Store.",
      antigravityRole: "No cuenta con plugin oficial en Antigravity actualmente.",
      capabilities: ["Publicación", "Android Vitals"]
    },

    // ==================== BÚSQUEDA, MAPAS & WEB ====================
    {
      id: "google-search",
      name: "Google Search",
      category: "search",
      status: "native",
      pluginId: null,
      tagline: "El motor de búsqueda web de Google",
      description: "Indexación y recuperación de información en tiempo real de toda la web.",
      antigravityRole: "Integrado de forma nativa en Antigravity mediante la herramienta de búsqueda web en vivo.",
      capabilities: ["Búsqueda en vivo", "Investigación", "Citas URL"]
    },
    {
      id: "chrome",
      name: "Google Chrome",
      category: "search",
      status: "native",
      pluginId: "antigravity-plugins-official/plugin/chrome-devtools-plugin",
      tagline: "Navegador web de Google",
      description: "Navegación web, aplicaciones cliente, extensiones y estándares web modernos.",
      antigravityRole: "Integrado nativamente con el subagente Browser integrado y ampliable con el plugin Chrome DevTools.",
      capabilities: ["Subagente Browser", "Interacción UI", "Capturas & Pruebas"]
    },
    {
      id: "google-maps-app",
      name: "Google Maps (Consumo)",
      category: "search",
      status: "partial",
      pluginId: "antigravity-plugins-official/plugin/google_maps_platform",
      tagline: "Mapas, reseñas locales y navegación paso a paso",
      description: "Aplicación de mapas y exploración de lugares para usuarios finales.",
      antigravityRole: "Integración parcial: las APIs de desarrollo sí tienen plugin oficial, mientras que la app personal solo se usa vía navegador.",
      capabilities: ["APIs vía Maps Platform", "Navegador integrado"]
    },
    {
      id: "translate",
      name: "Google Translate",
      category: "search",
      status: "not_included",
      pluginId: null,
      tagline: "Traducción automática en más de 130 idiomas",
      description: "Traduce texto, documentos, sitios web y conversaciones en tiempo real.",
      antigravityRole: "No tiene plugin dedicado (aunque los modelos Gemini nativos traducen directamente).",
      capabilities: ["Traducción", "Idiomas"]
    },
    {
      id: "earth",
      name: "Google Earth",
      category: "search",
      status: "not_included",
      pluginId: null,
      tagline: "Globo virtual 3D e imágenes satelitales",
      description: "Exploración geográfica en 3D, recorridos virtuales y datos geoespaciales.",
      antigravityRole: "No incluido en Antigravity.",
      capabilities: ["Satélite 3D", "Cartografía"]
    },
    {
      id: "scholar",
      name: "Google Scholar",
      category: "search",
      status: "not_included",
      pluginId: null,
      tagline: "Buscador de literatura académica y citas",
      description: "Indexación de artículos revisados por pares, tesis y libros académicos.",
      antigravityRole: "Sin plugin directo de Scholar (para investigación científica Antigravity ofrece el plugin oficial Scientific Literature).",
      capabilities: ["Papers", "Citas académicas"]
    },
    {
      id: "news",
      name: "Google News",
      category: "search",
      status: "not_included",
      pluginId: null,
      tagline: "Agregador inteligente de noticias globales",
      description: "Cobertura curada de medios y seguimiento de temas de actualidad.",
      antigravityRole: "Sin plugin dedicado; las noticias se consultan mediante Google Search nativo.",
      capabilities: ["Noticias", "Actualidad"]
    },
    {
      id: "finance",
      name: "Google Finance",
      category: "search",
      status: "not_included",
      pluginId: null,
      tagline: "Información financiera y seguimiento de mercados",
      description: "Cotizaciones de acciones, índices, divisas y portafolios.",
      antigravityRole: "No cuenta con plugin oficial en Antigravity.",
      capabilities: ["Mercados", "Acciones"]
    },
    {
      id: "flights",
      name: "Google Flights & Travel",
      category: "search",
      status: "not_included",
      pluginId: null,
      tagline: "Comparador de vuelos, hoteles y viajes",
      description: "Exploración de tarifas aéreas, alertas de precios y planificación de itinerarios.",
      antigravityRole: "No incluido como plugin; solo utilizable a través del subagente navegador.",
      capabilities: ["Vuelos", "Hoteles"]
    },
    {
      id: "waze",
      name: "Waze",
      category: "search",
      status: "not_included",
      pluginId: null,
      tagline: "Navegación GPS y reportes de tráfico comunitarios",
      description: "Rutas en tiempo real impulsadas por alertas de conductores.",
      antigravityRole: "No incluido en Antigravity.",
      capabilities: ["Tráfico real", "Rutas GPS"]
    },

    // ==================== MEDIOS, CONSUMO & PAGOS ====================
    {
      id: "youtube",
      name: "YouTube",
      category: "consumer",
      status: "partial",
      pluginId: "antigravity-plugins-partners/plugin/zapier",
      tagline: "Plataforma global de video y creadores",
      description: "Streaming de video, canales, transmisiones en vivo y YouTube Shorts.",
      antigravityRole: "Integración parcial: sin plugin oficial de Google, pero automatizable mediante Zapier (partner) o el navegador integrado.",
      capabilities: ["Vía Zapier", "Navegador integrado"]
    },
    {
      id: "youtube-music",
      name: "YouTube Music",
      category: "consumer",
      status: "not_included",
      pluginId: null,
      tagline: "Streaming de música, playlists y videoclips",
      description: "Catálogo musical personalizado integrado con la cuenta de YouTube.",
      antigravityRole: "Sin plugin oficial (acciones personales en listas solo mediante el navegador web).",
      capabilities: ["Streaming musical", "Playlists"]
    },
    {
      id: "photos",
      name: "Google Photos",
      category: "consumer",
      status: "not_included",
      pluginId: null,
      tagline: "Galería inteligente y respaldo en la nube",
      description: "Almacenamiento, edición con IA y organización automática de fotografías y videos.",
      antigravityRole: "No incluido en Antigravity actualmente.",
      capabilities: ["Respaldo", "Edición IA"]
    },
    {
      id: "play-store",
      name: "Google Play Store",
      category: "consumer",
      status: "not_included",
      pluginId: null,
      tagline: "Tienda oficial de apps, juegos y libros",
      description: "Distribución digital para el ecosistema Android.",
      antigravityRole: "No incluido en Antigravity.",
      capabilities: ["Apps Android", "Suscripciones"]
    },
    {
      id: "google-tv",
      name: "Google TV",
      category: "consumer",
      status: "not_included",
      pluginId: null,
      tagline: "Experiencia de entretenimiento para Smart TVs",
      description: "Agregador de servicios de streaming y control de TV inteligente.",
      antigravityRole: "No incluido en Antigravity.",
      capabilities: ["Streaming TV", "Chromecast"]
    },
    {
      id: "wallet",
      name: "Google Wallet / Pay",
      category: "consumer",
      status: "not_included",
      pluginId: null,
      tagline: "Pagos digitales, tarjetas y pases",
      description: "Billetera digital segura para pagos sin contacto, boletos e identificaciones.",
      antigravityRole: "No incluido (por seguridad, los pagos siempre requieren acción directa del usuario).",
      capabilities: ["Pagos NFC", "Tarjetas y pases"]
    },

    // ==================== HARDWARE & SISTEMAS ====================
    {
      id: "android-os",
      name: "Android OS",
      category: "hardware",
      status: "partial",
      pluginId: "antigravity-plugins-official/plugin/android-cli-plugin",
      tagline: "Sistema operativo móvil más usado del mundo",
      description: "Plataforma móvil de código abierto para smartphones, tablets y dispositivos conectados.",
      antigravityRole: "Integración parcial: el desarrollo de apps Android sí tiene plugin oficial (Android CLI), no el control de dispositivos de consumo.",
      capabilities: ["Desarrollo vía Android CLI", "Emulación"]
    },
    {
      id: "chromeos",
      name: "ChromeOS / Chromebook",
      category: "hardware",
      status: "not_included",
      pluginId: null,
      tagline: "Sistema operativo cloud-first de Google",
      description: "SO rápido y seguro centrado en aplicaciones web, Android y entorno Linux.",
      antigravityRole: "No cuenta con plugin específico en Antigravity.",
      capabilities: ["Laptops", "Entorno Web"]
    },
    {
      id: "pixel",
      name: "Google Pixel",
      category: "hardware",
      status: "not_included",
      pluginId: null,
      tagline: "Familia de smartphones, tablets y Pixel Watch",
      description: "Hardware insignia diseñado por Google con chips Tensor e IA integrada.",
      antigravityRole: "Producto de hardware; no tiene plugin dedicado en Antigravity.",
      capabilities: ["Smartphones", "Tensor AI"]
    },
    {
      id: "nest",
      name: "Google Nest & Home",
      category: "hardware",
      status: "partial",
      pluginId: "antigravity-plugins-official/plugin/google-home-developer",
      tagline: "Hogar inteligente: bocinas, cámaras y termostatos",
      description: "Dispositivos conectados y automatización doméstica del ecosistema Google Home.",
      antigravityRole: "Integración parcial: existe plugin oficial para desarrolladores (Google Home Developer), no para control doméstico personal.",
      capabilities: ["Solo desarrollo / Matter", "Diagnósticos"]
    },
    {
      id: "wear-fitbit",
      name: "Wear OS & Fitbit",
      category: "hardware",
      status: "not_included",
      pluginId: null,
      tagline: "Relojes inteligentes y seguimiento de salud",
      description: "Plataforma wearable para deporte, sueño y notificaciones.",
      antigravityRole: "No incluido en Antigravity.",
      capabilities: ["Wearables", "Salud"]
    },
    {
      id: "android-auto",
      name: "Android Auto",
      category: "hardware",
      status: "not_included",
      pluginId: null,
      tagline: "Conectividad inteligente en vehículos",
      description: "Interfaz optimizada para conducción con navegación, música y comandos por voz.",
      antigravityRole: "No incluido en Antigravity.",
      capabilities: ["Automotriz", "Asistente en ruta"]
    },

    // ==================== MARKETING & NEGOCIOS ====================
    {
      id: "analytics",
      name: "Google Analytics (GA4)",
      category: "business",
      status: "partial",
      pluginId: "antigravity-plugins-partners/plugin/adspirer-analytics",
      tagline: "Analítica web y de aplicaciones",
      description: "Medición de tráfico, eventos, embudos de conversión y audiencias digitales.",
      antigravityRole: "Integración parcial (solo lectura): disponible mediante el plugin partner Adspirer Marketing Analytics.",
      capabilities: ["Reportes GA4", "Solo lectura vía Partner"]
    },
    {
      id: "search-console",
      name: "Google Search Console",
      category: "business",
      status: "partial",
      pluginId: "antigravity-plugins-partners/plugin/adspirer-analytics",
      tagline: "Monitoreo SEO e indexación en Google Search",
      description: "Métricas de impresiones, clics, posicionamiento orgánico y salud técnica del sitio.",
      antigravityRole: "Integración parcial (solo lectura): consultable mediante plugin partner de analítica de marketing.",
      capabilities: ["Métricas SEO", "Solo lectura vía Partner"]
    },
    {
      id: "google-ads",
      name: "Google Ads",
      category: "business",
      status: "partial",
      pluginId: "antigravity-plugins-partners/plugin/adspirer-analytics",
      tagline: "Plataforma publicitaria de búsqueda, display y YouTube",
      description: "Gestión de campañas de pago por clic, conversiones, CPA y retorno de inversión.",
      antigravityRole: "Integración parcial: reportes de gasto, CPA y ROAS solo lectura vía partner; sin gestión oficial directa.",
      capabilities: ["Reportes CPA/ROAS", "Solo lectura vía Partner"]
    },
    {
      id: "adsense",
      name: "Google AdSense",
      category: "business",
      status: "not_included",
      pluginId: null,
      tagline: "Monetización publicitaria para editores web",
      description: "Inserción automática de anuncios y generación de ingresos para sitios y blogs.",
      antigravityRole: "No incluido en Antigravity.",
      capabilities: ["Monetización", "Publicidad web"]
    },
    {
      id: "business-profile",
      name: "Google Business Profile",
      category: "business",
      status: "not_included",
      pluginId: null,
      tagline: "Presencia de negocios locales en Search y Maps",
      description: "Gestión de horarios, reseñas de clientes, fotos y ubicación comercial.",
      antigravityRole: "No incluido en Antigravity actualmente.",
      capabilities: ["Negocios locales", "Reseñas"]
    },
    {
      id: "merchant-center",
      name: "Google Merchant Center",
      category: "business",
      status: "not_included",
      pluginId: null,
      tagline: "Catálogo de productos para Google Shopping",
      description: "Sincronización de inventarios, precios y feeds de e-commerce en Google.",
      antigravityRole: "No incluido en Antigravity.",
      capabilities: ["E-commerce", "Feeds Shopping"]
    }
  ]
};
