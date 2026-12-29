import CategoryView, { generateCategoryMetadata } from '@/components/views/CategoryView';
import { getCategories } from '@/lib/db';

export const revalidate = 3600; // ISR: must not read searchParams, see app/(site)/filtre

export function generateStaticParams() {
  return getCategories()
    .filter((cat) => cat.slug !== 'matematik-blog') // redirects to /post
    .map((cat) => ({ slug: cat.slug }));
}

interface Props {
  params: { slug: string };
}

export function generateMetadata({ params }: Props) {
  return generateCategoryMetadata({ params, searchParams: {} });
}

export default function CategoryPage({ params }: Props) {
  return <CategoryView params={params} searchParams={{}} />;
}
