import CategoryView, { generateCategoryMetadata } from '@/components/views/CategoryView';

// Reached through the rewrites in next.config.mjs when the URL has filter/search/page parameters.
// Reading searchParams makes a page dynamic, so this lives apart from the cached (ISR) version.
interface Props {
  params: { slug: string };
  searchParams: { page?: string; ders?: string; tur?: string };
}

export function generateMetadata(props: Props) {
  return generateCategoryMetadata(props);
}

export default function FilteredCategoryPage(props: Props) {
  return <CategoryView {...props} />;
}
