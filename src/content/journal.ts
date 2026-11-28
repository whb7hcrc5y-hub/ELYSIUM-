import type { ImageId } from "./images.generated";
import type { Locale } from "@/i18n/config";

/**
 * ELYSIUM Journal. Editorial texts live here (per locale) until a CMS takes
 * over; the shape matches what a CMS entry would provide.
 */
export type JournalCategory = "philosophy" | "collection" | "inspiration" | "campaign";

export interface JournalCopy {
  title: string;
  dek: string;
  body: string[];
}

export interface JournalArticle {
  slug: string;
  category: JournalCategory;
  /** Publication month, ISO yyyy-mm. */
  date: string;
  minutes: number;
  image?: ImageId;
  copy: Record<Locale, JournalCopy>;
}

export const journal: JournalArticle[] = [
  {
    slug: "not-born-in-a-boardroom",
    category: "philosophy",
    date: "2026-11",
    minutes: 2,
    image: "elysium-black/studio-pair",
    copy: {
      en: {
        title: "Not born in a boardroom",
        dek: "Why ELYSIUM begins with an ambition, not a market study.",
        body: [
          "ELYSIUM was not born in a boardroom. It was born from ambition — the quiet, stubborn kind that does not wait for permission and does not need applause.",
          "That is why the maison makes few pieces and makes them precisely. A collection is not a catalogue of options; it is an argument, carried to its end.",
          "We design for people who decide first and explain later. The clothes should do the same: say enough, and never more.",
        ],
      },
      ru: {
        title: "Не в зале заседаний",
        dek: "Почему ELYSIUM начинается с амбиции, а не с исследования рынка.",
        body: [
          "ELYSIUM родился не в зале заседаний. Он родился из амбиции — тихой и упрямой, которая не ждёт разрешения и не нуждается в аплодисментах.",
          "Поэтому дом делает немного вещей и делает их точно. Коллекция — не каталог вариантов, а аргумент, доведённый до конца.",
          "Мы создаём одежду для тех, кто сначала решает, а потом объясняет. Одежда должна поступать так же: сказать достаточно — и ни словом больше.",
        ],
      },
      fr: {
        title: "Pas née dans une salle de conseil",
        dek: "Pourquoi ELYSIUM commence par une ambition, et non par une étude de marché.",
        body: [
          "ELYSIUM n’est pas née dans une salle de conseil. Elle est née de l’ambition — celle, discrète et obstinée, qui n’attend pas de permission et n’a pas besoin d’applaudissements.",
          "C’est pourquoi la maison crée peu de pièces, et les crée avec précision. Une collection n’est pas un catalogue d’options : c’est un argument, mené jusqu’au bout.",
          "Nous créons pour celles et ceux qui décident d’abord et expliquent ensuite. Les vêtements doivent faire de même : dire assez, jamais plus.",
        ],
      },
      es: {
        title: "No nació en una sala de juntas",
        dek: "Por qué ELYSIUM empieza con una ambición y no con un estudio de mercado.",
        body: [
          "ELYSIUM no nació en una sala de juntas. Nació de la ambición: esa ambición callada y tenaz que no espera permiso ni necesita aplausos.",
          "Por eso la maison hace pocas piezas y las hace con precisión. Una colección no es un catálogo de opciones; es un argumento llevado hasta el final.",
          "Diseñamos para quienes deciden primero y explican después. La ropa debe hacer lo mismo: decir lo suficiente, nunca más.",
        ],
      },
      it: {
        title: "Non è nata in una sala riunioni",
        dek: "Perché ELYSIUM comincia da un’ambizione, non da una ricerca di mercato.",
        body: [
          "ELYSIUM non è nata in una sala riunioni. È nata dall’ambizione — quella silenziosa e ostinata che non aspetta permessi e non ha bisogno di applausi.",
          "Per questo la maison realizza pochi capi, e li realizza con precisione. Una collezione non è un catalogo di opzioni: è un argomento portato fino in fondo.",
          "Disegniamo per chi decide prima e spiega dopo. Gli abiti devono fare lo stesso: dire abbastanza, mai di più.",
        ],
      },
    },
  },
  {
    slug: "chapter-one-one-silhouette",
    category: "collection",
    date: "2026-11",
    minutes: 2,
    image: "elysium-black/collar",
    copy: {
      en: {
        title: "Chapter I: one silhouette, two signatures",
        dek: "ELYSIUM Black and White / Scarlet — and a collar worn two ways.",
        body: [
          "Chapter I is a single fitted jacket, written twice. ELYSIUM Black carries a sakura-pink lining and pink embroidery; White / Scarlet answers with scarlet embroidery and a scarlet lining.",
          "The collar is one construction worn two ways. Raised, it is a stand collar — architectural, closed. Folded, it opens and lets the lining speak.",
          "The sakura branch begins at the left shoulder and falls down the sleeve, as if the petals had just landed there.",
        ],
      },
      ru: {
        title: "Глава I: один силуэт, две подписи",
        dek: "ELYSIUM Black и White / Scarlet — и воротник, который носят двумя способами.",
        body: [
          "Глава I — это один приталенный жакет, написанный дважды. ELYSIUM Black — с подкладкой цвета сакуры и розовой вышивкой; White / Scarlet отвечает алой вышивкой и алой подкладкой.",
          "Воротник — одна конструкция, которую носят двумя способами. Поднятый — это стойка, архитектурная и закрытая. Отложной — раскрывается и даёт слово подкладке.",
          "Ветка сакуры начинается на левом плече и спускается по рукаву, словно лепестки только что опустились туда.",
        ],
      },
      fr: {
        title: "Chapitre I : une silhouette, deux signatures",
        dek: "ELYSIUM Black et White / Scarlet — et un col qui se porte de deux façons.",
        body: [
          "Le chapitre I est une seule veste ajustée, écrite deux fois. ELYSIUM Black porte une doublure rose sakura et une broderie rose ; White / Scarlet répond par une broderie et une doublure écarlates.",
          "Le col est une seule construction, portée de deux façons. Relevé, c’est un col montant — architectural, fermé. Rabattu, il s’ouvre et laisse parler la doublure.",
          "La branche de sakura naît à l’épaule gauche et descend le long de la manche, comme si les pétales venaient de s’y poser.",
        ],
      },
      es: {
        title: "Capítulo I: una silueta, dos firmas",
        dek: "ELYSIUM Black y White / Scarlet, y un cuello que se lleva de dos formas.",
        body: [
          "El capítulo I es una sola chaqueta entallada, escrita dos veces. ELYSIUM Black lleva forro rosa sakura y bordado rosa; White / Scarlet responde con bordado y forro escarlata.",
          "El cuello es una sola construcción que se lleva de dos formas. Alzado, es un cuello alto, arquitectónico y cerrado. Doblado, se abre y deja hablar al forro.",
          "La rama de sakura nace en el hombro izquierdo y cae por la manga, como si los pétalos acabaran de posarse allí.",
        ],
      },
      it: {
        title: "Capitolo I: una silhouette, due firme",
        dek: "ELYSIUM Black e White / Scarlet — e un collo che si porta in due modi.",
        body: [
          "Il capitolo I è un’unica giacca sciancrata, scritta due volte. ELYSIUM Black ha una fodera rosa sakura e un ricamo rosa; White / Scarlet risponde con ricamo e fodera scarlatti.",
          "Il collo è un’unica costruzione che si porta in due modi. Alzato è un collo alto, architettonico e chiuso. Risvoltato si apre e lascia parlare la fodera.",
          "Il ramo di sakura nasce sulla spalla sinistra e scende lungo la manica, come se i petali vi si fossero appena posati.",
        ],
      },
    },
  },
  {
    slug: "why-sakura",
    category: "inspiration",
    date: "2026-11",
    minutes: 1,
    image: "elysium-black/embroidery",
    copy: {
      en: {
        title: "Why the sakura",
        dek: "A flower that lasts a few days, embroidered to stay.",
        body: [
          "The cherry blossom is admired precisely because it does not last. A few days of bloom, then a slow rain of petals.",
          "We embroider it so that it stays — not as decoration, but as a reminder: ambition is a season you choose to extend.",
          "On every ELYSIUM piece the sakura is placed once, deliberately, and never repeated as a pattern.",
        ],
      },
      ru: {
        title: "Почему сакура",
        dek: "Цветок, который живёт несколько дней, вышитый, чтобы остаться.",
        body: [
          "Сакурой любуются именно потому, что она недолговечна: несколько дней цветения, затем медленный дождь лепестков.",
          "Мы вышиваем её, чтобы она осталась, — не как украшение, а как напоминание: амбиция — это сезон, который вы сами решаете продлить.",
          "На каждом изделии ELYSIUM сакура размещена один раз, намеренно, и никогда не повторяется как узор.",
        ],
      },
      fr: {
        title: "Pourquoi le sakura",
        dek: "Une fleur qui dure quelques jours, brodée pour rester.",
        body: [
          "On admire la fleur de cerisier précisément parce qu’elle ne dure pas. Quelques jours de floraison, puis une lente pluie de pétales.",
          "Nous la brodons pour qu’elle reste — non comme un ornement, mais comme un rappel : l’ambition est une saison que l’on choisit de prolonger.",
          "Sur chaque pièce ELYSIUM, le sakura est placé une fois, délibérément, et jamais répété en motif.",
        ],
      },
      es: {
        title: "Por qué el sakura",
        dek: "Una flor que dura pocos días, bordada para quedarse.",
        body: [
          "La flor del cerezo se admira precisamente porque no dura. Unos días de floración y luego una lenta lluvia de pétalos.",
          "La bordamos para que permanezca: no como adorno, sino como recordatorio de que la ambición es una estación que uno decide prolongar.",
          "En cada pieza ELYSIUM el sakura aparece una sola vez, de forma deliberada, y nunca se repite como estampado.",
        ],
      },
      it: {
        title: "Perché il sakura",
        dek: "Un fiore che dura pochi giorni, ricamato per restare.",
        body: [
          "Il fiore di ciliegio si ammira proprio perché non dura. Pochi giorni di fioritura, poi una lenta pioggia di petali.",
          "Lo ricamiamo perché resti — non come decorazione, ma come promemoria: l’ambizione è una stagione che si sceglie di prolungare.",
          "Su ogni capo ELYSIUM il sakura è posto una sola volta, deliberatamente, e mai ripetuto come motivo.",
        ],
      },
    },
  },
];

export function findArticle(slug: string): JournalArticle | undefined {
  return journal.find((a) => a.slug === slug);
}
