import { About } from '../components/About';
import { BentoGrid } from '../components/BentoGrid';
import { BusinessSolutionsSection } from '../components/BusinessSolutionsSection';
import { Contact } from '../components/Contact';
import { FaqSection } from '../components/FaqSection';
import { FeaturedProjectsSection } from '../components/FeaturedProjectsSection';
import { Hero } from '../components/Hero';
import { ImpactProofSection } from '../components/ImpactProofSection';
import { IntegrationsMatrixSection } from '../components/IntegrationsMatrixSection';
import { LiveDemoSandboxSection } from '../components/LiveDemoSandboxSection';
import { Process } from '../components/Process';
import { RoiCalculatorSection } from '../components/RoiCalculatorSection';
import { Solutions } from '../components/Solutions';
import { WhyProductFlowSection } from '../components/WhyProductFlowSection';
import type { ServiceId } from '../data/content';
import { useRouter } from '../router/RouterContext';

interface HomePageProps {
  selectedService: ServiceId;
  onSelectService: (serviceId: ServiceId) => void;
  contactPrefillNote: string;
  contactPrefillNonce: number;
  onApplyBriefToContact: (serviceId: ServiceId, prefillNote: string) => void;
  onScrollToSection: (id: string) => void;
}

export function HomePage({
  selectedService,
  onSelectService,
  contactPrefillNote,
  contactPrefillNonce,
  onApplyBriefToContact,
  onScrollToSection,
}: HomePageProps) {
  const { navigate } = useRouter();

  const handleSelectServiceForContact = (serviceId: ServiceId) => {
    onSelectService(serviceId);
    onScrollToSection('contact');
  };

  return (
    <>
      {/* 01. Hero */}
      <Hero
        onExploreSolutions={() => onScrollToSection('business-solutions')}
        onStartProject={() => onScrollToSection('contact')}
      />

      {/* 02. About ProductFlow */}
      <About />

      {/* 03. Services (Complete 6-Service Interactive Bento Grid) */}
      <BentoGrid
        onSelectServiceForContact={handleSelectServiceForContact}
        onExploreAllServices={() => navigate('/services')}
      />

      {/* 04. Business Solutions */}
      <BusinessSolutionsSection onSelectServiceForContact={handleSelectServiceForContact} />

      {/* 05. Live Interactive AI Pipeline Sandbox */}
      <LiveDemoSandboxSection onApplyWorkflowToContact={onApplyBriefToContact} />

      {/* 06. Interactive Workflow (Signature 5-Node Feature) */}
      <Solutions onSelectOutcomeService={handleSelectServiceForContact} />

      {/* 07. Interactive Integrations & Tech Stack Matrix */}
      <IntegrationsMatrixSection onSelectIntegrationForContact={onApplyBriefToContact} />

      {/* 08. How We Work */}
      <Process onStartBuilding={() => onScrollToSection('contact')} />

      {/* 09. Featured Projects (Clearly Labeled Demo Projects) */}
      <FeaturedProjectsSection />

      {/* 10. Measurable Results & Client Outcomes */}
      <ImpactProofSection />

      {/* 11. Interactive Project Scope & ROI Calculator */}
      <RoiCalculatorSection onApplyEstimate={onApplyBriefToContact} />

      {/* 12. Why ProductFlow */}
      <WhyProductFlowSection />

      {/* 13. FAQ */}
      <FaqSection />

      {/* 14. Contact + 15-Minute Discovery Call Slot Picker */}
      <Contact
        selectedService={selectedService}
        onServiceChange={onSelectService}
        prefillNote={contactPrefillNote}
        prefillNonce={contactPrefillNonce}
      />
    </>
  );
}
