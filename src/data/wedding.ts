export type WeddingEventId = "mehndi" | "nikah" | "reception";

export type WeddingEvent = {
  id: WeddingEventId;
  name: string;
  dateLabel: string;
  timeLabel: string;
  startsAt: string;
  endsAt: string;
  image: string;
  imageAlt: string;
};

export const wedding = {
  groomName: "Ameen",
  brideName: "Fathima",
  coupleNames: "Ameen & Fathima",
  dateLabel: "20 December 2026",
  countdownTarget: "2026-12-20T00:00:00+05:30",
  timezone: "Asia/Kolkata",
  tagline: "Two hearts, one beautiful journey.",
  venue: {
    name: "The Garden House, Kozhikode",
    address: "The Garden House, Kozhikode, Kerala, India",
    mapQuery: "The Garden House, Kozhikode, Kerala, India",
    verified: false,
  },
  faqs: [
    {
      id: "date",
      question: "When is the wedding?",
      answer: "The wedding day is 20 December 2026. The Nikah begins at 10:00 AM IST, followed by the reception at 6:30 PM IST.",
    },
    {
      id: "venue",
      question: "Where will we gather?",
      answer: "The current draft venue is The Garden House, Kozhikode, Kerala. This destination is unverified and will need confirmation before guests travel.",
    },
    {
      id: "dress-code",
      question: "What should I wear?",
      answer: "Festive formal attire is a suggested placeholder. The final dress code has not yet been confirmed.",
    },
    {
      id: "timings",
      question: "What are the event timings?",
      answer: "Mehndi is on 18 December at 5:00 PM IST. The Nikah is on 20 December at 10:00 AM IST, and the reception is on 20 December at 6:30 PM IST.",
    },
    {
      id: "rsvp",
      question: "How can I RSVP?",
      answer: "Please use the RSVP form on this page to share your attendance and the celebrations you can join. This invitation preview does not send or store your reply.",
    },
  ],
} as const;

export const events: WeddingEvent[] = [
  {
    id: "mehndi",
    name: "Mehndi Ceremony",
    dateLabel: "Friday, 18 December 2026",
    timeLabel: "5:00 PM IST",
    startsAt: "2026-12-18T17:00:00+05:30",
    endsAt: "2026-12-18T18:00:00+05:30",
    image: "/images/mehndi.jpg",
    imageAlt: "Intricate henna mehndi and antique gold bangles",
  },
  {
    id: "nikah",
    name: "Nikah Ceremony",
    dateLabel: "Sunday, 20 December 2026",
    timeLabel: "10:00 AM IST",
    startsAt: "2026-12-20T10:00:00+05:30",
    endsAt: "2026-12-20T11:00:00+05:30",
    image: "/images/nikah.jpg",
    imageAlt: "A serene Nikah ceremony with family gathered nearby",
  },
  {
    id: "reception",
    name: "Wedding Reception",
    dateLabel: "Sunday, 20 December 2026",
    timeLabel: "6:30 PM IST",
    startsAt: "2026-12-20T18:30:00+05:30",
    endsAt: "2026-12-20T19:30:00+05:30",
    image: "/images/reception.jpg",
    imageAlt: "A garden reception table dressed in ivory and candlelight",
  },
];

export const storyMoments = [
  {
    date: "A beginning",
    title: "A gentle hello",
    description: "Some of the most meaningful stories begin in the simplest of ways.",
  },
  {
    date: "A promise",
    title: "A future imagined",
    description: "A shared hope becomes a promise to keep choosing one another.",
  },
  {
    date: "20 December 2026",
    title: "The next chapter",
    description: "A new beginning, made even lovelier with the people they love nearby.",
  },
];

export type GalleryItem = {
  src: string;
  alt: string;
  caption: string;
  layout: "tall" | "wide" | "standard";
};

export const galleryItems: GalleryItem[] = [
  {
    src: "/images/couple-portrait.jpg",
    alt: "Ameen and Fathima in a quiet courtyard",
    caption: "A moment, just for two",
    layout: "tall",
  },
  {
    src: "/images/mehndi.jpg",
    alt: "Fresh henna patterns on a bride's hands",
    caption: "The smallest details",
    layout: "standard",
  },
  {
    src: "/images/wedding-details.jpg",
    alt: "Ivory roses and champagne ribbon on a sunlit stone surface",
    caption: "A little softness",
    layout: "wide",
  },
  {
    src: "/images/nikah.jpg",
    alt: "Ameen and Fathima at their Nikah ceremony",
    caption: "A promise made",
    layout: "standard",
  },
  {
    src: "/images/reception.jpg",
    alt: "An intimate garden reception at dusk",
    caption: "Together, into the evening",
    layout: "tall",
  },
  {
    src: "/images/wedding-hero.jpg",
    alt: "Ameen and Fathima surrounded by golden-hour garden light",
    caption: "The day we begin",
    layout: "standard",
  },
];