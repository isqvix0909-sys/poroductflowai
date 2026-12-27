import { motion, MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { FloatingTelegramButton } from './components/FloatingTelegramButton';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { NeuralBackground } from './components/neural/NeuralBackground';
import { NeuralIntro } from './components/NeuralIntro';
import { EASE_OUT_EXPO, type ServiceId } from './data/content';
import { useLenis } from './hooks/useLenis';
import { LanguageProvider } from './i18n/LanguageContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ProjectCaseStudyPage } from './pages/ProjectCaseStudyPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { SolutionsPage } from './pages/SolutionsPage';
import { WorkflowPage } from './pages/WorkflowPage';
import { RouterProvider, useRouter } from './router/RouterContext';
import { markIntroEntered, shouldShowIntro } from './utils/neuralIntro';

function AppShell() {
  const { pathname, route, navigate } = useRouter();
  const [introActive, setIntroActive] = useState(() =>
    pathname === '/' && shouldShowIntro(window.location.search, window.sessionStorage),
  );
  const [siteMounted, setSiteMounted] = useState(() => !introActive);
  const [selectedService, setSelectedService] = useState<ServiceId>('telegram');
  const [contactPrefill, setContactPrefill] = useState<{ note: string; nonce: number }>({
    note: '',
    nonce: 0,
  });

  const { scrollRef, scrollToSection, scrollToTop } = useLenis();

  useEffect(() => {
    scrollToTop();
  }, [pathname, scrollToTop]);

  const handleStartReveal = useCallback(() => {
    setSiteMounted(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    markIntroEntered(window.sessionStorage);
    setSiteMounted(true);
    setIntroActive(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    scrollToTop();
    setIntroActive(true);
    setSiteMounted(false);
  }, [scrollToTop]);

  const handleApplyBriefToContact = useCallback(
    (serviceId: ServiceId, prefillNote: string) => {
      setSelectedService(serviceId);
      setContactPrefill((prev) => ({ note: prefillNote, nonce: prev.nonce + 1 }));
      if (pathname === '/') {
        scrollToSection('contact');
      } else {
        navigate('/contact');
      }
    },
    [pathname, scrollToSection, navigate],
  );

  const handleBookCallSlot = useCallback(() => {
    if (pathname === '/') {
      scrollToSection('contact');
    } else {
      navigate('/contact');
    }
  }, [pathname, scrollToSection, navigate]);

  const renderPage = () => {
    switch (route.kind) {
      case 'home':
        return (
          <HomePage
            selectedService={selectedService}
            onSelectService={setSelectedService}
            contactPrefillNote={contactPrefill.note}
            contactPrefillNonce={contactPrefill.nonce}
            onApplyBriefToContact={handleApplyBriefToContact}
            onScrollToSection={scrollToSection}
          />
        );
      case 'services':
        return <ServicesPage onSelectServiceForProject={setSelectedService} />;
      case 'service-detail':
        return (
          <ServiceDetailPage
            service={route.service}
            onSelectServiceForProject={setSelectedService}
          />
        );
      case 'solutions':
        return <SolutionsPage onSelectServiceForProject={setSelectedService} />;
      case 'workflow':
        return <WorkflowPage onSelectServiceForProject={setSelectedService} />;
      case 'projects':
        return <ProjectsPage />;
      case 'project-detail':
        return (
          <ProjectCaseStudyPage
            project={route.project}
            onSelectServiceForProject={setSelectedService}
          />
        );
      case 'about':
        return <AboutPage />;
      case 'contact':
        return (
          <ContactPage
            selectedService={selectedService}
            onSelectService={setSelectedService}
            prefillNote={contactPrefill.note}
            prefillNonce={contactPrefill.nonce}
          />
        );
      case 'privacy':
        return <PrivacyPage />;
      case 'not-found':
        return <NotFoundPage path={route.path} />;
    }
  };

  return (
    <div className="relative min-h-screen bg-black text-white">
      {introActive ? (
        <NeuralIntro onStartReveal={handleStartReveal} onComplete={handleIntroComplete} />
      ) : null}

      {siteMounted ? (
        <>
          <NeuralBackground scrollRef={scrollRef} />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              >
                {renderPage()}
              </motion.div>
            </main>
            <Footer onReplayIntro={handleReplayIntro} />
          </div>
          {!introActive ? <FloatingTelegramButton onBookCallSlot={handleBookCallSlot} /> : null}
        </>
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <RouterProvider>
          <AppShell />
        </RouterProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
