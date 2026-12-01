import Loader from "@/components/cinema/Loader";
import Navbar from "@/components/cinema/Navbar";
import Intro from "@/components/cinema/Intro";
import { About, Services, Stats } from "@/components/cinema/Story";
import Reel from "@/components/cinema/Reel";
import Experience from "@/components/cinema/Experience";
import { Contact, Process } from "@/components/cinema/Closing";
import { useSmoothScroll } from "@/components/cinema/shared";

const Index = () => {
  useSmoothScroll();
  return (
    <>
      <Loader />
      <Navbar />
      <main>
        <Intro />
        <Stats />
        <About />
        <Services />
        <Reel />
        <Experience />
        <Process />
        <Contact />
      </main>
    </>
  );
};

export default Index;
