import { useRouter } from '@/hooks/useRouter';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CurtainFooter } from '@/components/CurtainFooter';
import { Preloader } from '@/components/Preloader';
import { ScrollProgress } from '@/components/motion';
import { CustomCursor } from '@/components/ui/custom-cursor';
import { SmokeCursorEffect } from '@/components/ui/smoke-cursor-effect';
import { NotFound } from '@/components/ui/not-found-2';
import { HomePage } from '@/pages/HomePage';
import { ContactPage } from '@/pages/ContactPage';

function App() {
  const { route, page, navigate, openContactPage } = useRouter();
  useSmoothScroll();

  return (
    <div className="relative min-h-screen">
      <Preloader />
      <ScrollProgress />
      <CustomCursor />
      <SmokeCursorEffect />
      <Navbar route={route} navigate={navigate} />

      <main id="main-content">
        {page === 'contact' ? (
          <div className="animate-fade-in">
            <ContactPage onBackHome={() => navigate('home')} />
          </div>
        ) : page === 'not-found' ? (
          <div className="animate-fade-in">
            <NotFound
              onGoHome={() => navigate('home')}
              onExplore={() => navigate('projects')}
            />
          </div>
        ) : (
          <HomePage
            navigate={navigate}
            onOpenContactPage={openContactPage}
          />
        )}
      </main>

      {page === 'contact' || page === 'not-found' ? (
        <Footer navigate={navigate} onOpenContactPage={openContactPage} />
      ) : (
        <CurtainFooter
          navigate={navigate}
          onOpenContactPage={openContactPage}
        />
      )}
    </div>
  );
}

export default App;

