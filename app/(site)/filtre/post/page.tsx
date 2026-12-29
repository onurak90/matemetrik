import PostIndexView, { generatePostIndexMetadata } from '@/components/views/PostIndexView';

// Reached through the rewrites in next.config.mjs when the URL has filter/search/page parameters.
// Reading searchParams makes a page dynamic, so this lives apart from the cached (ISR) version.
interface Props {
  searchParams: { page?: string; cat?: string; q?: string };
}

export function generateMetadata({ searchParams }: Props) {
  return generatePostIndexMetadata({ searchParams });
}

export default function FilteredPostIndexPage({ searchParams }: Props) {
  return <PostIndexView searchParams={searchParams} />;
}
