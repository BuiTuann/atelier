export type Project = {
  id: string;
  title: string;
  type: string;
  location: string;
  year: string;
  image: string;
  alt: string;
  href: string; // written by hand, points at a real folder in app/projects/
};

export const projects: Project[] = [
  {
    id: "hanoi-loft",
    title: "The Hanoi Loft",
    type: "Residential",
    location: "Hanoi",
    year: "2026",
    image: "/images/project-1.jpg",
    alt: "A loft living room with oak floors and tall windows",
    href: "/projects/hanoi-loft",
  },
  {
    id: "villa-nine",
    title: "Villa Nine",
    type: "Residential",
    location: "Da Nang",
    year: "2025",
    image: "/images/project-2.jpg",
    alt: "A villa terrace with linen furniture and stone flooring",
    href: "/projects/villa-nine",
  },
  {
    id: "the-tea-house",
    title: "The Tea House",
    type: "Hospitality",
    location: "Hanoi",
    year: "2025",
    image: "/images/project-3.jpg",
    alt: "A quiet tea room with low timber seating",
    href: "/projects/the-tea-house",
  },
  {
    id: "studio-k",
    title: "Studio K",
    type: "Workplace",
    location: "Ho Chi Minh City",
    year: "2024",
    image: "/images/project-4.jpg",
    alt: "An open studio with long oak desks and soft daylight",
    href: "/projects/studio-k",
  },
  {
    id: "west-lake-residence",
    title: "West Lake Residence",
    type: "Residential",
    location: "Hanoi",
    year: "2024",
    image: "/images/project-5.jpg",
    alt: "A bedroom with a built-in wardrobe and a lake view",
    href: "/projects/west-lake-residence",
  },
  {
    id: "maison-oak",
    title: "Maison Oak",
    type: "Joinery",
    location: "Hue",
    year: "2023",
    image: "/images/project-6.jpg",
    alt: "A kitchen with bespoke oak cabinetry and brass details",
    href: "/projects/maison-oak",
  },
];