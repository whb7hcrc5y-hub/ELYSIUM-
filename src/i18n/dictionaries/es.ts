import type { Dictionary } from "./en";

const es: Dictionary = {
  meta: {
    title: "ELYSIUM — Maison de la ambición moderna",
    description:
      "ELYSIUM es una casa de moda internacional de la ambición moderna. Colecciones editoriales, artesanía europea, autenticidad verificada.",
  },
  intro: {
    skip: "Saltar",
    tagline: "Nacida de la ambición",
  },
  header: {
    home: "ELYSIUM — inicio",
    collections: "Colecciones",
    maison: "La Maison",
    preferences: "Preferencias",
    language: "Idioma",
    currency: "Moneda",
    theme: "Apariencia",
    light: "Claro",
    dark: "Oscuro",
    toggleTheme: "Cambiar apariencia",
    close: "Cerrar",
  },
  nav: {
    label: "Navegación principal",
    items: {
      catalog: "Catálogo",
      search: "Buscar",
      authenticity: "Autenticidad",
      account: "Cuenta",
    },
  },
  home: {
    hero: {
      issue: "N°01",
      season: "Otoño — Invierno 2026",
      eyebrow: "Capítulo I",
      titleLine1: "El arte",
      titleLine2: "de la ambición",
      lead: "Sastrería cortada con precisión, tejidos elegidos con mesura. Un primer capítulo escrito para quienes trazan su propio camino.",
      ctaPrimary: "Descubrir la colección",
      ctaSecondary: "Autenticidad",
      captionMain: "Campaña — Capítulo I",
      captionSecondary: "Estudio de taller",
    },
    manifesto: {
      label: "Manifiesto",
      translation: "ELYSIUM no nació en una sala de juntas. Nació de la ambición.",
      body: "Diseñamos para quienes miden el éxito no por los aplausos, sino por lo que crean. Cada silueta es un argumento a favor de la confianza serena.",
      signature: "La Maison ELYSIUM",
    },
    strip: {
      label: "En imágenes",
      title: "Estudios del taller",
      previous: "Imágenes anteriores",
      next: "Imágenes siguientes",
      region: "Fotografías del taller, desplazamiento horizontal",
      frames: ["El abrigo", "Lana, sin teñir", "Prueba", "Nocturne", "Acabado a mano", "La silueta"],
    },
    collections: {
      label: "Nuevas colecciones",
      title: "Cuatro capítulos, una convicción",
      intro:
        "Cada colección se compone como un editorial: pocas piezas, proporciones meditadas, una sola idea llevada hasta el final.",
      explore: "Explorar",
      items: {
        ambition: {
          name: "Ambition",
          season: "Otoño — Invierno 2026",
          text: "Sastrería estructurada en negro y burdeos profundo.",
        },
        nocturne: {
          name: "Nocturne",
          season: "Noche",
          text: "Siluetas de noche en seda, terciopelo y sombra.",
        },
        "atelier-blanc": {
          name: "Atelier Blanc",
          season: "Esenciales",
          text: "Camisería blanca y punto, cortados para perdurar.",
        },
        hanami: {
          name: "Hanami",
          season: "Cápsula",
          text: "Una cápsula en torno al sakura, nuestro motivo insignia.",
        },
      },
    },
    maison: {
      label: "La Maison",
      title: "ELYSIUM no nació en una sala de juntas.",
      blocks: [
        {
          title: "Taller",
          text: "Patrones trazados a mano, prototipos refinados hasta que la línea resulta inevitable. Preferimos menos piezas, bien hechas.",
        },
        {
          title: "Autenticidad",
          text: "Cada pieza llevará una identidad única que podrá verificarse aquí, en nuestra propia plataforma: un registro que acompaña a la prenda.",
        },
        {
          title: "Internacional",
          text: "Concebida en Europa, dirigida al mundo. ELYSIUM habla cinco idiomas y recibe a cada cliente en su propia moneda.",
        },
      ],
    },
  },
  pages: {
    back: "Volver a la Maison",
    status: "En preparación",
    catalog: {
      eyebrow: "Catálogo",
      title: "La colección se está componiendo",
      body: "El catálogo completo de ELYSIUM abrirá con el primer capítulo. Cada pieza se presentará como una página editorial, no como una ficha de producto.",
    },
    search: {
      eyebrow: "Buscar",
      title: "Encuentre la pieza que busca",
      body: "La búsqueda por colecciones, materiales y siluetas abrirá junto con el catálogo.",
    },
    authenticity: {
      eyebrow: "Autenticidad",
      title: "Cada pieza, verificable",
      body: "Cada prenda ELYSIUM llevará un identificador único. Aquí podrá confirmar en segundos su origen, colección y procedencia.",
    },
    account: {
      eyebrow: "Cuenta",
      title: "Su salón privado",
      body: "Las cuentas de cliente — pedidos, piezas guardadas, certificados de autenticidad y preferencias — abrirán con la boutique.",
    },
  },
  footer: {
    tagline: "Una maison de la ambición moderna.",
    maison: "Maison",
    services: "Atención al cliente",
    preferences: "Preferencias",
    rights: "Todos los derechos reservados.",
  },
  notFound: {
    eyebrow: "404",
    title: "Esta página no existe",
    body: "Puede que la página que busca se haya movido o que nunca formara parte de la colección.",
  },
  products: {
    label: "Las primeras piezas",
    title: "Dos piezas, una firma",
    intro:
      "Nuestras dos primeras prendas: la misma silueta entallada, escrita en negro y en blanco, cada una con su sakura y su forro.",
    discover: "Descubrir",
    back: "Volver al catálogo",
    priceTba: "Precio por anunciar",
    availability: "En preparación",
    detailsTitle: "Detalles",
    items: {
      "elysium-black": {
        name: "ELYSIUM Black",
        line: "Cárdigan entallado con cremallera",
        description:
          "Un cárdigan entallado de mujer con cremallera, en negro. El bordado sakura insignia desciende del hombro por la manga; dentro, un suave forro rosa sakura.",
        details: [
          { label: "Exterior", value: "Negro" },
          { label: "Forro", value: "Rosa sakura" },
          { label: "Bordado", value: "Sakura, rosa" },
          { label: "Cuello", value: "Cuello alto" },
          { label: "Cierre", value: "Cremallera metálica de doble cursor" },
        ],
      },
      "elysium-white": {
        name: "ELYSIUM White",
        line: "Cárdigan entallado con cremallera",
        description:
          "Un cárdigan entallado de mujer con cremallera, en blanco, con mangas acanaladas. Un bordado sakura rojo intenso recorre del hombro al puño; dentro, un forro burdeos.",
        details: [
          { label: "Exterior", value: "Blanco, mangas acanaladas" },
          { label: "Forro", value: "Burdeos" },
          { label: "Bordado", value: "Sakura, rojo" },
          { label: "Material", value: "Viscosa–nailon, punto denso" },
          { label: "Cierre", value: "Cremallera metálica" },
        ],
      },
    },
  },
  viewer: {
    photos: "Fotos",
    turntable: "360°",
    model: "3D",
    label: "Visor del producto",
    concept: "Render conceptual",
    hint: "Arrastre para mover · pellizque o desplace para ampliar",
    zoomIn: "Ampliar",
    zoomOut: "Reducir",
    reset: "Restablecer vista",
    backToFull: "Volver a la vista completa",
    fullscreen: "Pantalla completa",
    exitFullscreen: "Salir de pantalla completa",
    details: "Detalles",
    forthcoming: "Próximamente",
    views: {
      front: "Frente",
      back: "Espalda",
      left: "Lado izquierdo",
      right: "Lado derecho",
      embroidery: "Bordado",
      lining: "Cremallera y forro",
      fabric: "Tejido",
    },
    hotspots: {
      embroidery: "Bordado sakura",
      lining: "Forro",
      zipper: "Cremallera",
    },
    open3d: "Ver en 3D",
    loading3d: "Cargando el modelo 3D…",
    error3d: "No se pudo cargar la vista 3D.",
    rotateHint: "Arrastre para girar",
    zipperLabel: "Abrir la cremallera",
    zipperHint: "Arrastre el tirador hacia abajo para abrir, hacia arriba para cerrar",
  },
  install: {
    eyebrow: "La aplicación",
    title: "ELYSIUM en su pantalla de inicio",
    iosStep1: "Toque",
    iosStep2: "y luego",
    iosAction: "Añadir a pantalla de inicio",
    install: "Instalar la aplicación",
    dismiss: "Cerrar",
  },
  media: {
    placeholder: "Fotografía próximamente",
  },
};

export default es;
