/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LayoutShell } from './components/LayoutShell';
import { TrafficSimulationProvider, useTrafficSimulation } from './context/TrafficSimulationContext';
import { AiAgentPage } from './pages/AiAgentPage';
import { AnalyticsImpactPage } from './pages/AnalyticsImpactPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { TrafficControlPage } from './pages/TrafficControlPage';

function ActiveScreen() {
  const { activeRoute } = useTrafficSimulation();

  switch (activeRoute) {
    case 'live-monitoring':
      return <LiveMonitoringPage />;
    case 'ai-agent':
      return <AiAgentPage />;
    case 'traffic-control':
      return <TrafficControlPage />;
    case 'analytics-impact':
      return <AnalyticsImpactPage />;
    default:
      return <LiveMonitoringPage />;
  }
}

export default function App() {
  return (
    <TrafficSimulationProvider>
      <LayoutShell>
        <ActiveScreen />
      </LayoutShell>
    </TrafficSimulationProvider>
  );
}
