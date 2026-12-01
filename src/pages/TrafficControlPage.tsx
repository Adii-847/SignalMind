import { useEffect, useRef, useState } from 'react';
import { useTrafficSimulation } from '../context/TrafficSimulationContext';
import { ControlMode } from '../types/traffic';

const CAM_01_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDvfuoGhsb4y8bRc2wNtoiX1Klz-mD9xpaSBWbnvL3kZ3rb3W8F6H-xRQP5HQY_Y4h8ds2w0p4SlTgXio80FxFBWlIl43HrHEw87ckgV5APpiwFfBcP9yHliGD1QR0gTa9UPWwCcmP8pGFjwQFxjA4O_nrs-l_b0--q4eQYUn2XiYQPwkQddye2jiLPo14EdG2Xot-KOF2cLiPx2Juf10o2wRXZME0fOXSNH5EwemjK';

const CAM_02_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB4xu5jeGsarW8hpawbLp2C0z9sOJRZCvnvn8etPVUlgyYI2oYg89yjMFCrsXX--dWgv093QZ128p_n0fc9KuO-BkWYtw7UqGAPYf7uy-zRgyrkpXiuYImAA13_tbLNBlJbqDOdaedTcg07tuAnyFji3AW9y0apEVlX3OVmerFl6BRBaGxZrYpzNFzzH4lJ-L2qDivXKWPpX0bLpUyLTGguqHI3GSgXN6M2thax2eQs';

function SurveillanceFeed({
  title,
  src,
  alt,
  detections,
  confidence,
  isAlert,
}: {
  title: string;
  src: string;
  alt: string;
  detections: number;
  confidence: string;
  isAlert: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="bg-surface-container-low p-space-sm flex flex-col gap-2 relative shadow-md">
      <div className="flex items-center justify-between font-label-caps text-label-caps text-on-surface-variant">
        <span>{title}</span>
        <span
          className={`${isAlert ? 'text-error' : 'text-primary-container'} flex items-center gap-1`}
        >
          <span
            className={`w-1.5 h-1.5 ${isAlert ? 'bg-error animate-pulse' : 'bg-primary-container'}`}
          />
          LIVE
        </span>
      </div>
      <div className="relative w-full h-32 bg-surface-container-lowest overflow-hidden">
        {!imgFailed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover opacity-80"
          />
        ) : (
          <div className="w-full h-full bg-[#0a0d0a] relative flex items-center justify-center">
            <svg className="w-full h-full opacity-75" viewBox="0 0 320 128">
              <rect width="320" height="128" fill="#0e0e0e" />
              <line x1="0" y1="64" x2="320" y2="64" stroke="#353534" strokeDasharray="6 6" />
              <line x1="160" y1="0" x2="160" y2="128" stroke="#353534" strokeDasharray="6 6" />
              <rect x="44" y="34" width="38" height="20" fill="none" stroke="#00ff41" strokeWidth="1.2" />
              <rect x="118" y="34" width="34" height="20" fill="none" stroke="#00ff41" strokeWidth="1.2" />
              <rect x="192" y="72" width="42" height="20" fill="none" stroke="#69df5c" strokeWidth="1.2" />
            </svg>
          </div>
        )}
        <div className="absolute bottom-1 left-2 font-telemetry-sm text-telemetry-sm text-primary-container bg-surface-container-lowest/80 px-1 tabular-nums">
          DETECTIONS: {detections < 10 ? `0${detections}` : detections} OBJECTS [{confidence}]
        </div>
      </div>
    </div>
  );
}

