import type { Dictionary } from "./en";

const fr: Dictionary = {
  meta: {
    title: "ELYSIUM — Maison de l’ambition moderne",
    description:
      "ELYSIUM est une maison de mode internationale de l’ambition moderne. Collections éditoriales, savoir-faire européen, authenticité vérifiée.",
  },
  intro: {
    skip: "Passer",
    tagline: "Née de l’ambition",
  },
  header: {
    home: "ELYSIUM — accueil",
    collections: "Collections",
    maison: "La Maison",
    preferences: "Préférences",
    language: "Langue",
    currency: "Devise",
    theme: "Apparence",
    light: "Clair",
    dark: "Sombre",
    toggleTheme: "Changer d’apparence",
    close: "Fermer",
  },
  nav: {
    label: "Navigation principale",
    items: {
      catalog: "Catalogue",
      search: "Recherche",
      authenticity: "Authenticité",
      account: "Compte",
    },
  },
  home: {
    hero: {
      issue: "N°01",
      season: "Automne — Hiver 2026",
      eyebrow: "Chapitre I",
      titleLine1: "L’art",
      titleLine2: "de l’ambition",
      lead: "Une coupe précise, des matières choisies avec retenue. Un premier chapitre écrit pour celles et ceux qui tracent leur propre voie.",
      ctaPrimary: "Découvrir la collection",
      ctaSecondary: "Authenticité",
      captionMain: "Campagne — Chapitre I",
      captionSecondary: "Étude d’atelier",
    },
    manifesto: {
      label: "Manifeste",
      translation: "ELYSIUM n’est pas née dans une salle de conseil. Elle est née de l’ambition.",
      body: "Nous créons pour celles et ceux qui mesurent la réussite non aux applaudissements, mais à ce qu’ils construisent. Chaque silhouette plaide pour une assurance tranquille.",
      signature: "La Maison ELYSIUM",
    },
    strip: {
      label: "En images",
      title: "Études de l’atelier",
      previous: "Images précédentes",
      next: "Images suivantes",
      region: "Photographies de l’atelier, défilement horizontal",
      frames: ["Le manteau", "Laine, non teinte", "Essayage", "Nocturne", "Finitions main", "La silhouette"],
    },
    collections: {
      label: "Nouvelles collections",
      title: "Quatre chapitres, une conviction",
      intro:
        "Chaque collection est composée comme un éditorial : peu de pièces, des proportions pensées, une seule idée menée jusqu’au bout.",
      explore: "Découvrir",
      items: {
        ambition: {
          name: "Ambition",
          season: "Automne — Hiver 2026",
          text: "Un tailleur structuré, en noir et bordeaux profond.",
        },
        nocturne: {
          name: "Nocturne",
          season: "Soir",
          text: "Silhouettes du soir en soie, velours et ombre.",
        },
        "atelier-blanc": {
          name: "Atelier Blanc",
          season: "Essentiels",
          text: "Chemises blanches et maille, coupées pour durer.",
        },
        hanami: {
          name: "Hanami",
          season: "Capsule",
          text: "Une capsule autour du sakura, notre motif signature.",
        },
      },
    },
    maison: {
      label: "La Maison",
      title: "ELYSIUM n’est pas née dans une salle de conseil.",
      blocks: [
        {
          title: "Atelier",
          text: "Des patrons tracés à la main, des prototypes affinés jusqu’à ce que la ligne devienne évidente. Moins de pièces, mieux faites.",
        },
        {
          title: "Authenticité",
          text: "Chaque pièce portera une identité unique, vérifiable ici, sur notre propre plateforme — une trace qui accompagne le vêtement.",
        },
        {
          title: "International",
          text: "Pensée en Europe, adressée au monde. ELYSIUM parle cinq langues et accueille chaque client dans sa propre devise.",
        },
      ],
    },
  },
  pages: {
    back: "Retour à la Maison",
    status: "En préparation",
    catalog: {
      eyebrow: "Catalogue",
      title: "La collection se compose",
      body: "Le catalogue complet d’ELYSIUM ouvrira avec le premier chapitre. Chaque pièce sera présentée comme une page éditoriale, et non comme une simple vignette.",
    },
    search: {
      eyebrow: "Recherche",
      title: "Trouvez la pièce que vous cherchez",
      body: "La recherche par collection, matière et silhouette ouvrira avec le catalogue.",
    },
    authenticity: {
      eyebrow: "Authenticité",
      title: "Chaque pièce, vérifiable",
      body: "Chaque vêtement ELYSIUM portera un identifiant unique. Vous pourrez ici confirmer en quelques secondes son origine, sa collection et sa provenance.",
    },
    account: {
      eyebrow: "Compte",
      title: "Votre salon privé",
      body: "L’espace client — commandes, pièces enregistrées, certificats d’authenticité et préférences — ouvrira avec la boutique.",
    },
  },
  footer: {
    tagline: "Une maison de l’ambition moderne.",
    maison: "Maison",
    services: "Service client",
    preferences: "Préférences",
    rights: "Tous droits réservés.",
  },
  notFound: {
    eyebrow: "404",
    title: "Cette page n’existe pas",
    body: "La page que vous cherchez a peut-être été déplacée, ou n’a jamais fait partie de la collection.",
  },
  products: {
    label: "Les premières pièces",
    title: "Deux pièces, une signature",
    intro:
      "Nos deux premiers vêtements : une même silhouette ajustée, écrite en noir et en blanc, chacune avec son sakura et sa doublure.",
    discover: "Découvrir",
    back: "Retour au catalogue",
    priceTba: "Prix annoncé prochainement",
    availability: "En préparation",
    detailsTitle: "Détails",
    items: {
      "elysium-black": {
        name: "ELYSIUM Black",
        line: "Cardigan zippé ajusté",
        description:
          "Un cardigan zippé ajusté pour femme, en noir. La broderie sakura signature descend de l’épaule le long de la manche ; à l’intérieur, une douce doublure rose sakura.",
        details: [
          { label: "Extérieur", value: "Noir" },
          { label: "Doublure", value: "Rose sakura" },
          { label: "Broderie", value: "Sakura, rose" },
          { label: "Col", value: "Col montant" },
          { label: "Fermeture", value: "Zip métallique double curseur" },
        ],
      },
      "elysium-white": {
        name: "ELYSIUM White",
        line: "Cardigan zippé ajusté",
        description:
          "Un cardigan zippé ajusté pour femme, en blanc, aux manches côtelées. Une broderie sakura rouge profond court de l’épaule au poignet ; à l’intérieur, une doublure bordeaux.",
        details: [
          { label: "Extérieur", value: "Blanc, manches côtelées" },
          { label: "Doublure", value: "Bordeaux" },
          { label: "Broderie", value: "Sakura, rouge" },
          { label: "Matière", value: "Viscose–nylon, maille dense" },
          { label: "Fermeture", value: "Zip métallique" },
        ],
      },
    },
  },
  viewer: {
    photos: "Photos",
    turntable: "360°",
    model: "3D",
    label: "Visionneuse",
    concept: "Rendu concept",
    hint: "Glissez pour déplacer · pincez ou faites défiler pour zoomer",
    zoomIn: "Zoomer",
    zoomOut: "Dézoomer",
    reset: "Réinitialiser la vue",
    backToFull: "Revenir à la vue d’ensemble",
    fullscreen: "Plein écran",
    exitFullscreen: "Quitter le plein écran",
    details: "Détails",
    forthcoming: "Bientôt",
    views: {
      front: "Face",
      back: "Dos",
      left: "Côté gauche",
      right: "Côté droit",
      embroidery: "Broderie",
      lining: "Zip et doublure",
      fabric: "Matière",
    },
    hotspots: {
      embroidery: "Broderie sakura",
      lining: "Doublure",
      zipper: "Zip",
    },
    open3d: "Voir en 3D",
    loading3d: "Chargement du modèle 3D…",
    error3d: "La vue 3D n’a pas pu être chargée.",
    rotateHint: "Glissez pour tourner",
    zipperLabel: "Ouvrir le zip",
    zipperHint: "Faites glisser le curseur vers le bas pour ouvrir, vers le haut pour fermer",
  },
  install: {
    eyebrow: "L’application",
    title: "ELYSIUM sur votre écran d’accueil",
    iosStep1: "Touchez",
    iosStep2: "puis",
    iosAction: "Sur l’écran d’accueil",
    install: "Installer l’application",
    dismiss: "Fermer",
  },
  media: {
    placeholder: "Photographie à venir",
  },
};

export default fr;
