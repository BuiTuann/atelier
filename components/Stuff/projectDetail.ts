export type Shot = {
  src: string;
  alt: string;
  caption: string;
  layout: "full" | "left" | "right" | "inset" | "narrow"; // picks the position in the gallery grid
};

export const detail = {
  title: "The Hanoi Loft",
  kicker: "Residential · Hanoi · 2026",
  image: "/Projects/project3.jpg",
  alt: "A loft living room with oak floors, linen sofa and tall windows",

  facts: [
    { label: "Location", value: "Hanoi, Vietnam" },
    { label: "Year", value: "2026" },
    { label: "Type", value: "Residential" },
    { label: "Area", value: "180 m²" },
    { label: "Services", value: "Space planning, joinery, styling" },
  ],

  lead: "A former warehouse loft, rebuilt around one idea: let the daylight decide everything else.",

  body: [
    "The client wanted a home that felt calm without feeling empty. We opened the plan, lowered the furniture and kept the palette to oak, lime plaster and linen, so the light could do the decorating.",
    "Every storage wall is bespoke joinery, built with a workshop in Hanoi and finished by hand. Nothing is added that the room does not need.",
  ],

  gallery: [
    {
      src: "/Projects/livingroom.jpg",
      alt: "The open living space seen from the entrance",
      caption: "The living space, opened up to the full width of the loft.",
      layout: "full",
    },
    {
      src: "/Projects/interior2.jpg",
      alt: "A built-in oak wardrobe with brass handles",
      caption: "Bespoke oak joinery with hand-finished brass.",
      layout: "left",
    },
    {
      src: "/Projects/bedroom.jpg",
      alt: "A bedroom with linen bedding and soft daylight",
      caption: "The bedroom, kept low and quiet.",
      layout: "right",
    },
    {
      src: "/Projects/diningroom.jpg",
      alt: "A dining table with ceramics and a stone surface",
      caption: "Dining, with a stone top cut from a single slab.",
      layout: "inset",
    },
    {
      src: "/Projects/interior2.jpg",
      alt: "A detail of lime plaster wall and a ceramic vase",
      caption: "Detail: lime plaster, ceramic, shadow.",
      layout: "narrow",
    },
  ] as Shot[],

  materials: [
    { name: "Natural oak", note: "Wide-plank flooring and all joinery, oiled by hand" },
    { name: "Lime plaster", note: "Walls and ceilings, trowelled in three coats" },
    { name: "Travertine", note: "Dining table and bathroom surfaces" },
    { name: "Aged brass", note: "Handles, rails and lighting" },
  ],
};