export function TrafficControlPage() {
  const {
    corridors,
    activePhase,
    remainingSeconds,
    cycleNumber,
    totalQueuedVehicles,
    avgDensity,
    flowRatePcu,
    controlMode,
    setControlMode,
    minGreenInterval,
    setMinGreenInterval,
    maxGreenExtension,
    setMaxGreenExtension,
    pedestrianPriority,
    togglePedestrianPriority,
    emergencyPreemption,
    toggleEmergencyPreemption,
    triggerAllRed,
    resumeAiControl,
    forcePhase,
    kernelLogs,
  } = useTrafficSimulation();

  const kernelLogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (kernelLogRef.current) {
      kernelLogRef.current.scrollTop = kernelLogRef.current.scrollHeight;
    }
  }, [kernelLogs]);

  const ewGreen = activePhase === 'EW_GREEN';
  const nsGreen = activePhase === 'NS_GREEN';
  const allRed = activePhase === 'ALL_RED';

  const formattedSec = remainingSeconds < 10 ? `0${remainingSeconds}` : `${remainingSeconds}`;
  const phaseTitle = allRed
    ? 'EMERGENCY ALL-RED LOCK'
    : ewGreen
    ? 'EAST-WEST CORRIDOR FLOW'
    : 'NORTH-SOUTH CORRIDOR FLOW';
  const phaseCode = allRed ? 'PHASE 00' : ewGreen ? 'PHASE 02' : 'PHASE 01';
  const supervisionLabel =
    controlMode === 'ai' ? 'AI ADAPTIVE' : controlMode === 'fixed' ? 'FIXED TIMER' : 'MANUAL HOLD';

  const modeCards: {
    mode: ControlMode;
    title: string;
    desc: string;
    standbyTag: string;
  }[] = [
    {
      mode: 'ai',
      title: 'AI ADAPTIVE MODE',
      desc: 'DQN agent continuously adjusts phase duration dynamically from real-time approach density and predictive queuing algorithms.',
      standbyTag: 'STANDBY',
    },
    {
      mode: 'fixed',
      title: 'FIXED TIMER MODE',
      desc: 'Traditional statutory cycles. Rigid 60-second fixed phase transitions regardless of fluctuations in queue densities.',
      standbyTag: 'STANDBY',
    },
    {
      mode: 'manual',
      title: 'MANUAL OVERRIDE MODE',
      desc: 'Direct telemetry keys. Grants field engineer command lines over individual physical relay switches and corridor phases.',
      standbyTag: 'OPERATOR HELD',
    },
  ];

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* TOP TELEMETRY RIBBON */}
      <section className="bg-surface-container-low p-space-md shadow-md flex flex-col xl:flex-row items-start xl:items-center justify-between gap-space-md">
        <div className="flex flex-wrap items-center gap-space-lg">
          <div className="flex flex-col">
            <span className="font-label-caps text-label-caps text-on-surface-variant flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-primary-container" />
              JUNCTION_LOCATOR // SYSTEM 01
            </span>
            <h1 className="font-headline-md text-headline-md text-primary tracking-tight">
              INTERSECTION NODE: 4182_NW_CORE
            </h1>
          </div>
          <div className="hidden sm:block h-8 w-px bg-surface-container-high" />
          <div className="flex flex-col">
            <span className="font-label-caps text-label-caps text-on-surface-variant">
              CURRENT PHASING ARCHITECTURE
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`font-telemetry-md text-telemetry-md bg-surface-container-lowest px-2 py-0.5 ${
                  allRed ? 'text-error' : 'text-primary-container'
                }`}
              >
                {phaseCode}
              </span>
              <span className="font-headline-sm text-headline-sm text-on-surface">{phaseTitle}</span>
            </div>
          </div>
        </div>

        {/* METRICS + COUNTDOWN BLOCK */}
        <div className="flex flex-wrap items-center gap-space-md w-full xl:w-auto justify-between xl:justify-end tabular-nums">
          <div className="flex items-center gap-space-md bg-surface-container-lowest px-space-md py-space-sm">
            <div className="flex flex-col text-right">
              <span className="font-label-caps text-label-caps text-on-surface-variant">
                QUEUED VEHICLES
              </span>
              <span className="font-telemetry-lg text-telemetry-lg text-primary">
                {totalQueuedVehicles}{' '}
                <span className="font-label-caps text-label-caps text-on-surface-variant">VEH</span>
              </span>
            </div>
            <div className="h-6 w-px bg-surface-container-high" />
            <div className="flex flex-col text-right">
              <span className="font-label-caps text-label-caps text-on-surface-variant">
                AVG DENSITY
              </span>
              <span className="font-telemetry-lg text-telemetry-lg text-secondary">
                {avgDensity}%
              </span>
            </div>
            <div className="h-6 w-px bg-surface-container-high" />
            <div className="flex flex-col text-right">
              <span className="font-label-caps text-label-caps text-on-surface-variant">
                SUPERVISION
              </span>
              <span className="font-telemetry-md text-telemetry-md text-primary-container">
                {supervisionLabel}
              </span>
            </div>
          </div>

          {/* DIGITAL TIMER BOX */}
          <div className="bg-surface-container-lowest px-space-lg py-2 flex items-center gap-space-sm shadow-[0_0_15px_rgba(0,255,65,0.1)]">
            <div className="flex flex-col">
              <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">
                EXPIRATION
              </span>
              <span
                className={`font-label-caps text-label-caps ${
                  allRed ? 'text-error' : 'text-primary-container'
                }`}
              >
                COUNTDOWN
              </span>
            </div>
            <span
              className={`font-telemetry-lg text-display tracking-wider tabular-nums leading-none ${
                allRed ? 'text-error' : 'text-primary-container'
              }`}
            >
              00:{formattedSec}
            </span>
          </div>
        </div>
      </section>

      {/* MAIN OPERATIONAL COCKPIT: 2 COLUMN WORKSTATION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* LEFT PANE (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-space-md">
          {/* SCHEMATIC CONTAINER */}
          <div className="bg-surface-container-low p-space-md shadow-lg relative flex flex-col gap-space-md overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs font-label-caps text-label-caps text-on-surface-variant">
                <span className="w-2 h-2 bg-primary-container" />
                <span>TOPOLOGY MATRIX // REAL-TIME GEOMETRY</span>
              </div>
              <span className="font-telemetry-sm text-telemetry-sm text-secondary bg-surface-container-lowest px-2 py-0.5 tabular-nums">
                CYCLE {cycleNumber}_B
              </span>
            </div>

            {/* NORTH APPROACH CARD */}
            <div className="w-full bg-surface-container-lowest p-space-sm flex flex-wrap items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center gap-space-md">
                <div
                  className={`w-3 h-10 flex items-center justify-center ${
                    nsGreen
                      ? 'bg-primary-container shadow-[0_0_10px_rgba(0,255,65,0.5)]'
                      : 'bg-error shadow-[0_0_10px_rgba(255,48,48,0.4)]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full animate-ping ${
                      nsGreen ? 'bg-on-primary-container' : 'bg-on-error'
                    }`}
                  />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="font-headline-sm text-headline-sm text-primary tracking-wider">
                      NORTHBOUND
                    </span>
                    <span
                      className={`font-label-caps text-label-caps px-1.5 py-0.5 ${
                        nsGreen
                          ? 'bg-surface-container text-primary-container'
                          : 'bg-error-container text-error'
                      }`}
                    >
                      {nsGreen ? 'OPEN_PASS' : 'RED // LOCKED'}
                    </span>
                  </div>
                  <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                    APPROACH ID: ARM_01_N
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-space-lg text-right tabular-nums">
                <div>
                  <p className="font-label-caps text-label-caps text-on-surface-variant">QUEUE</p>
                  <p
                    className={`font-telemetry-md text-telemetry-md ${
                      nsGreen ? 'text-primary-container' : 'text-error'
                    }`}
                  >
                    {corridors.north.queue} VEH
                  </p>
                </div>
                <div>
                  <p className="font-label-caps text-label-caps text-on-surface-variant">DENSITY</p>
                  <p className="font-telemetry-md text-telemetry-md text-on-surface">
                    {corridors.north.density}%
                  </p>
                </div>
                <div className="bg-surface-container-high px-2 py-1">
                  <p className="font-label-caps text-label-caps text-on-surface-variant">
                    WAIT TIME
                  </p>
                  <p
                    className={`font-telemetry-sm text-telemetry-sm ${
                      nsGreen ? 'text-secondary' : 'text-error'
                    }`}
                  >
                    {corridors.north.waitTime} SEC
                  </p>
                </div>
              </div>
            </div>

            {/* MIDDLE ROW: WEST + SCHEMATIC VECTOR + EAST */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-space-sm items-stretch">
              {/* WEST APPROACH CARD */}
              <div className="md:col-span-3 bg-surface-container-lowest p-space-sm flex flex-col justify-between shadow-sm tabular-nums">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-headline-sm text-headline-sm text-primary">WEST</span>
                    <span
                      className={`w-2.5 h-2.5 ${
                        ewGreen
                          ? 'bg-primary-container shadow-[0_0_8px_rgba(0,255,65,0.8)]'
                          : 'bg-error shadow-[0_0_8px_rgba(255,48,48,0.6)]'
                      }`}
                    />
                  </div>
                  <span
                    className={`font-label-caps text-label-caps px-1 py-0.5 block w-max ${
                      ewGreen
                        ? 'text-primary-container bg-surface-container'
                        : 'text-error bg-error-container'
                    }`}
                  >
                    {ewGreen ? 'OPEN_PASS' : 'RED_HOLD'}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 my-3">
                  <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                    <span className="text-on-surface-variant">QUEUE</span>
                    <span
                      className={`font-semibold ${
                        ewGreen ? 'text-primary-container' : 'text-error'
                      }`}
                    >
                      {corridors.west.queue < 10
                        ? `0${corridors.west.queue}`
                        : corridors.west.queue}{' '}
                      VEH
                    </span>
                  </div>
                  <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                    <span className="text-on-surface-variant">DENSITY</span>
                    <span className="text-on-surface">{corridors.west.density}%</span>
                  </div>
                  <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                    <span className="text-on-surface-variant">FLOW</span>
                    <span className="text-secondary font-semibold">
                      {corridors.west.flowSpeed} km/h
                    </span>
                  </div>
                </div>
                <div className="w-full bg-surface-container h-1">
                  <div
                    className={`h-full transition-all duration-500 ${
                      ewGreen ? 'bg-primary-container' : 'bg-error'
                    }`}
                    style={{ width: `${corridors.west.density}%` }}
                  />
                </div>
              </div>

              {/* SCHEMATIC VECTOR VISUAL */}
              <div className="md:col-span-6 bg-surface-container-lowest h-64 relative flex items-center justify-center overflow-hidden">
                <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern
                      height="16"
                      id="roadGrid"
                      patternUnits="userSpaceOnUse"
                      width="16"
                    >
                      <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#1c1b1b" strokeWidth="1" />
                    </pattern>
                    <linearGradient id="flowGreen" x1="0%" x2="100%" y1="0%" y2="0%">
                      <stop offset="0%" stopColor="#00ff41" stopOpacity="0.1" />
                      <stop offset="50%" stopColor="#00ff41" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#00ff41" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient id="flowGreenVert" x1="0%" x2="0%" y1="0%" y2="100%">
                      <stop offset="0%" stopColor="#00ff41" stopOpacity="0.1" />
                      <stop offset="50%" stopColor="#00ff41" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#00ff41" stopOpacity="0.1" />
                    </linearGradient>
                  </defs>
                  <rect fill="url(#roadGrid)" height="100%" width="100%" />
                  <rect fill="#131313" height="100%" width="28%" x="36%" y="0" />
                  <rect fill="#131313" height="28%" width="100%" x="0" y="36%" />
                  <line
                    stroke="#353534"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                    x1="50%"
                    x2="50%"
                    y1="0"
                    y2="36%"
                  />
                  <line
                    stroke="#353534"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                    x1="50%"
                    x2="50%"
                    y1="64%"
                    y2="100%"
                  />
                  <line
                    stroke="#353534"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                    x1="0"
                    x2="36%"
                    y1="50%"
                    y2="50%"
                  />
                  <line
                    stroke="#353534"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                    x1="64%"
                    x2="100%"
                    y1="50%"
                    y2="50%"
                  />

                  {/* N/S Stop Lines */}
                  <line
                    stroke={nsGreen ? '#00ff41' : '#ffb4ab'}
                    strokeWidth="3"
                    x1="36%"
                    x2="64%"
                    y1="36%"
                    y2="36%"
                  />
                  <circle
                    className="animate-pulse"
                    cx="50%"
                    cy="32%"
                    fill={nsGreen ? '#00ff41' : '#ffb4ab'}
                    r="4"
                  />
                  <line
                    stroke={nsGreen ? '#00ff41' : '#ffb4ab'}
                    strokeWidth="3"
                    x1="36%"
                    x2="64%"
                    y1="64%"
                    y2="64%"
                  />
                  <circle
                    className="animate-pulse"
                    cx="50%"
                    cy="68%"
                    fill={nsGreen ? '#00ff41' : '#ffb4ab'}
                    r="4"
                  />

                  {/* E/W Stop Lines when EW is RED */}
                  {!ewGreen && (
                    <>
                      <line
                        stroke="#ffb4ab"
                        strokeWidth="3"
                        x1="36%"
                        x2="36%"
                        y1="36%"
                        y2="64%"
                      />
                      <line
                        stroke="#ffb4ab"
                        strokeWidth="3"
                        x1="64%"
                        x2="64%"
                        y1="36%"
                        y2="64%"
                      />
                    </>
                  )}

                  {/* Active Green Flow Vectors */}
                  {ewGreen && (
                    <>
                      <rect fill="url(#flowGreen)" height="16%" width="100%" x="0" y="42%" />
                      <path
                        d="M 10 128 L 90 128 M 110 128 L 190 128 M 210 128 L 290 128"
                        stroke="#00ff41"
                        strokeDasharray="12 8"
                        strokeLinecap="square"
                        strokeWidth="2"
                      />
                    </>
                  )}
                  {nsGreen && (
                    <rect fill="url(#flowGreenVert)" height="100%" width="16%" x="42%" y="0" />
                  )}

                  {/* Central Node HUD Marker */}
                  <rect
                    fill="#0e0e0e"
                    height="12%"
                    stroke={allRed ? '#ff3030' : '#00ff41'}
                    strokeWidth="1"
                    width="14%"
                    x="43%"
                    y="44%"
                  />
                  <text
                    dominantBaseline="middle"
                    fill={allRed ? '#ff3030' : '#00ff41'}
                    fontFamily="JetBrains Mono"
                    fontSize="8"
                    textAnchor="middle"
                    x="50%"
                    y="50%"
                  >
                    N4182
                  </text>
                </svg>

                <div className="absolute top-2 left-2 bg-surface-container-high px-1.5 py-0.5 font-label-caps text-label-caps text-on-surface-variant">
                  SURFACE_IR: NOMINAL
                </div>
                <div className="absolute bottom-2 right-2 bg-surface-container-high px-1.5 py-0.5 font-label-caps text-label-caps text-primary-container tabular-nums">
                  FLOW_RATE: {flowRatePcu.toLocaleString()} PCU/H
                </div>
              </div>

              {/* EAST APPROACH CARD */}
              <div className="md:col-span-3 bg-surface-container-lowest p-space-sm flex flex-col justify-between shadow-sm tabular-nums">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-headline-sm text-headline-sm text-primary">EAST</span>
                    <span
                      className={`w-2.5 h-2.5 ${
                        ewGreen
                          ? 'bg-primary-container shadow-[0_0_8px_rgba(0,255,65,0.8)]'
                          : 'bg-error shadow-[0_0_8px_rgba(255,48,48,0.6)]'
                      }`}
                    />
                  </div>
                  <span
                    className={`font-label-caps text-label-caps px-1 py-0.5 block w-max ${
                      ewGreen
                        ? 'text-primary-container bg-surface-container'
                        : 'text-error bg-error-container'
                    }`}
                  >
                    {ewGreen ? 'OPEN_PASS' : 'RED_HOLD'}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 my-3">
                  <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                    <span className="text-on-surface-variant">QUEUE</span>
                    <span
                      className={`font-semibold ${
                        ewGreen ? 'text-primary-container' : 'text-error'
                      }`}
                    >
                      {corridors.east.queue < 10
                        ? `0${corridors.east.queue}`
                        : corridors.east.queue}{' '}
                      VEH
                    </span>
                  </div>
                  <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                    <span className="text-on-surface-variant">DENSITY</span>
                    <span className="text-on-surface">{corridors.east.density}%</span>
                  </div>
                  <div className="flex justify-between font-telemetry-sm text-telemetry-sm">
                    <span className="text-on-surface-variant">FLOW</span>
                    <span className="text-secondary font-semibold">
                      {corridors.east.flowSpeed} km/h
                    </span>
                  </div>
                </div>
                <div className="w-full bg-surface-container h-1">
                  <div
                    className={`h-full transition-all duration-500 ${
                      ewGreen ? 'bg-primary-container' : 'bg-error'
                    }`}
                    style={{ width: `${corridors.east.density}%` }}
                  />
                </div>
              </div>
            </div>

            {/* SOUTH APPROACH CARD */}
            <div className="w-full bg-surface-container-lowest p-space-sm flex flex-wrap items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center gap-space-md">
                <div
                  className={`w-3 h-10 flex items-center justify-center ${
                    nsGreen
                      ? 'bg-primary-container shadow-[0_0_10px_rgba(0,255,65,0.5)]'
                      : 'bg-error shadow-[0_0_10px_rgba(255,48,48,0.4)]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full animate-ping ${
                      nsGreen ? 'bg-on-primary-container' : 'bg-on-error'
                    }`}
                  />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="font-headline-sm text-headline-sm text-primary tracking-wider">
                      SOUTHBOUND
                    </span>
                    <span
                      className={`font-label-caps text-label-caps px-1.5 py-0.5 ${
                        nsGreen
                          ? 'bg-surface-container text-primary-container'
                          : 'bg-error-container text-error'
                      }`}
                    >
                      {nsGreen ? 'OPEN_PASS' : 'RED // LOCKED'}
                    </span>
                  </div>
                  <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                    APPROACH ID: ARM_03_S
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-space-lg text-right tabular-nums">
                <div>
                  <p className="font-label-caps text-label-caps text-on-surface-variant">QUEUE</p>
                  <p
                    className={`font-telemetry-md text-telemetry-md ${
                      nsGreen ? 'text-primary-container' : 'text-error'
                    }`}
                  >
                    {corridors.south.queue} VEH
                  </p>
                </div>
                <div>
                  <p className="font-label-caps text-label-caps text-on-surface-variant">DENSITY</p>
                  <p className="font-telemetry-md text-telemetry-md text-on-surface">
                    {corridors.south.density}%
                  </p>
                </div>
                <div className="bg-surface-container-high px-2 py-1">
                  <p className="font-label-caps text-label-caps text-on-surface-variant">
                    WAIT TIME
                  </p>
                  <p
                    className={`font-telemetry-sm text-telemetry-sm ${
                      nsGreen ? 'text-secondary' : 'text-error'
                    }`}
                  >
                    {corridors.south.waitTime} SEC
                  </p>
                </div>
              </div>
            </div>

            {/* HARDWARE ACTUATOR TICKER STRIP */}
            <div className="bg-surface-container-lowest p-space-sm flex flex-wrap items-center justify-between gap-space-sm text-on-surface-variant font-telemetry-sm text-telemetry-sm">
              <div className="flex items-center gap-2">
                <span className="text-on-surface-variant">ACTUATOR LATENCY:</span>
                <span className="text-secondary font-semibold">12ms</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-on-surface-variant">SIGNAL SYNC:</span>
                <span className="text-primary-container font-semibold">PHASE_LOCK</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-on-surface-variant">RELAY FAILSAFE:</span>
                <span className="text-primary-container font-semibold">PASS (0 ERRORS)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-on-surface-variant">FIRMWARE:</span>
                <span className="text-on-surface">VMC_v4.1.9_RELEASE</span>
              </div>
            </div>
          </div>

          {/* CAMERA FEEDS PREVIEWS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            <SurveillanceFeed
              title="CAM_01 // N_APPROACH (OPTICAL)"
              src={CAM_01_URL}
              alt="Monochrome overhead surveillance camera feed of North Approach intersection"
              detections={corridors.north.queue}
              confidence="99.2%"
              isAlert={!nsGreen}
            />
            <SurveillanceFeed
              title="CAM_02 // E_APPROACH (OPTICAL)"
              src={CAM_02_URL}
              alt="Monochrome overhead surveillance camera feed of East Approach corridor"
              detections={corridors.east.queue}
              confidence="98.7%"
              isAlert={!ewGreen}
            />
          </div>
        </div>

        {/* RIGHT PANE (5 Cols): CONTROL MODE CONFIGURATION & MANUAL OVERRIDES */}
        <div className="lg:col-span-5 flex flex-col gap-space-md">
          {/* MODE SELECTION PANEL */}
          <div className="bg-surface-container-low p-space-md flex flex-col gap-space-md shadow-lg">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-primary-container flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">tune</span>
                CONTROLLER GOVERNANCE MODE
              </span>
              <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                AUTH: LEVEL_4_DIRECTOR
              </span>
            </div>

            <div className="flex flex-col gap-space-sm">
              {modeCards.map((card) => {
                const isSelected = controlMode === card.mode;
                return (
                  <button
                    key={card.mode}
                    type="button"
                    onClick={() => setControlMode(card.mode)}
                    className={`w-full text-left bg-surface-container-lowest p-space-md cursor-pointer transition-all flex flex-col gap-space-xs ${
                      isSelected
                        ? 'shadow-[0_0_12px_rgba(0,255,65,0.15)]'
                        : 'hover:bg-surface-container'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-space-sm">
                        <span
                          className={`w-3.5 h-3.5 flex items-center justify-center ${
                            isSelected ? 'bg-primary-container' : 'bg-surface-container-high'
                          }`}
                        >
                          {isSelected && <span className="w-1.5 h-1.5 bg-on-primary-container" />}
                        </span>
                        <span
                          className={`font-headline-sm text-headline-sm ${
                            isSelected ? 'text-primary' : 'text-on-surface'
                          }`}
                        >
                          {card.title}
                        </span>
                      </div>
                      <span
                        className={`font-label-caps text-label-caps px-2 py-0.5 ${
                          isSelected
                            ? 'bg-primary-container text-on-primary-container font-bold'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {isSelected ? 'ACTIVE' : card.standbyTag}
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant pl-6">
                      {card.desc}
                    </p>
                    {card.mode === 'ai' && (
                      <div className="pl-6 pt-1 flex items-center gap-space-md font-telemetry-sm text-telemetry-sm text-secondary">
                        <span>LOSS_DELTA: -0.042</span>
                        <span>•</span>
                        <span>REWARD_AVG: +8.41</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* FINE-TUNING SLIDERS & ACTUATION TOGGLES */}
          <div className="bg-surface-container-low p-space-md flex flex-col gap-space-md shadow-lg">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-on-surface-variant flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-secondary" />
                POLICY PARAMETER FINE-TUNING
              </span>
              <span className="font-telemetry-sm text-telemetry-sm text-secondary">
                REAL-TIME PROPAGATION
              </span>
            </div>

            <div className="flex flex-col gap-space-md">
              {/* Slider 1: Min Green */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label
                    className="font-label-caps text-label-caps text-on-surface"
                    htmlFor="minGreenSlider"
                  >
                    MINIMUM GREEN INTERVAL
                  </label>
                  <span className="font-telemetry-md text-telemetry-md text-primary-container bg-surface-container-lowest px-2 py-0.5 tabular-nums">
                    {minGreenInterval} SEC
                  </span>
                </div>
                <input
                  id="minGreenSlider"
                  type="range"
                  min={10}
                  max={60}
                  value={minGreenInterval}
                  onChange={(e) => setMinGreenInterval(Number(e.target.value))}
                  className="w-full accent-primary-container bg-surface-container-lowest h-1.5 cursor-pointer"
                />
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                  <span>10s (Rapid)</span>
                  <span>Baseline: 24s</span>
                  <span>60s (Sustained)</span>
                </div>
              </div>

              {/* Slider 2: Max Green Extension */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label
                    className="font-label-caps text-label-caps text-on-surface"
                    htmlFor="maxGreenSlider"
                  >
                    MAXIMUM GREEN EXTENSION
                  </label>
                  <span className="font-telemetry-md text-telemetry-md text-primary-container bg-surface-container-lowest px-2 py-0.5 tabular-nums">
                    {maxGreenExtension} SEC
                  </span>
                </div>
                <input
                  id="maxGreenSlider"
                  type="range"
                  min={20}
                  max={90}
                  value={maxGreenExtension}
                  onChange={(e) => setMaxGreenExtension(Number(e.target.value))}
                  className="w-full accent-primary-container bg-surface-container-lowest h-1.5 cursor-pointer"
                />
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                  <span>20s</span>
                  <span>Cap: 45s</span>
                  <span>90s (Peak Hour)</span>
                </div>
              </div>

              <div className="h-px bg-surface-container-high my-1" />

              {/* Toggles Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                <div className="bg-surface-container-lowest p-space-sm flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-label-caps text-label-caps text-on-surface">
                      PEDESTRIAN PRIORITY
                    </span>
                    <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                      CROSSWALK DEMAND
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={togglePedestrianPriority}
                    className={`font-label-caps text-label-caps px-2 py-1 uppercase transition-opacity cursor-pointer ${
                      pedestrianPriority
                        ? 'bg-primary-container text-on-primary-container font-bold tracking-wider hover:opacity-90'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {pedestrianPriority ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>

                <div className="bg-surface-container-lowest p-space-sm flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-label-caps text-label-caps text-on-surface">
                      EMERGENCY PREEMPTION
                    </span>
                    <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                      SIREN/V2X BEACON
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={toggleEmergencyPreemption}
                    className={`font-label-caps text-label-caps px-2 py-1 uppercase transition-opacity cursor-pointer ${
                      emergencyPreemption
                        ? 'bg-primary-container text-on-primary-container font-bold tracking-wider'
                        : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {emergencyPreemption ? 'ARMED' : 'STANDBY'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* CRITICAL EMERGENCY OVERRIDE ACTIONS */}
          <div className="bg-surface-container-low p-space-md flex flex-col gap-space-sm shadow-xl">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-error flex items-center gap-1.5 font-bold">
                <span className="material-symbols-outlined text-[16px]">warning</span>
                DISPATCH INTERVENTION TRIGGER
              </span>
              <span className="font-label-caps text-label-caps text-on-surface-variant">
                OVERRIDE LOCKOUT: READY
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm mt-1">
              <button
                type="button"
                onClick={triggerAllRed}
                className="w-full bg-error-container hover:bg-error hover:text-on-error text-error p-space-sm flex items-center justify-center gap-2 font-label-caps text-label-caps uppercase font-bold transition-all shadow-[0_0_12px_rgba(147,0,10,0.3)] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">pan_tool</span>
                EMERGENCY ALL-RED
              </button>

              <button
                type="button"
                onClick={resumeAiControl}
                className="w-full bg-primary-container hover:bg-primary-fixed-dim text-on-primary-container p-space-sm flex items-center justify-center gap-2 font-label-caps text-label-caps uppercase font-bold transition-all shadow-[0_0_12px_rgba(0,255,65,0.25)] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                RESUME AI CONTROL
              </button>

              <button
                type="button"
                onClick={() => forcePhase('NS_GREEN')}
                className="w-full bg-surface-container-lowest hover:bg-surface-container text-on-surface p-space-sm flex items-center justify-between font-label-caps text-label-caps uppercase transition-colors cursor-pointer"
              >
                <span>FORCE N-S GREEN</span>
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                  north
                </span>
              </button>

              <button
                type="button"
                onClick={() => forcePhase('EW_GREEN')}
                className="w-full bg-surface-container-lowest hover:bg-surface-container text-on-surface p-space-sm flex items-center justify-between font-label-caps text-label-caps uppercase transition-colors cursor-pointer"
              >
                <span>FORCE E-W GREEN</span>
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                  east
                </span>
              </button>
            </div>
          </div>

          {/* STATUS LOG CONSOLE FEED */}
          <div className="bg-surface-container-lowest p-space-sm flex flex-col gap-2 font-telemetry-sm text-telemetry-sm">
            <div className="flex items-center justify-between text-on-surface-variant border-b border-surface-container pb-1">
              <span className="font-label-caps text-label-caps text-primary-container">
                // DISPATCH KERNEL LOG STREAM
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-primary-container animate-pulse" />
                LIVE BUFFER
              </span>
            </div>
            <div
              ref={kernelLogRef}
              className="flex flex-col gap-1 max-h-28 overflow-y-auto text-on-surface leading-tight font-telemetry-sm tabular-nums"
            >
              {kernelLogs.map((log) => {
                const cls =
                  log.tone === 'primary'
                    ? 'text-primary-container font-semibold'
                    : log.tone === 'secondary'
                    ? 'text-secondary font-semibold'
                    : log.tone === 'error'
                    ? 'text-error font-bold'
                    : log.tone === 'muted'
                    ? 'text-on-surface-variant'
                    : 'text-on-surface';
                return (
                  <div key={log.id} className={cls}>
                    {log.timestamp} &gt; {log.message}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
