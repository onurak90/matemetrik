import PostIndexView, { generatePostIndexMetadata } from '@/components/views/PostIndexView';

export const revalidate = 3600; // ISR: must not read searchParams, see app/(site)/filtre

export function generateMetadata() {
  return generatePostIndexMetadata({ searchParams: {} });
}

export default function PostIndexPage() {
  return <PostIndexView searchParams={{}} />;
}
