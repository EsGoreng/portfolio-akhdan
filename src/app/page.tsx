import { SiteFooter } from "@/components/layout/SiteFooter";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ContentSection } from "@/components/sections/ContentSection";
import { OfferSection } from "@/components/sections/OfferSection";
import { SelectedProjectsSection } from "@/components/sections/SelectedProjectsSection";
import { PortfolioExperience } from "@/components/stage/PortfolioExperience";

export default function Home() {
  return (
    <PortfolioExperience
      aboutSlot={<AboutSection />}
      selectedProjectsSlot={<SelectedProjectsSection />}
      contentSlot={<ContentSection />}
      lowerCurtainSlot={<OfferSection />}
      contactSlot={<ContactSection />}
      footerSlot={<SiteFooter />}
    />
  );
}
