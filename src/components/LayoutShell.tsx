import React, { useState } from 'react';
import { useTrafficSimulation } from '../context/TrafficSimulationContext';
import { RoutePath } from '../types/traffic';

interface NavItem {
  path: RoutePath;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { path: 'live-monitoring', label: 'LIVE MONITORING', icon: 'traffic' },
  { path: 'ai-agent', label: 'AI AGENT', icon: 'psychology' },
  { path: 'traffic-control', label: 'TRAFFIC CONTROL', icon: 'tune' },
  { path: 'analytics-impact', label: 'ANALYTICS & IMPACT', icon: 'insights' },
];

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const {
    activeRoute,
    setActiveRoute,
    utcTimestamp,
    controlMode,
    activePhase,
    alerts,
    acknowledgeAlert,
    acknowledgeAllAlerts,
  } = useTrafficSimulation();

  const [alertsOpen, setAlertsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = alerts.filter((a) => !a.acknowledged).length;

  const statusText =
    activePhase === 'ALL_RED'
      ? 'SYSTEM STATUS: ALL-RED OVERRIDE'
      : controlMode === 'ai'
      ? 'SYSTEM STATUS: AI ONLINE'
      : controlMode === 'fixed'
      ? 'SYSTEM STATUS: FIXED TIMER'
      : 'SYSTEM STATUS: MANUAL OVERRIDE';

  const statusColorClass =
    activePhase === 'ALL_RED'
      ? 'text-error'
      : controlMode === 'ai'
      ? 'text-primary-container'
      : 'text-secondary';

  const dotColorClass = activePhase === 'ALL_RED' ? 'bg-error' : 'bg-primary-container';

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar (Fixed on lg+, slide-over on smaller viewports) */}
      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-surface-container-low z-50 flex flex-col justify-between p-space-md transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-space-md">
          {/* Brand Block */}
          <div className="p-space-sm bg-surface-container-lowest flex flex-col gap-space-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <div className="w-3 h-3 bg-primary-container shadow-[0_0_10px_rgba(0,255,65,0.8)]" />
                <span className="font-headline-md text-headline-md tracking-wider text-primary">
                  SIGNALMIND
                </span>
              </div>
              <button
                type="button"
                aria-label="Close navigation"
                className="lg:hidden text-on-surface-variant hover:text-primary p-1"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest pl-5">
              INTELLIGENT TRAFFIC. SMARTER CITIES.
            </p>
          </div>

          {/* Primary Navigation */}
          <nav className="flex flex-col gap-space-xs pt-space-sm" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    setActiveRoute(item.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left flex items-center gap-space-sm px-space-md py-space-sm transition-all tracking-wider font-label-caps text-label-caps cursor-pointer ${
                    isActive
                      ? 'bg-primary-container text-on-primary-container font-semibold shadow-[0_0_12px_rgba(0,255,65,0.2)]'
                      : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Node Telemetry Box */}
        <div className="p-space-sm bg-surface-container-lowest flex flex-col gap-space-xs">
          <div className="flex items-center justify-between text-on-surface-variant font-telemetry-sm text-telemetry-sm">
            <span className="text-primary-container">// SYS_NODE</span>
            <span className="w-1.5 h-1.5 bg-primary-container animate-pulse" />
          </div>
          <div className="font-telemetry-sm text-telemetry-sm text-on-surface flex flex-col gap-0.5 tabular-nums">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">NODE:</span>
              <span>4182_NW_CORE</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">LATENCY:</span>
              <span className="text-secondary">12ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">ENGINE:</span>
              <span>PYTORCH v2.4</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="lg:pl-72 flex flex-col min-h-screen bg-surface-container-lowest">
        {/* Top Fixed Header */}
        <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface-container-low/90 backdrop-blur-md z-30 px-4 lg:px-space-lg flex items-center justify-between shadow-[0_1px_8px_rgba(0,0,0,0.4)]">
          <div className="flex items-center gap-space-md min-w-0">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 bg-surface-container-lowest text-on-surface hover:text-primary-container"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <div className="hidden sm:flex items-center gap-space-xs font-label-caps text-label-caps text-on-surface-variant whitespace-nowrap">
              <span className="text-on-surface">CLUSTER // 01</span>
              <span>/</span>
              <span className="text-primary-container">CONTROL_PLANE</span>
            </div>
            <div className="flex items-center gap-space-xs bg-surface-container-lowest px-space-sm py-1 whitespace-nowrap">
              <span className={`w-2 h-2 ${dotColorClass} animate-ping rounded-full`} />
              <span className={`font-label-caps text-label-caps ${statusColorClass} tracking-wider`}>
                {statusText}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 lg:gap-space-lg shrink-0">
            <div className="hidden md:flex font-telemetry-md text-telemetry-md text-on-surface bg-surface-container-lowest px-space-md py-1 items-center gap-space-sm tabular-nums">
              <span className="text-on-surface-variant font-label-caps text-label-caps">UTC</span>
              <span>{utcTimestamp}</span>
            </div>

            {/* Alerts Button + Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-label="Alerts"
                onClick={() => setAlertsOpen((o) => !o)}
                className="relative p-space-xs hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-on-surface-variant hover:text-on-surface text-[20px]">
                  notifications
                </span>
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-error-container" />
                )}
              </button>

              {alertsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-container-low border border-surface-container-highest shadow-2xl z-50 p-space-sm flex flex-col gap-space-sm">
                  <div className="flex items-center justify-between border-b border-surface-container-high pb-2">
                    <span className="font-label-caps text-label-caps text-primary-container">
                      // DISPATCH ALERTS ({unreadCount} ACTIVE)
                    </span>
                    <button
                      type="button"
                      onClick={acknowledgeAllAlerts}
                      className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      ACK ALL
                    </button>
                  </div>
                  <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto">
                    {alerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`p-2 bg-surface-container-lowest flex flex-col gap-1 ${
                          alert.acknowledged ? 'opacity-50' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-label-caps text-label-caps ${
                              alert.severity === 'critical'
                                ? 'text-error'
                                : alert.severity === 'warning'
                                ? 'text-secondary'
                                : 'text-primary-container'
                            }`}
                          >
                            {alert.title}
                          </span>
                          <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                            {alert.timestamp}
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          {alert.detail}
                        </p>
                        {!alert.acknowledged && (
                          <div className="flex justify-end pt-1">
                            <button
                              type="button"
                              onClick={() => acknowledgeAlert(alert.id)}
                              className="font-label-caps text-label-caps text-primary-container hover:underline cursor-pointer"
                            >
                              ACKNOWLEDGE
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Operator Badge */}
            <div className="flex items-center gap-space-sm pl-space-sm bg-surface-container-lowest py-1 pr-space-md">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="font-label-caps text-label-caps text-primary-container">
                  OPERATOR
                </span>
                <span className="font-telemetry-sm text-telemetry-sm text-on-surface">
                  DQN_EXEC_01
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="w-full pt-20 px-4 lg:px-gutter-desktop pb-space-xl bg-surface-container-lowest min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
}
