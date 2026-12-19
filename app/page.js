import OverviewClient from '@/components/OverviewClient';
import { buildOverviewProps } from '@/lib/overview';

export default function HomePage() {
  const props = buildOverviewProps();
  return <OverviewClient {...props} />;
}
