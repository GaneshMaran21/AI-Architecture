import { ContactSection } from "@/components/home/ContactSection";
import { Hero } from "@/components/home/Hero";
import { HomeSections } from "@/components/home/HomeSections";
import { architectureList } from "@/lib/architectures";
import { requireSession } from "@/lib/access/store";

export default async function HomePage() {
  await requireSession();
  return (
    <>
      <Hero />
      <HomeSections architectures={architectureList} />
      <ContactSection />
    </>
  );
}
