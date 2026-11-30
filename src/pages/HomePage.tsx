import { useEffect } from 'react';
import type { Route } from '@/hooks/useRouter';
import { Hero } from '@/components/home/Hero';
import { ServicesGrid } from '@/components/home/ServicesGrid';
import { FeaturedProjects } from '@/components/home/FeaturedProjects';
import { AboutSection } from '@/components/home/AboutSection';
import { ReviewsSection } from '@/components/home/ReviewsSection';
import { HomeContactSection } from '@/components/home/HomeContactSection';
import { scheduleHomepageImageWarmup } from '@/lib/imagePreload';

export function HomePage({
  navigate,
  onOpenContactPage,
}: {
  navigate: (r: Route) => void;
  onOpenContactPage: () => void;
}) {
  useEffect(() => {
    return scheduleHomepageImageWarmup();
  }, []);

  return (
    <>
      <Hero navigate={navigate} expertSection={<ServicesGrid />} />
      <FeaturedProjects />
      <AboutSection />
      <ReviewsSection />
      <HomeContactSection onOpenContactPage={onOpenContactPage} />
    </>
  );
}



