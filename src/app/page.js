import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DynamicSections from "@/engine/renderer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="top" className="mx-auto my-0 max-w-[1400px] bg-page md:my-6 md:mt-0">
        <DynamicSections />
        <Footer />
      </main>
    </>
  );
}