import React, { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ContentSection } from "@/components/sections/ContentSection";
import { OfferSection } from "@/components/sections/OfferSection";
import { SelectedProjectsSection } from "@/components/sections/SelectedProjectsSection";
import { PortfolioExperience } from "@/components/stage/PortfolioExperience";
import { getPortfolioContent } from "@/sanity/lib/fetchPortfolio";

async function PortfolioContent() {
  const cms = await getPortfolioContent();

  return (
    <PortfolioExperience
      brandName={cms.brandName}
      roleContent={cms.roleSection}
      aboutSlot={<AboutSection content={cms.about} />}
      selectedProjectsSlot={
        <SelectedProjectsSection content={cms.selectedProjects} />
      }
      contentSlot={<ContentSection data={cms.archiveProjects} />}
      lowerCurtainSlot={<OfferSection />}
      contactSlot={<ContactSection content={cms.contact} />}
      footerSlot={<SiteFooter />}
    />
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div
          className="fixed inset-0 bg-plaster"
          aria-busy="true"
          aria-label="Loading portfolio"
        />
      }
    >
      <PortfolioContent />
    </Suspense>
  );
}
