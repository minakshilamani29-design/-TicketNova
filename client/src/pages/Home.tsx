import { useCatalog } from '../context/CatalogContext';
import { Hero } from '../components/sections/Hero';
import {
  CategoryShowcase,
  CustomerReviews,
  FaqSection,
  FeaturedServices,
  PopularDestinations,
  PromotionalOffers,
  TrendingMovies,
  UpcomingEvents,
} from '../components/sections/HomeSections';
import { CardGridSkeleton, Skeleton } from '../components/ui/Skeleton';

export function Home() {
  const { catalog, loading } = useCatalog();

  return (
    <div>
      <Hero />
      <CategoryShowcase />
      {loading || !catalog ? (
        <div className="mx-auto max-w-7xl space-y-20 px-4 pt-20 sm:px-6 lg:px-8">
          <div><Skeleton className="mb-4 h-8 w-64" /><CardGridSkeleton count={4} /></div>
          <div><Skeleton className="mb-4 h-8 w-64" /><CardGridSkeleton count={3} /></div>
        </div>
      ) : (
        <>
          <TrendingMovies catalog={catalog} />
          <PopularDestinations catalog={catalog} />
          <UpcomingEvents catalog={catalog} />
          <PromotionalOffers catalog={catalog} />
          <FeaturedServices />
          <CustomerReviews catalog={catalog} />
          <FaqSection catalog={catalog} />
        </>
      )}
    </div>
  );
}
