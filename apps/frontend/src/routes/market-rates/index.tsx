import { MarketRatesPage, UnauthenticatedSpotlight } from '@energy-broker/components';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/market-rates/')({
  component: RouteComponent,
});

function RouteComponent() {
  const { auth } = Route.useRouteContext();

  if (!auth.isAuthenticated) {
    return (
      <UnauthenticatedSpotlight
        ctaText="Sign in to compare rates"
        description="See how your energy rate stacks up against area, state, and national averages."
        icon="⚡"
        iconVariant="connections"
        onLogin={() => auth.login()}
        pills={[
          { label: 'Area rates', variant: 'primary' },
          { label: 'State average', variant: 'info' },
          { label: 'National average', variant: 'secondary' },
        ]}
        title="Know if you're getting a good rate."
      />
    );
  }

  return <MarketRatesPage />;
}
