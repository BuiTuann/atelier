import AboutPage from "@/components/AboutPage/AboutPage";
import Partners from "@/components/Partners/Partners";

export const metadata = {
  title: "About — Atelier",
  description: "Atelier is an independent interior design studio in Hanoi.",
};

export default function Page() {
  return (
    <>
      <AboutPage />
      <Partners />
    </>
  );
}