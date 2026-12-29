import HomeView from '@/components/views/HomeView';

// Reached through the rewrites in next.config.mjs when the URL has filter/search/page parameters.
// Reading searchParams makes a page dynamic, so this lives apart from the cached (ISR) version.
export default function FilteredHomePage({
  searchParams,
}: {
  searchParams: { page?: string; q?: string; cat?: string };
}) {
  return <HomeView searchParams={searchParams} />;
}
