export type Project = {
  id: string;
  title: string;
  type: string;
  location: string;
  year: string;
  image: string;
  alt: string;
  href: string;
};

// Every project links to the same example page for now.
const EXAMPLE = "/projects/example";

export const projects: Project[] = [
  {
    id: "hanoi-loft",
    title: "The Hanoi Loft",
    type: "Residential",
    location: "Hanoi",
    year: "2026",
    image: "/Projects/project4.jpg",
    alt: "A loft living room with oak floors and tall windows",
    href: EXAMPLE,
  },
  {
    id: "villa-nine",
    title: "Villa Nine",
    type: "Residential",
    location: "Da Nang",
    year: "2025",
    image: "/Projects/project3.jpg",
    alt: "A villa terrace with linen furniture and stone flooring",
    href: EXAMPLE,
  },
  {
    id: "the-tea-house",
    title: "The Tea House",
    type: "Hospitality",
    location: "Hanoi",
    year: "2025",
    image: "/Projects/project2.jpg",
    alt: "A quiet tea room with low timber seating",
    href: EXAMPLE,
  },
  {
    id: "studio-k",
    title: "Studio K",
    type: "Workplace",
    location: "Ho Chi Minh City",
    year: "2024",
    image: "/Projects/project1.jpg",
    alt: "An open studio with long oak desks and soft daylight",
    href: EXAMPLE,
  },
  {
    id: "west-lake-residence",
    title: "West Lake Residence",
    type: "Residential",
    location: "Hanoi",
    year: "2024",
    image: "/Projects/project5.jpg",
    alt: "A bedroom with a built-in wardrobe and a lake view",
    href: EXAMPLE,
  },
];