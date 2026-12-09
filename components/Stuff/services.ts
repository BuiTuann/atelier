export type Service = {
  id: string;
  title: string;
  text: string;
  image: string;
  alt: string;
  href: string;
};

export const services: Service[] = [
  {
    id: "residential",
    title: "Residential Interiors",
    text: "Whole-home design, from the first sketch to the last cushion.",
    image: "/Hero/photo1.jpg",
    alt: "A calm living room with linen sofa and oak flooring",
    href: "#residential",
  },
  {
    id: "hospitality",
    title: "Hospitality & Commercial",
    text: "Hotels, restaurants and workplaces with a clear point of view.",
    image: "/Hero/photo2.jpg",
    alt: "A boutique hotel lobby with warm stone surfaces",
    href: "#hospitality",
  },
  {
    id: "planning",
    title: "Space Planning",
    text: "Layouts that make rooms feel larger, lighter and easier to live in.",
    image: "/Hero/photo3.jpg",
    alt: "An open-plan interior with long sightlines",
    href: "#planning",
  },
  {
    id: "joinery",
    title: "Bespoke Joinery",
    text: "Custom wardrobes, shelving and furniture, built to fit your space.",
    image: "/Hero/photo4.jpg",
    alt: "A built-in oak wardrobe with brass handles",
    href: "#joinery",
  },
  {
    id: "styling",
    title: "Styling & Art Curation",
    text: "The final layer: objects, art and textiles that finish a room.",
    image: "/Hero/photo5.jpg",
    alt: "A styled console with ceramics and a framed print",
    href: "#styling",
  },
];