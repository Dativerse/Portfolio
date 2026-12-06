import Navbar from "@/components/sections/Navbar";
import Hero from "@/components/sections/Hero";
import Watch from "@/components/sections/Watch";
import Checkpoint from "@/components/sections/Checkpoint";
import Savings from "@/components/sections/Savings";
import WhoIHelp from "@/components/sections/WhoIHelp";
import HowItWorks from "@/components/sections/HowItWorks";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import StructuredData from "@/components/StructuredData";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Watch />
        <Checkpoint />
        <Savings />
        <WhoIHelp />
        <HowItWorks />
        <Contact />
      </main>
      <Footer />
      <StructuredData />
    </>
  );
}
