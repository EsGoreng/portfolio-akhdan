import { SiteFooter } from "@/components/layout/SiteFooter";
import { ContentSection } from "@/components/sections/ContentSection";
import { OfferSection } from "@/components/sections/OfferSection";
import { SelectedProjectsSection } from "@/components/sections/SelectedProjectsSection";
import { PortfolioExperience } from "@/components/stage/PortfolioExperience";

export default function Home() {
  return (
    <PortfolioExperience
      selectedProjectsSlot={<SelectedProjectsSection />}
      lowerCurtainSlot={
        <>
          <ContentSection />
          <OfferSection />
        </>
      }
      footerSlot={<SiteFooter />}
    />
  );
}
