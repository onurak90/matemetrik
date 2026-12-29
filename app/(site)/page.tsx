import HomeView from '@/components/views/HomeView';

export const revalidate = 3600; // ISR: must not read searchParams, see app/(site)/filtre

export default function HomePage() {
  return <HomeView searchParams={{}} />;
}
