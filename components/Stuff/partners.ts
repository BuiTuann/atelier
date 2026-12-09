export type Client = {
  name: string;
  work: string; // what the studio did for them
  year: string;
};

// Mockup only: well-known companies used as stand-ins.
export const clients: Client[] = [
  { name: "Six Senses", work: "Villa interiors", year: "2025" },
  { name: "Marriott", work: "Lobby & lounge redesign", year: "2025" },
  { name: "Vinhomes", work: "Show apartment suites", year: "2024" },
  { name: "Techcombank", work: "Flagship branch & workplace", year: "2024" },
  { name: "Grab", work: "Regional office fit-out", year: "2023" },
  { name: "Samsung Vietnam", work: "Experience store interiors", year: "2023" },
];