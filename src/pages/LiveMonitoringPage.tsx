import React, { useEffect, useRef } from 'react';
import { useTrafficSimulation } from '../context/TrafficSimulationContext';
import { CorridorTelemetry } from '../types/traffic';

function CorridorCard({ corridor }: { corridor: CorridorTelemetry }) {
  const isCritical = corridor.density >= 80;

  if (isCritical) {
    return (
      <div className="bg-surface-container-low p-space-md flex flex-col justify-between shadow-[0_0_16px_rgba(255,48,48,0.2)] bg-gradient-to-b from-error-container/20 to-transparent">
        <div className="flex items-center justify-between pb-space-xs">
          <div className="flex items-center gap-space-xs">
            <span className="w-2 h-2 bg-error animate-ping" />
            <span className="font-headline-sm text-headline-sm text-tertiary-fixed tracking-wide">
              {corridor.label}
            </span>
          </div>
          <span className="font-label-caps text-label-caps text-error bg-surface-container-lowest px-1.5 py-0.5 tracking-wider font-bold">
            CRITICAL CONGESTION
          </span>
        </div>
        <div className="grid grid-cols-3 gap-space-xs my-space-sm bg-surface-container-lowest p-space-xs text-center font-telemetry-sm text-telemetry-sm tabular-nums">
          <div>
            <div className="text-on-surface-variant text-[10px]">VEHICLES</div>
            <div className="font-bold text-error">{corridor.vehicles}</div>
          </div>
          <div>
            <div className="text-on-surface-variant text-[10px]">QUEUE</div>
            <div className="font-bold text-error">{corridor.queue}</div>
          </div>
          <div>
            <div className="text-on-surface-variant text-[10px]">WAIT TIME</div>
            <div className="font-bold text-error">{corridor.waitTime}s</div>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex justify-between font-telemetry-sm text-telemetry-sm tabular-nums">
            <span className="text-error font-semibold">Density Load</span>
            <span className="text-error font-bold">{corridor.density}%</span>
          </div>
          <div className="w-full bg-surface-container-lowest h-2">
            <div
              className="bg-error h-full shadow-[0_0_8px_#ff3030] transition-all duration-500"
              style={{ width: `${corridor.density}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-container-low p-space-md flex flex-col justify-between hover:bg-surface-container transition-all">
      <div className="flex items-center justify-between pb-space-xs">
        <div className="flex items-center gap-space-xs">
          <span className="w-1.5 h-1.5 bg-primary-container" />
          <span className="font-headline-sm text-headline-sm text-primary tracking-wide">
            {corridor.label}
          </span>
        </div>
        <span className="font-label-caps text-label-caps text-on-surface-variant px-1.5 py-0.5 bg-surface-container-lowest tabular-nums">
          INFLOW: {corridor.inflow} v/m
        </span>
      </div>
      <div className="grid grid-cols-3 gap-space-xs my-space-sm bg-surface-container-lowest p-space-xs text-center font-telemetry-sm text-telemetry-sm tabular-nums">
        <div>
          <div className="text-on-surface-variant text-[10px]">VEHICLES</div>
          <div className="font-bold text-primary">{corridor.vehicles}</div>
        </div>
        <div>
          <div className="text-on-surface-variant text-[10px]">QUEUE</div>
          <div className="font-bold text-on-surface">{corridor.queue}</div>
        </div>
        <div>
          <div className="text-on-surface-variant text-[10px]">WAIT TIME</div>
          <div className="font-bold text-on-surface">{corridor.waitTime}s</div>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex justify-between font-telemetry-sm text-telemetry-sm tabular-nums">
          <span className="text-on-surface-variant">Density Load</span>
          <span className="text-secondary font-bold">{corridor.density}%</span>
        </div>
        <div className="w-full bg-surface-container-lowest h-2">
          <div
            className="bg-secondary h-full transition-all duration-500"
            style={{ width: `${corridor.density}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function LiveMonitoringPage() {
  const {
    corridors,
    totalVehicles,
    avgWaitTime,
    avgDensity,
    activePhase,
    remainingSeconds,
    controlMode,
    aiDecision,
    confirmAiAction,
    actionConfirmedTick,
    setActiveRoute,
    activityLogs,
  } = useTrafficSimulation();

  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [activityLogs]);

  const ewGreen = activePhase === 'EW_GREEN';
  const nsGreen = activePhase === 'NS_GREEN';
  const allRed = activePhase === 'ALL_RED';
  const formattedSec = remainingSeconds < 10 ? `0${remainingSeconds}` : `${remainingSeconds}`;
  const eastCritical = corridors.east.density >= 75;
  const isConfirmedRecently =
    actionConfirmedTick !== null && Date.now() - actionConfirmedTick < 3000;

  const phaseBannerLabel = allRed
    ? 'ALL_RED [EMERGENCY HALT]'
    : ewGreen
    ? 'EW_CORRIDOR [ACTIVE GREEN]'
    : 'NS_CORRIDOR [ACTIVE GREEN]';

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* TOP METRICS STRIP */}
      <section className="flex flex-col gap-space-sm">
        <div className="flex flex-wrap items-center justify-between gap-space-sm bg-surface-container-low px-space-md py-space-xs shadow-sm">
          <div className="flex items-center gap-space-sm">
            <span className="w-2 h-2 bg-primary-container shadow-[0_0_8px_#00ff41]" />
            <span className="font-label-caps text-label-caps text-on-surface-variant tracking-widest">
              // TELEMETRY FEED: CORRIDOR_PRIMARY_ALPHA
            </span>
          </div>
          <div className="flex items-center gap-space-xs bg-surface-container-lowest px-space-sm py-0.5">
            <span className="font-telemetry-sm text-telemetry-sm text-primary-container font-semibold">
              [SIMULATED DEMONSTRATION DATA // NODE_4182_NW]
            </span>
          </div>
        </div>

        {/* 4 KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
          {/* Card 1 */}
          <div className="bg-surface-container-low p-space-md flex flex-col justify-between relative group hover:bg-surface-container transition-all">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                TOTAL VEHICLES
              </span>
              <span className="material-symbols-outlined text-[16px] text-primary-container">
                directions_car
              </span>
            </div>
            <div className="flex items-baseline gap-space-sm my-space-xs tabular-nums">
              <span className="font-telemetry-lg text-telemetry-lg font-bold text-primary">
                {totalVehicles}
              </span>
              <span className="font-telemetry-sm text-telemetry-sm text-secondary font-semibold bg-surface-container-lowest px-1.5 py-0.5">
                +4.2%
              </span>
            </div>
            <div className="flex items-center justify-between font-telemetry-sm text-telemetry-sm text-on-surface-variant">
              <span>CAPACITY: 400</span>
              <span className="text-primary-container">FLOW: NOMINAL</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-surface-container-low p-space-md flex flex-col justify-between relative group hover:bg-surface-container transition-all">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                AVERAGE WAITING TIME
              </span>
              <span className="material-symbols-outlined text-[16px] text-primary-container">
                timer
              </span>
            </div>
            <div className="flex items-baseline gap-space-sm my-space-xs tabular-nums">
              <span className="font-telemetry-lg text-telemetry-lg font-bold text-primary">
                {avgWaitTime}{' '}
                <span className="text-body-sm font-normal text-on-surface-variant">sec</span>
              </span>
              <span className="font-telemetry-sm text-telemetry-sm text-secondary font-semibold bg-surface-container-lowest px-1.5 py-0.5">
                -6s
              </span>
            </div>
            <div className="flex items-center justify-between font-telemetry-sm text-telemetry-sm text-on-surface-variant">
              <span>TARGET: &lt;50s</span>
              <span className="text-secondary">EFFICIENCY: +12%</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-surface-container-low p-space-md flex flex-col justify-between relative group hover:bg-surface-container transition-all">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                TRAFFIC DENSITY
              </span>
              <span className="material-symbols-outlined text-[16px] text-primary-container">
                speed
              </span>
            </div>
            <div className="flex items-baseline gap-space-sm my-space-xs tabular-nums">
              <span className="font-telemetry-lg text-telemetry-lg font-bold text-primary">
                {avgDensity}%
              </span>
              <span className="font-label-caps text-label-caps text-primary-container bg-surface-container-lowest px-1.5 py-0.5 tracking-wider">
                {avgDensity >= 75 ? 'ELEVATED' : 'MODERATE'}
              </span>
            </div>
            <div className="w-full bg-surface-container-lowest h-1.5 overflow-hidden">
              <div
                className="bg-primary-container h-full shadow-[0_0_8px_#00ff41] transition-all duration-500"
                style={{ width: `${avgDensity}%` }}
              />
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-surface-container-low p-space-md flex flex-col justify-between relative group hover:bg-surface-container transition-all">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                ACTIVE INTERSECTIONS
              </span>
              <span className="material-symbols-outlined text-[16px] text-primary-container">
                hub
              </span>
            </div>
            <div className="flex items-baseline gap-space-sm my-space-xs tabular-nums">
              <span className="font-telemetry-lg text-telemetry-lg font-bold text-primary">
                4 <span className="text-body-sm font-normal text-on-surface-variant">/ 4</span>
              </span>
              <span className="font-label-caps text-label-caps text-secondary font-bold bg-surface-container-lowest px-1.5 py-0.5 tracking-wider">
                ALL ONLINE
              </span>
            </div>
            <div className="flex items-center justify-between font-telemetry-sm text-telemetry-sm text-on-surface-variant">
              <span>ACTUATORS: SYNCED</span>
              <span className="text-primary-container">Q-VAL: OPTIMAL</span>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN OPERATIONAL COCKPIT (60% / 40%) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* LEFT COLUMN (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-space-lg">
          {/* INTERSECTION VISUALIZER CONTAINER */}
          <div className="bg-surface-container-low p-space-md flex flex-col gap-space-md shadow-md">
            {/* Visualization Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs bg-surface-container-lowest p-space-sm">
              <div className="flex items-center gap-space-sm">
                <span
                  className={`w-2.5 h-2.5 animate-pulse ${
                    allRed
                      ? 'bg-error shadow-[0_0_8px_#ff3030]'
                      : 'bg-primary-container shadow-[0_0_8px_#00ff41]'
                  }`}
                />
                <div className="flex flex-col">
                  <span className="font-label-caps text-label-caps text-primary-container uppercase tracking-widest">
                    LIVE INTERSECTION RENDER
                  </span>
                  <span className="font-telemetry-sm text-telemetry-sm text-on-surface">
                    JCT_01: METRO_AVENUE &amp; 4TH_RADIAL
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-space-xs bg-surface-container-high px-space-sm py-1 tabular-nums">
                <span className="font-label-caps text-label-caps text-on-surface-variant">
                  PHASE:
                </span>
                <span
                  className={`font-label-caps text-label-caps font-bold tracking-wider ${
                    allRed ? 'text-error' : 'text-primary-container'
                  }`}
                >
                  {phaseBannerLabel}
                </span>
                <span className="text-on-surface-variant">|</span>
                <span className="font-telemetry-sm text-telemetry-sm text-primary font-bold">
                  00:{formattedSec}s
                </span>
              </div>
            </div>

            {/* 2D TOP-DOWN VECTOR CANVAS CONTAINER */}
            <div className="relative w-full aspect-square sm:aspect-[4/3] max-h-[500px] bg-surface-container-lowest overflow-hidden flex items-center justify-center p-2">
              <div
                className="absolute inset-0 opacity-15 pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(circle, #84967e 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />

              <svg
                className="w-full h-full max-w-[560px] max-h-[560px] select-none"
                viewBox="0 0 600 600"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <filter height="160%" id="glow-green" width="160%" x="-30%" y="-30%">
                    <feGaussianBlur result="blur" stdDeviation="3" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                  <filter height="160%" id="glow-red" width="160%" x="-30%" y="-30%">
                    <feGaussianBlur result="blur" stdDeviation="3" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Asphalt Base Planes */}
                <rect fill="#131313" height="600" width="600" />
                {/* Corner Sidewalk Curbs */}
                <rect fill="#1c1b1b" height="220" width="220" x="0" y="0" />
                <rect fill="#1c1b1b" height="220" width="220" x="380" y="0" />
                <rect fill="#1c1b1b" height="220" width="220" x="0" y="380" />
                <rect fill="#1c1b1b" height="220" width="220" x="380" y="380" />
                {/* Curb Accent Lines */}
                <rect fill="#353534" height="220" width="2" x="218" y="0" />
                <rect fill="#353534" height="2" width="220" x="0" y="218" />
                <rect fill="#353534" height="220" width="2" x="380" y="0" />
                <rect fill="#353534" height="2" width="220" x="380" y="218" />
                <rect fill="#353534" height="220" width="2" x="218" y="380" />
                <rect fill="#353534" height="2" width="220" x="0" y="380" />
                <rect fill="#353534" height="220" width="2" x="380" y="380" />
                <rect fill="#353534" height="2" width="220" x="380" y="380" />

                {/* Road Surfaces */}
                <rect fill="#0e0e0e" height="600" width="160" x="220" y="0" />
                <rect fill="#0e0e0e" height="160" width="600" x="0" y="220" />

                {/* Dashed Lane Dividers */}
                <line
                  opacity="0.4"
                  stroke="#84967e"
                  strokeDasharray="10 8"
                  strokeWidth="2"
                  x1="300"
                  x2="300"
                  y1="0"
                  y2="200"
                />
                <line
                  opacity="0.4"
                  stroke="#84967e"
                  strokeDasharray="10 8"
                  strokeWidth="2"
                  x1="300"
                  x2="300"
                  y1="400"
                  y2="600"
                />
                <line
                  opacity="0.4"
                  stroke="#84967e"
                  strokeDasharray="10 8"
                  strokeWidth="2"
                  x1="0"
                  x2="200"
                  y1="300"
                  y2="300"
                />
                <line
                  opacity="0.4"
                  stroke="#84967e"
                  strokeDasharray="10 8"
                  strokeWidth="2"
                  x1="400"
                  x2="600"
                  y1="300"
                  y2="300"
                />

                {/* Pedestrian Zebra Crossings */}
                <g fill="#e5e2e1" opacity="0.35">
                  {[225, 245, 265, 285, 305, 325, 345, 365].map((x) => (
                    <React.Fragment key={`ns-zebra-${x}`}>
                      <rect height="14" width="10" x={x} y="202" />
                      <rect height="14" width="10" x={x} y="384" />
                    </React.Fragment>
                  ))}
                  {[225, 245, 265, 285, 305, 325, 345, 365].map((y) => (
                    <React.Fragment key={`ew-zebra-${y}`}>
                      <rect height="10" width="14" x="202" y={y} />
                      <rect height="10" width="14" x="384" y={y} />
                    </React.Fragment>
                  ))}
                </g>

                {/* Stop Bars */}
                <rect fill="#84967e" height="4" opacity="0.8" width="160" x="220" y="196" />
                <rect fill="#84967e" height="4" opacity="0.8" width="160" x="220" y="400" />
                <rect fill="#84967e" height="160" opacity="0.8" width="4" x="196" y="220" />
                <rect fill="#84967e" height="160" opacity="0.8" width="4" x="400" y="220" />

                {/* Central Intersection Box */}
                <rect
                  fill="#161a15"
                  fillOpacity="0.3"
                  height="160"
                  stroke="#3b4b37"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                  width="160"
                  x="220"
                  y="220"
                />

                {/* Junction Center Identifier Box */}
                <rect
                  fill="#0e0e0e"
                  height="40"
                  stroke={allRed ? '#ff3030' : '#00ff41'}
                  strokeWidth="1"
                  width="60"
                  x="270"
                  y="280"
                />
                <text
                  fill={allRed ? '#ff3030' : '#00ff41'}
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="9"
                  fontWeight="700"
                  letterSpacing="1"
                  textAnchor="middle"
                  x="300"
                  y="297"
                >
                  JCT-01
                </text>
                <text
                  fill="#84967e"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="7"
                  fontWeight="500"
                  textAnchor="middle"
                  x="300"
                  y="311"
                >
                  {allRed ? 'LOCKED' : 'ACTIVE'}
                </text>

                {/* Direction Labels */}
                <text
                  fill="#84967e"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="10"
                  fontWeight="700"
                  letterSpacing="2"
                  textAnchor="middle"
                  x="300"
                  y="30"
                >
                  [N] NORTH
                </text>
                <text
                  fill="#84967e"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="10"
                  fontWeight="700"
                  letterSpacing="2"
                  textAnchor="middle"
                  x="300"
                  y="585"
                >
                  [S] SOUTH
                </text>
                <text
                  fill="#84967e"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="10"
                  fontWeight="700"
                  letterSpacing="2"
                  textAnchor="middle"
                  x="35"
                  y="304"
                >
                  [W] WEST
                </text>
                <text
                  fill="#84967e"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="10"
                  fontWeight="700"
                  letterSpacing="2"
                  textAnchor="middle"
                  x="565"
                  y="304"
                >
                  [E] EAST
                </text>

                {/* 4-WAY TRAFFIC SIGNALS */}
                {/* Northbound Stoplight */}
                <g transform="translate(195, 170)">
                  <rect fill="#0e0e0e" height="24" stroke="#353534" strokeWidth="1" width="20" />
                  <circle
                    cx="10"
                    cy="12"
                    fill={nsGreen ? '#00ff41' : '#ff3030'}
                    filter={nsGreen ? 'url(#glow-green)' : 'url(#glow-red)'}
                    r="6"
                  />
                  <text
                    fill={nsGreen ? '#00ff41' : '#ff3030'}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="8"
                    fontWeight="700"
                    textAnchor="end"
                    x="-5"
                    y="15"
                  >
                    {nsGreen ? 'GREEN' : 'RED'}
                  </text>
                </g>

                {/* Southbound Stoplight */}
                <g transform="translate(385, 406)">
                  <rect fill="#0e0e0e" height="24" stroke="#353534" strokeWidth="1" width="20" />
                  <circle
                    cx="10"
                    cy="12"
                    fill={nsGreen ? '#00ff41' : '#ff3030'}
                    filter={nsGreen ? 'url(#glow-green)' : 'url(#glow-red)'}
                    r="6"
                  />
                  <text
                    fill={nsGreen ? '#00ff41' : '#ff3030'}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="8"
                    fontWeight="700"
                    x="25"
                    y="15"
                  >
                    {nsGreen ? 'GREEN' : 'RED'}
                  </text>
                </g>

                {/* Westbound Stoplight */}
                <g transform="translate(170, 385)">
                  <rect fill="#0e0e0e" height="20" stroke="#353534" strokeWidth="1" width="24" />
                  <circle
                    cx="12"
                    cy="10"
                    fill={ewGreen ? '#00ff41' : '#ff3030'}
                    filter={ewGreen ? 'url(#glow-green)' : 'url(#glow-red)'}
                    r="6"
                  />
                  <text
                    fill={ewGreen ? '#00ff41' : '#ff3030'}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="8"
                    fontWeight="700"
                    textAnchor="middle"
                    x="12"
                    y="32"
                  >
                    {ewGreen ? 'GREEN' : 'RED'}
                  </text>
                </g>

                {/* Eastbound Stoplight */}
                <g transform="translate(406, 195)">
                  <rect fill="#0e0e0e" height="20" stroke="#353534" strokeWidth="1" width="24" />
                  <circle
                    cx="12"
                    cy="10"
                    fill={ewGreen ? '#00ff41' : '#ff3030'}
                    filter={ewGreen ? 'url(#glow-green)' : 'url(#glow-red)'}
                    r="6"
                  />
                  <text
                    fill={ewGreen ? '#00ff41' : '#ff3030'}
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="8"
                    fontWeight="700"
                    textAnchor="middle"
                    x="12"
                    y="-4"
                  >
                    {ewGreen ? 'GREEN' : 'RED'}
                  </text>
                </g>

                {/* SIMULATED VEHICLES */}
                {/* NORTH APPROACH */}
                <g>
                  <rect
                    fill={nsGreen ? '#00ff41' : '#69df5c'}
                    height="28"
                    rx="1"
                    width="16"
                    x="255"
                    y={nsGreen ? 235 : 160}
                  />
                  <rect
                    fill={nsGreen ? '#00ff41' : '#69df5c'}
                    height="28"
                    rx="1"
                    width="16"
                    x="275"
                    y={nsGreen ? 320 : 150}
                  />
                  <rect fill="#ebffe2" height="30" rx="1" width="16" x="255" y="120" />
                  <rect fill="#69df5c" height="26" rx="1" width="16" x="275" y="112" />
                  <rect fill="#69df5c" height="32" rx="1" width="16" x="255" y="80" />
                  <rect fill="#69df5c" height="28" rx="1" width="16" x="275" y="74" />
                  {!nsGreen && (
                    <>
                      <circle cx="263" cy="50" fill="#ffb4ab" r="3" />
                      <circle cx="283" cy="40" fill="#ffb4ab" r="3" />
                    </>
                  )}
                </g>

                {/* SOUTH APPROACH */}
                <g>
                  <rect
                    fill={nsGreen ? '#00ff41' : '#69df5c'}
                    height="28"
                    rx="1"
                    width="16"
                    x="310"
                    y={nsGreen ? 330 : 415}
                  />
                  <rect fill="#69df5c" height="30" rx="1" width="16" x="330" y="425" />
                  <rect fill="#ebffe2" height="26" rx="1" width="16" x="310" y="455" />
                  <rect fill="#69df5c" height="28" rx="1" width="16" x="330" y="470" />
                </g>

                {/* EAST CORRIDOR */}
                <g>
                  {ewGreen && (
                    <>
                      <rect fill="#00ff41" height="15" rx="1" width="28" x="330" y="240" />
                      <rect fill="#00ff41" height="15" rx="1" width="30" x="260" y="240" />
                      <rect fill="#00ff41" height="15" rx="1" width="28" x="180" y="240" />
                    </>
                  )}
                  <rect
                    fill={eastCritical ? '#ff3030' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="28"
                    x="410"
                    y="240"
                  />
                  <rect
                    fill={eastCritical ? '#ff3030' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="28"
                    x="445"
                    y="240"
                  />
                  <rect
                    fill={eastCritical ? '#ff3030' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="26"
                    x="480"
                    y="240"
                  />
                  <rect
                    fill={eastCritical ? '#ff3030' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="30"
                    x="515"
                    y="240"
                  />
                  <rect
                    fill={eastCritical ? '#ff3030' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="28"
                    x="555"
                    y="240"
                  />
                  <rect
                    fill={eastCritical ? '#ff3030' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="28"
                    x="415"
                    y="265"
                  />
                  <rect
                    fill={eastCritical ? '#ff3030' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="28"
                    x="450"
                    y="265"
                  />
                  <rect
                    fill={eastCritical ? '#ff3030' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="30"
                    x="485"
                    y="265"
                  />
                  <rect
                    fill={eastCritical ? '#ff3030' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="28"
                    x="525"
                    y="265"
                  />
                  <rect
                    fill={eastCritical ? '#ff3030' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="26"
                    x="560"
                    y="265"
                  />
                  {eastCritical && (
                    <>
                      <circle
                        cx="490"
                        cy="255"
                        fill="none"
                        opacity="0.7"
                        r="35"
                        stroke="#ff3030"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      <text
                        fill="#ff3030"
                        fontFamily="'JetBrains Mono', monospace"
                        fontSize="8"
                        fontWeight="700"
                        textAnchor="middle"
                        x="490"
                        y="215"
                      >
                        CONGESTION DETECTED
                      </text>
                    </>
                  )}
                </g>

                {/* WEST CORRIDOR */}
                <g>
                  <rect
                    fill={ewGreen ? '#00ff41' : '#69df5c'}
                    height="15"
                    rx="1"
                    width="28"
                    x={ewGreen ? 245 : 130}
                    y="325"
                  />
                  <rect fill="#00ff41" height="15" rx="1" width="30" x="80" y="325" />
                  <rect fill="#69df5c" height="15" rx="1" width="28" x="30" y="325" />
                  <rect fill="#69df5c" height="15" rx="1" width="28" x="140" y="350" />
                  <rect fill="#69df5c" height="15" rx="1" width="26" x="90" y="350" />
                </g>
              </svg>

              {/* Floating Radar Scan Beam FX */}
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-primary-container/[0.04] to-transparent animate-pulse" />
            </div>

            {/* Intersection Sub-readouts */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm bg-surface-container-lowest p-space-sm font-telemetry-sm text-telemetry-sm">
              <div className="flex flex-col">
                <span className="text-on-surface-variant font-label-caps text-label-caps">
                  RADIAL SCAN
                </span>
                <span className="text-primary-container">360° SENSOR ARRAY</span>
              </div>
              <div className="flex flex-col">
                <span className="text-on-surface-variant font-label-caps text-label-caps">
                  SAMPLING RATE
                </span>
                <span className="text-on-surface">100Hz RADAR / OPTICAL</span>
              </div>
              <div className="flex flex-col">
                <span className="text-on-surface-variant font-label-caps text-label-caps">
                  CROSS CONFLICTS
                </span>
                <span className="text-secondary">0 DETECTED</span>
              </div>
              <div className="flex flex-col">
                <span className="text-on-surface-variant font-label-caps text-label-caps">
                  ACTUATOR OVERRIDE
                </span>
                <span className="text-on-surface-variant">
                  {controlMode === 'ai'
                    ? 'AUTO_DQN_GOVERNED'
                    : controlMode === 'fixed'
                    ? 'FIXED_CYCLE_60S'
                    : 'MANUAL_OPERATOR'}
                </span>
              </div>
            </div>
          </div>

          {/* DIRECTION-WISE TELEMETRY GRID (2x2) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            <CorridorCard corridor={corridors.north} />
            <CorridorCard corridor={corridors.south} />
            <CorridorCard corridor={corridors.east} />
            <CorridorCard corridor={corridors.west} />
          </div>
        </div>

        {/* RIGHT COLUMN (5 Cols): AI DECISION ENGINE & LOG FEED */}
        <div className="lg:col-span-5 flex flex-col gap-space-lg">
          {/* AI DECISION ENGINE CARD */}
          <div className="bg-surface-container-low p-space-md flex flex-col gap-space-md shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-space-xs pb-space-xs">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary-container text-[20px]">
                  psychology
                </span>
                <span className="font-headline-sm text-headline-sm text-primary tracking-wide uppercase">
                  SIGNALMIND AI // DECISION
                </span>
              </div>
              <div className="bg-surface-container-lowest px-space-sm py-1 flex items-center gap-space-xs tabular-nums">
                <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
                <span className="font-label-caps text-label-caps text-primary-container font-bold tracking-wider">
                  {aiDecision.confidence.toFixed(1)}% CONFIDENCE // DQN_V4.2
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-space-sm bg-surface-container-lowest p-space-md">
              <div className="flex flex-col gap-0.5">
                <span className="font-label-caps text-label-caps text-on-surface-variant">
                  // CURRENT OBSERVATION
                </span>
                <p className="font-telemetry-sm text-telemetry-sm text-on-surface bg-surface-container-high/40 p-space-xs">
                  {aiDecision.observation}
                </p>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="font-label-caps text-label-caps text-on-surface-variant">
                  // AI ANALYSIS
                </span>
                <p className="font-telemetry-sm text-telemetry-sm text-on-surface bg-surface-container-high/40 p-space-xs">
                  {aiDecision.analysis}
                </p>
              </div>

              <div className="flex flex-col gap-1 p-space-sm bg-primary-container/10">
                <span className="font-label-caps text-label-caps text-primary-container font-bold tracking-widest">
                  // AI ACTIVE DECISION
                </span>
                <div className="font-headline-sm text-headline-sm text-primary font-bold tracking-tight">
                  {aiDecision.decisionTitle}
                </div>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="font-label-caps text-label-caps text-on-surface-variant">
                  // RATIONALE
                </span>
                <p className="font-telemetry-sm text-telemetry-sm text-on-surface-variant italic p-space-xs bg-surface-container-high/30">
                  {aiDecision.rationale}
                </p>
              </div>
            </div>

            {/* Status Readout Pill Grid */}
            <div className="grid grid-cols-3 gap-space-xs text-center tabular-nums">
              <div className="bg-surface-container-lowest p-space-xs flex flex-col">
                <span className="font-label-caps text-label-caps text-on-surface-variant">
                  ACTIVE PHASE
                </span>
                <span className="font-telemetry-sm text-telemetry-sm text-primary-container font-bold">
                  {activePhase}
                </span>
              </div>
              <div className="bg-surface-container-lowest p-space-xs flex flex-col">
                <span className="font-label-caps text-label-caps text-on-surface-variant">
                  EXTENSION
                </span>
                <span className="font-telemetry-sm text-telemetry-sm text-primary font-bold">
                  +{aiDecision.extensionSeconds}.00s
                </span>
              </div>
              <div className="bg-surface-container-lowest p-space-xs flex flex-col">
                <span className="font-label-caps text-label-caps text-on-surface-variant">
                  NODE LATENCY
                </span>
                <span className="font-telemetry-sm text-telemetry-sm text-secondary font-bold">
                  12ms
                </span>
              </div>
            </div>

            {/* Action Override Controls */}
            <div className="flex gap-space-sm pt-space-xs">
              <button
                type="button"
                onClick={confirmAiAction}
                className="flex-1 bg-primary-container text-on-primary-container font-label-caps text-label-caps py-space-sm px-space-md tracking-wider font-bold hover:shadow-[0_0_12px_rgba(0,255,65,0.4)] transition-all cursor-pointer"
              >
                {isConfirmedRecently ? 'ACTION CONFIRMED (+15s)' : 'CONFIRM AI ACTION'}
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute('traffic-control')}
                className="bg-surface-container-lowest text-on-surface font-label-caps text-label-caps py-space-sm px-space-md tracking-wider hover:bg-surface-container-high transition-all cursor-pointer"
              >
                MANUAL OVERRIDE
              </button>
            </div>
          </div>

          {/* LIVE TECHNICAL ACTIVITY LOG */}
          <div className="bg-surface-container-low p-space-md flex flex-col gap-space-sm flex-1 min-h-[320px]">
            <div className="flex items-center justify-between pb-space-xs">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                  terminal
                </span>
                <span className="font-label-caps text-label-caps text-on-surface uppercase tracking-wider">
                  LIVE TECHNICAL ACTIVITY LOG
                </span>
              </div>
              <div className="flex items-center gap-1 font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                <span className="w-1.5 h-1.5 bg-primary-container rounded-full animate-ping" />
                <span>STREAMING</span>
              </div>
            </div>

            <div
              ref={logContainerRef}
              className="bg-surface-container-lowest p-space-md flex-1 overflow-y-auto font-telemetry-sm text-telemetry-sm flex flex-col gap-2 font-mono max-h-[340px]"
            >
              {activityLogs.map((log) => {
                const msgClass =
                  log.tone === 'primary'
                    ? 'text-primary-container font-semibold'
                    : log.tone === 'secondary'
                    ? 'text-secondary'
                    : log.tone === 'error'
                    ? 'text-error font-semibold'
                    : 'text-on-surface';
                return (
                  <div
                    key={log.id}
                    className={`flex gap-2 ${
                      log.tone === 'primary' ? 'bg-surface-container-high/40 p-0.5' : ''
                    }`}
                  >
                    <span className="text-on-surface-variant select-none tabular-nums">
                      [{log.timestamp}]
                    </span>
                    <span className={msgClass}>
                      {log.message}
                      {log.highlight && <span className="text-secondary">{log.highlight}</span>}
                    </span>
                  </div>
                );
              })}

              {/* Dynamic blinking cursor */}
              <div className="flex items-center gap-1 text-primary-container font-bold pt-1">
                <span>&gt;</span>
                <span className="w-2 h-3.5 bg-primary-container animate-pulse inline-block" />
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-on-surface-variant font-telemetry-sm pt-space-xs">
              <span>BUFFER: 256/1024 KB</span>
              <span className="text-primary-container font-mono">DQN_AGENT: CONVERGED</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
