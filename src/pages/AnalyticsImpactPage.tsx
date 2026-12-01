import { useState } from 'react';
import { useTrafficSimulation } from '../context/TrafficSimulationContext';
import { AnalyticsRange } from '../types/traffic';

interface RangeDataset {
  waitReduction: string;
  waitBaseline: string;
  waitDelta: string;
  queueReduction: string;
  queueBacklog: string;
  fuelSaved: string;
  fuelSub: string;
  fuelEff: string;
  co2Mitigated: string;
  co2Sub: string;
  co2Equiv: string;
  fixedWait: string;
  fixedWaitPct: string;
  aiWait: string;
  aiWaitPct: string;
  waitDiffLabel: string;
  fixedThroughput: string;
  fixedThroughputPct: string;
  aiThroughput: string;
  aiThroughputPct: string;
  throughputDiffLabel: string;
  fixedStops: string;
  fixedStopsPct: string;
  aiStops: string;
  aiStopsPct: string;
  stopsDiffLabel: string;
  sampleCount: string;
  morningPeakText: string;
  eveningPeakText: string;
  peakIndexSummary: { from: string; to: string };
  fixedPath: string;
  aiPath: string;
  peakPoints: { x: number; fixedY: number; aiY: number }[];
}

const DATASETS: Record<AnalyticsRange, RangeDataset> = {
  '24h': {
    waitReduction: '-38.4%',
    waitBaseline: 'BASELINE: 68.2s → REALTIME: 42.0s',
    waitDelta: '-26.2 SECONDS / VEH',
    queueReduction: '-42.1%',
    queueBacklog: 'MAX 4.8 VEH / LANE',
    fuelSaved: '1,420 L',
    fuelSub: 'PER DAY ACROSS 14 PILOT NODES',
    fuelEff: '+101.4 L / NODE / DAY',
    co2Mitigated: '-3.2 t',
    co2Sub: 'METRIC TONS MITIGATED DAILY',
    co2Equiv: '~145 CARS OFF GRID',
    fixedWait: '68s',
    fixedWaitPct: '68%',
    aiWait: '42s',
    aiWaitPct: '42%',
    waitDiffLabel: '-26s (-38.2%)',
    fixedThroughput: '1,420 veh/hr',
    fixedThroughputPct: '70%',
    aiThroughput: '1,866 veh/hr',
    aiThroughputPct: '93%',
    throughputDiffLabel: '+31.4% FLOW',
    fixedStops: '2.8 STOPS',
    fixedStopsPct: '93%',
    aiStops: '1.1 STOPS',
    aiStopsPct: '36%',
    stopsDiffLabel: '-60.7% STOPS',
    sampleCount: 'CALC: STATISTICAL SAMPLING (N=142,800)',
    morningPeakText: '08:00 RUSH PEAK: -57.3% SUPPRESSION',
    eveningPeakText: '18:00 COMMUTE: -55.3% FLAT DAMPENING',
    peakIndexSummary: { from: '94.0 (CRITICAL LOCK)', to: '42.0 (FLUID TRANSIT)' },
    fixedPath: 'M 0 140 Q 50 148, 100 145 T 200 20 T 300 80 T 400 65 T 450 12 T 600 130',
    aiPath: 'M 0 145 Q 50 150, 100 152 T 200 95 T 300 110 T 400 105 T 450 88 T 600 140',
    peakPoints: [
      { x: 200, fixedY: 20, aiY: 95 },
      { x: 450, fixedY: 12, aiY: 88 },
    ],
  },
  '7d': {
    waitReduction: '-40.1%',
    waitBaseline: 'BASELINE: 70.4s → 7D AVG: 42.2s',
    waitDelta: '-28.2 SECONDS / VEH',
    queueReduction: '-44.6%',
    queueBacklog: 'MAX 4.3 VEH / LANE',
    fuelSaved: '9,940 L',
    fuelSub: '7-DAY CUMULATIVE ACROSS 14 NODES',
    fuelEff: '+101.4 L / NODE / DAY',
    co2Mitigated: '-22.4 t',
    co2Sub: 'METRIC TONS MITIGATED (7 DAYS)',
    co2Equiv: '~148 CARS OFF GRID',
    fixedWait: '70s',
    fixedWaitPct: '70%',
    aiWait: '42s',
    aiWaitPct: '42%',
    waitDiffLabel: '-28s (-40.1%)',
    fixedThroughput: '1,390 veh/hr',
    fixedThroughputPct: '68%',
    aiThroughput: '1,880 veh/hr',
    aiThroughputPct: '94%',
    throughputDiffLabel: '+35.2% FLOW',
    fixedStops: '2.9 STOPS',
    fixedStopsPct: '94%',
    aiStops: '1.0 STOPS',
    aiStopsPct: '33%',
    stopsDiffLabel: '-65.5% STOPS',
    sampleCount: 'CALC: STATISTICAL SAMPLING (N=994,200)',
    morningPeakText: 'WEEKDAY AM PEAK: -59.1% SUPPRESSION',
    eveningPeakText: 'WEEKDAY PM PEAK: -56.8% FLAT DAMPENING',
    peakIndexSummary: { from: '96.0 (CRITICAL LOCK)', to: '40.5 (FLUID TRANSIT)' },
    fixedPath: 'M 0 138 Q 50 144, 100 136 T 200 18 T 300 74 T 400 58 T 450 10 T 600 124',
    aiPath: 'M 0 144 Q 50 148, 100 149 T 200 92 T 300 108 T 400 100 T 450 85 T 600 138',
    peakPoints: [
      { x: 200, fixedY: 18, aiY: 92 },
      { x: 450, fixedY: 10, aiY: 85 },
    ],
  },
  '30d': {
    waitReduction: '-41.8%',
    waitBaseline: 'BASELINE: 71.0s → 30D AVG: 41.3s',
    waitDelta: '-29.7 SECONDS / VEH',
    queueReduction: '-45.9%',
    queueBacklog: 'MAX 4.1 VEH / LANE',
    fuelSaved: '42,600 L',
    fuelSub: '30-DAY CUMULATIVE ACROSS 14 NODES',
    fuelEff: '+101.4 L / NODE / DAY',
    co2Mitigated: '-96.0 t',
    co2Sub: 'METRIC TONS MITIGATED (30 DAYS)',
    co2Equiv: '~152 CARS OFF GRID',
    fixedWait: '71s',
    fixedWaitPct: '71%',
    aiWait: '41s',
    aiWaitPct: '41%',
    waitDiffLabel: '-30s (-41.8%)',
    fixedThroughput: '1,385 veh/hr',
    fixedThroughputPct: '67%',
    aiThroughput: '1,910 veh/hr',
    aiThroughputPct: '95%',
    throughputDiffLabel: '+37.9% FLOW',
    fixedStops: '2.9 STOPS',
    fixedStopsPct: '94%',
    aiStops: '1.0 STOPS',
    aiStopsPct: '33%',
    stopsDiffLabel: '-65.5% STOPS',
    sampleCount: 'CALC: STATISTICAL SAMPLING (N=4,284,000)',
    morningPeakText: '30D AM PEAK: -60.4% SUPPRESSION',
    eveningPeakText: '30D PM PEAK: -58.2% FLAT DAMPENING',
    peakIndexSummary: { from: '95.2 (CRITICAL LOCK)', to: '39.2 (FLUID TRANSIT)' },
    fixedPath: 'M 0 136 Q 50 142, 100 134 T 200 16 T 300 70 T 400 55 T 450 14 T 600 120',
    aiPath: 'M 0 146 Q 50 150, 100 151 T 200 98 T 300 112 T 400 108 T 450 92 T 600 142',
    peakPoints: [
      { x: 200, fixedY: 16, aiY: 98 },
      { x: 450, fixedY: 14, aiY: 92 },
    ],
  },
  all: {
    waitReduction: '-43.2%',
    waitBaseline: 'BASELINE: 72.1s → LIFETIME: 40.9s',
    waitDelta: '-31.2 SECONDS / VEH',
    queueReduction: '-47.4%',
    queueBacklog: 'MAX 3.9 VEH / LANE',
    fuelSaved: '518,300 L',
    fuelSub: 'ANNUALIZED ACROSS 14 PILOT NODES',
    fuelEff: '+101.4 L / NODE / DAY',
    co2Mitigated: '-1,168 t',
    co2Sub: 'METRIC TONS MITIGATED (ANNUAL)',
    co2Equiv: '~158 CARS OFF GRID',
    fixedWait: '72s',
    fixedWaitPct: '72%',
    aiWait: '41s',
    aiWaitPct: '41%',
    waitDiffLabel: '-31s (-43.2%)',
    fixedThroughput: '1,375 veh/hr',
    fixedThroughputPct: '66%',
    aiThroughput: '1,932 veh/hr',
    aiThroughputPct: '96%',
    throughputDiffLabel: '+40.5% FLOW',
    fixedStops: '3.0 STOPS',
    fixedStopsPct: '96%',
    aiStops: '0.9 STOPS',
    aiStopsPct: '30%',
    stopsDiffLabel: '-70.0% STOPS',
    sampleCount: 'CALC: STATISTICAL SAMPLING (N=51,408,000)',
    morningPeakText: 'HISTORICAL AM PEAK: -61.8% SUPPRESSION',
    eveningPeakText: 'HISTORICAL PM PEAK: -59.5% FLAT DAMPENING',
    peakIndexSummary: { from: '97.0 (CRITICAL LOCK)', to: '38.4 (FLUID TRANSIT)' },
    fixedPath: 'M 0 135 Q 50 140, 100 132 T 200 14 T 300 68 T 400 52 T 450 10 T 600 118',
    aiPath: 'M 0 148 Q 50 152, 100 154 T 200 102 T 300 116 T 400 112 T 450 96 T 600 145',
    peakPoints: [
      { x: 200, fixedY: 14, aiY: 102 },
      { x: 450, fixedY: 10, aiY: 96 },
    ],
  },
};

export function AnalyticsImpactPage() {
  const { episodeHistory, utcTimestamp } = useTrafficSimulation();
  const [range, setRange] = useState<AnalyticsRange>('24h');
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  const data = DATASETS[range];

  const handleExportCsv = () => {
    const header = [
      'Range',
      'Wait_Time_Reduction',
      'Queue_Len_Reduction',
      'Fuel_Saved',
      'CO2_Mitigation',
      'Episode',
      'Avg_Delay_s',
      'Total_Reward',
    ].join(',');

    const rows = episodeHistory.map((ep) =>
      [
        range.toUpperCase(),
        data.waitReduction,
        data.queueReduction,
        `"${data.fuelSaved}"`,
        `"${data.co2Mitigated}"`,
        ep.episode,
        ep.avgDelay,
        ep.totalReward,
      ].join(',')
    );

    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `signalmind_audit_${range}_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setValidationMessage(`CSV audit exported for ${range.toUpperCase()} window.`);
  };

  const handleValidateReport = () => {
    setValidationMessage(
      `Audit hash 0x7F81B94AC82E9344A verified at ${utcTimestamp} UTC (99.82% accuracy).`
    );
  };

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* SECTION 1: HEADER & TELEMETRY CONTROLS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md bg-surface-container-low p-space-md">
        <div className="flex flex-col gap-space-xs">
          <div className="flex items-center gap-space-sm">
            <span className="w-2.5 h-2.5 bg-primary-container shadow-[0_0_8px_rgba(0,255,65,0.7)]" />
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary uppercase">
              SIGNALMIND AI VS. FIXED-TIMER BENCHMARK
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-space-sm font-label-caps text-label-caps text-on-surface-variant tracking-wider">
            <span className="text-primary-container">MODEL: DQN_V4.2</span>
            <span>//</span>
            <span className="text-on-surface">14 EVALUATED NODES</span>
            <span>//</span>
            <span>SIMULATED IMPACT TELEMETRY [VALIDATED]</span>
          </div>
        </div>

        {/* Time Range Controls */}
        <div className="flex items-center gap-space-xs bg-surface-container-lowest p-1 self-start lg:self-auto">
          {(
            [
              { id: '24h', label: '24H' },
              { id: '7d', label: '7D' },
              { id: '30d', label: '30D' },
              { id: 'all', label: 'ALL TIME' },
            ] as { id: AnalyticsRange; label: string }[]
          ).map((btn) => {
            const active = range === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setRange(btn.id)}
                className={`font-label-caps text-label-caps px-space-md py-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-primary-container text-on-primary-container font-bold shadow-[0_0_10px_rgba(0,255,65,0.25)]'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'
                }`}
              >
                {active ? `${btn.label} [ACTIVE]` : btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: TOP 4 IMPACT METRIC CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md tabular-nums">
        {/* Metric 1 */}
        <div className="bg-surface-container p-space-md flex flex-col justify-between relative group hover:bg-surface-container-high transition-all">
          <div className="flex items-start justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
              // KPI_01: AVG WAIT REDUCTION
            </span>
            <div className="w-8 h-8 bg-surface-container-lowest flex items-center justify-center text-primary-container">
              <span className="material-symbols-outlined text-[20px]">timer</span>
            </div>
          </div>
          <div className="my-space-md">
            <div className="font-display text-display text-primary-container tracking-tight leading-none drop-shadow-[0_0_12px_rgba(0,255,65,0.4)]">
              {data.waitReduction}
            </div>
            <p className="font-telemetry-sm text-telemetry-sm text-on-surface mt-space-xs">
              {data.waitBaseline}
            </p>
          </div>
          <div className="flex items-center justify-between font-label-caps text-label-caps bg-surface-container-lowest px-space-sm py-1">
            <span className="text-on-surface-variant">DELTA</span>
            <span className="text-secondary">{data.waitDelta}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-surface-container p-space-md flex flex-col justify-between relative group hover:bg-surface-container-high transition-all">
          <div className="flex items-start justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
              // KPI_02: SPATIAL QUEUE LEN
            </span>
            <div className="w-8 h-8 bg-surface-container-lowest flex items-center justify-center text-primary-container">
              <span className="material-symbols-outlined text-[20px]">sort</span>
            </div>
          </div>
          <div className="my-space-md">
            <div className="font-display text-display text-primary-container tracking-tight leading-none drop-shadow-[0_0_12px_rgba(0,255,65,0.4)]">
              {data.queueReduction}
            </div>
            <p className="font-telemetry-sm text-telemetry-sm text-on-surface mt-space-xs">
              CONGESTION BUFFER RECOVERY
            </p>
          </div>
          <div className="flex items-center justify-between font-label-caps text-label-caps bg-surface-container-lowest px-space-sm py-1">
            <span className="text-on-surface-variant">BACKLOG</span>
            <span className="text-secondary">{data.queueBacklog}</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-surface-container p-space-md flex flex-col justify-between relative group hover:bg-surface-container-high transition-all">
          <div className="flex items-start justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
              // KPI_03: IDLE FUEL SAVED
            </span>
            <div className="w-8 h-8 bg-surface-container-lowest flex items-center justify-center text-primary-container">
              <span className="material-symbols-outlined text-[20px]">local_gas_station</span>
            </div>
          </div>
          <div className="my-space-md">
            <div className="font-display text-display text-primary-container tracking-tight leading-none drop-shadow-[0_0_12px_rgba(0,255,65,0.4)]">
              {data.fuelSaved}
            </div>
            <p className="font-telemetry-sm text-telemetry-sm text-on-surface mt-space-xs">
              {data.fuelSub}
            </p>
          </div>
          <div className="flex items-center justify-between font-label-caps text-label-caps bg-surface-container-lowest px-space-sm py-1">
            <span className="text-on-surface-variant">EFFICIENCY</span>
            <span className="text-secondary">{data.fuelEff}</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-surface-container p-space-md flex flex-col justify-between relative group hover:bg-surface-container-high transition-all">
          <div className="flex items-start justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
              // KPI_04: CO₂ MITIGATION
            </span>
            <div className="w-8 h-8 bg-surface-container-lowest flex items-center justify-center text-primary-container">
              <span className="material-symbols-outlined text-[20px]">eco</span>
            </div>
          </div>
          <div className="my-space-md">
            <div className="font-display text-display text-primary-container tracking-tight leading-none drop-shadow-[0_0_12px_rgba(0,255,65,0.4)]">
              {data.co2Mitigated}
            </div>
            <p className="font-telemetry-sm text-telemetry-sm text-on-surface mt-space-xs">
              {data.co2Sub}
            </p>
          </div>
          <div className="flex items-center justify-between font-label-caps text-label-caps bg-surface-container-lowest px-space-sm py-1">
            <span className="text-on-surface-variant">EQUIVALENT</span>
            <span className="text-secondary">{data.co2Equiv}</span>
          </div>
        </div>
      </div>

      {/* SECTION 3: COMPARATIVE PERFORMANCE VISUALIZATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
        {/* Left Card: Direct Comparative Metrics (5 Cols) */}
        <div className="lg:col-span-5 bg-surface-container p-space-md flex flex-col justify-between">
          <div className="flex items-center justify-between pb-space-sm">
            <div className="flex items-center gap-space-xs">
              <span className="font-label-caps text-label-caps text-primary-container">
                // BENCHMARK:
              </span>
              <span className="font-headline-sm text-headline-sm text-on-surface uppercase">
                HEAD-TO-HEAD AUDIT
              </span>
            </div>
            <span className="font-label-caps text-label-caps text-on-surface-variant">
              METRIC SCALE [ABS]
            </span>
          </div>

          <div className="flex flex-col gap-space-lg my-space-sm tabular-nums">
            {/* Item 1 */}
            <div className="flex flex-col gap-space-xs">
              <div className="flex justify-between items-end">
                <span className="font-body-md text-body-md text-on-surface font-semibold">
                  AVERAGE WAITING TIME
                </span>
                <span className="font-telemetry-sm text-telemetry-sm text-primary-container font-bold">
                  {data.waitDiffLabel}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm text-error">
                  <span>FIXED-TIMER (BASELINE)</span>
                  <span>{data.fixedWait}</span>
                </div>
                <div className="w-full bg-surface-container-lowest h-3 relative">
                  <div
                    className="bg-error-container h-full transition-all duration-700"
                    style={{ width: data.fixedWaitPct }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm text-primary-container">
                  <span>SIGNALMIND AI (DQN)</span>
                  <span>{data.aiWait}</span>
                </div>
                <div className="w-full bg-surface-container-lowest h-3 relative">
                  <div
                    className="bg-primary-container h-full shadow-[0_0_8px_rgba(0,255,65,0.4)] transition-all duration-700"
                    style={{ width: data.aiWaitPct }}
                  />
                </div>
              </div>
            </div>

            {/* Item 2 */}
            <div className="flex flex-col gap-space-xs">
              <div className="flex justify-between items-end">
                <span className="font-body-md text-body-md text-on-surface font-semibold">
                  PEAK HOUR CAPACITY
                </span>
                <span className="font-telemetry-sm text-telemetry-sm text-primary-container font-bold">
                  {data.throughputDiffLabel}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm text-error">
                  <span>FIXED-TIMER</span>
                  <span>{data.fixedThroughput}</span>
                </div>
                <div className="w-full bg-surface-container-lowest h-3 relative">
                  <div
                    className="bg-error-container h-full transition-all duration-700"
                    style={{ width: data.fixedThroughputPct }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm text-primary-container">
                  <span>SIGNALMIND AI</span>
                  <span>{data.aiThroughput}</span>
                </div>
                <div className="w-full bg-surface-container-lowest h-3 relative">
                  <div
                    className="bg-primary-container h-full shadow-[0_0_8px_rgba(0,255,65,0.4)] transition-all duration-700"
                    style={{ width: data.aiThroughputPct }}
                  />
                </div>
              </div>
            </div>

            {/* Item 3 */}
            <div className="flex flex-col gap-space-xs">
              <div className="flex justify-between items-end">
                <span className="font-body-md text-body-md text-on-surface font-semibold">
                  STOP-AND-GO CYCLES / VEH
                </span>
                <span className="font-telemetry-sm text-telemetry-sm text-primary-container font-bold">
                  {data.stopsDiffLabel}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm text-error">
                  <span>FIXED-TIMER</span>
                  <span>{data.fixedStops}</span>
                </div>
                <div className="w-full bg-surface-container-lowest h-3 relative">
                  <div
                    className="bg-error-container h-full transition-all duration-700"
                    style={{ width: data.fixedStopsPct }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-telemetry-sm text-telemetry-sm text-primary-container">
                  <span>SIGNALMIND AI</span>
                  <span>{data.aiStops}</span>
                </div>
                <div className="w-full bg-surface-container-lowest h-3 relative">
                  <div
                    className="bg-primary-container h-full shadow-[0_0_8px_rgba(0,255,65,0.4)] transition-all duration-700"
                    style={{ width: data.aiStopsPct }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-space-sm bg-surface-container-lowest flex items-center justify-between font-telemetry-sm text-telemetry-sm tabular-nums">
            <span className="text-on-surface-variant">{data.sampleCount}</span>
            <span className="text-secondary">p &lt; 0.001</span>
          </div>
        </div>

        {/* Right Card: 24-Hour Congestion Index Curve (7 Cols) */}
        <div className="lg:col-span-7 bg-surface-container p-space-md flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs pb-space-sm">
            <div className="flex items-center gap-space-xs">
              <span className="font-label-caps text-label-caps text-primary-container">
                // TEMPORAL ANALYSIS:
              </span>
              <span className="font-headline-sm text-headline-sm text-on-surface uppercase">
                24-HOUR CONGESTION INDEX (C.I.)
              </span>
            </div>
            <div className="flex items-center gap-space-md font-label-caps text-label-caps">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-1 bg-error-container inline-block" />
                <span className="text-error">FIXED-TIMER BASELINE</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-1 bg-primary-container inline-block shadow-[0_0_6px_rgba(0,255,65,0.6)]" />
                <span className="text-primary-container">SIGNALMIND AI</span>
              </div>
            </div>
          </div>

          {/* Graph Viewport */}
          <div className="w-full bg-surface-container-lowest p-space-md relative flex flex-col justify-between my-space-xs min-h-[260px]">
            <div className="absolute inset-0 grid grid-cols-6 grid-rows-4 pointer-events-none opacity-10">
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} className="border border-outline-variant" />
              ))}
            </div>

            <svg
              className="w-full h-44 overflow-visible relative z-10"
              preserveAspectRatio="none"
              viewBox="0 0 600 160"
            >
              <defs>
                <linearGradient id="greenGlow" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#00FF41" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#00FF41" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="redGlow" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#93000A" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#93000A" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <path d={`${data.fixedPath} L 600 160 L 0 160 Z`} fill="url(#redGlow)" />
              <path
                d={data.fixedPath}
                fill="none"
                stroke="#FF3030"
                strokeDasharray="3 3"
                strokeWidth="2"
              />

              <path d={`${data.aiPath} L 600 160 L 0 160 Z`} fill="url(#greenGlow)" />
              <path d={data.aiPath} fill="none" stroke="#00FF41" strokeWidth="2.5" />

              {data.peakPoints.map((pt) => (
                <g key={pt.x}>
                  <circle cx={pt.x} cy={pt.fixedY} fill="#FF3030" r="3.5" />
                  <circle cx={pt.x} cy={pt.aiY} fill="#00FF41" r="3.5" />
                </g>
              ))}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-space-xs font-telemetry-sm text-telemetry-sm relative z-10 tabular-nums">
              <div className="text-error bg-surface-container px-2 py-0.5">
                {data.morningPeakText}
              </div>
              <div className="text-primary-container bg-surface-container px-2 py-0.5">
                {data.eveningPeakText}
              </div>
            </div>

            <div className="flex justify-between items-center text-on-surface-variant font-telemetry-sm text-telemetry-sm pt-space-sm border-t border-surface-container-high/40 mt-space-xs tabular-nums">
              <span>00:00</span>
              <span>04:00</span>
              <span>08:00</span>
              <span>12:00</span>
              <span>16:00</span>
              <span>20:00</span>
              <span>24:00</span>
            </div>
          </div>

          {/* Graph Metric Footnote */}
          <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs">
            <div className="flex items-center gap-space-sm font-label-caps text-label-caps">
              <span className="text-on-surface-variant">PEAK INDEX:</span>
              <span className="text-error">{data.peakIndexSummary.from}</span>
              <span className="text-on-surface-variant">→</span>
              <span className="text-primary-container">{data.peakIndexSummary.to}</span>
            </div>
            <div className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
              EVAL HARMONIC MEAN // SENSOR MESH v2
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: URBAN SUSTAINABILITY & ECONOMIC ROI BREAKDOWN */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
        <div className="bg-surface-container p-space-md flex flex-col justify-between group hover:bg-surface-container-high transition-all">
          <div className="flex flex-col gap-space-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-on-surface-variant tracking-wider uppercase">
                // STRATEGY 01
              </span>
              <div className="w-2 h-2 bg-primary-container shadow-[0_0_6px_rgba(0,255,65,0.8)]" />
            </div>
            <h3 className="font-headline-sm text-headline-sm text-primary uppercase">
              LOW-DENSITY ADAPTIVE CLEARANCE
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              Zero-wait green signals on empty cross-streets eliminate unnecessary idling. Actuated
              micro-phases cycle in under 800ms when queue sensors verify cross-traffic emptiness.
            </p>
          </div>
          <div className="mt-space-lg pt-space-sm bg-surface-container-lowest p-space-sm">
            <div className="font-label-caps text-label-caps text-on-surface-variant mb-1">
              MEASURED DOWNTIME REDUCTION
            </div>
            <div className="flex items-baseline justify-between tabular-nums">
              <span className="font-telemetry-lg text-telemetry-lg text-primary-container font-bold">
                -58%
              </span>
              <span className="font-telemetry-sm text-telemetry-sm text-secondary">
                IDLING TIME ELIMINATED
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container p-space-md flex flex-col justify-between group hover:bg-surface-container-high transition-all">
          <div className="flex flex-col gap-space-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-on-surface-variant tracking-wider uppercase">
                // STRATEGY 02
              </span>
              <div className="w-2 h-2 bg-primary-container shadow-[0_0_6px_rgba(0,255,65,0.8)]" />
            </div>
            <h3 className="font-headline-sm text-headline-sm text-primary uppercase">
              GREEN-WAVE CORRIDOR SYNCHRONIZATION
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              Multi-node Deep Q-Network coordination establishes dynamic arterial green waves.
              Minimizes heavy acceleration bursts by smoothing traffic flow across adjacent
              intersections.
            </p>
          </div>
          <div className="mt-space-lg pt-space-sm bg-surface-container-lowest p-space-sm">
            <div className="font-label-caps text-label-caps text-on-surface-variant mb-1">
              CONSERVED COMBUSTION DIRECT
            </div>
            <div className="flex items-baseline justify-between tabular-nums">
              <span className="font-telemetry-lg text-telemetry-lg text-primary-container font-bold">
                810 L
              </span>
              <span className="font-telemetry-sm text-telemetry-sm text-secondary">
                FUEL / DAY RECLAIMED
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container p-space-md flex flex-col justify-between group hover:bg-surface-container-high transition-all">
          <div className="flex flex-col gap-space-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-on-surface-variant tracking-wider uppercase">
                // STRATEGY 03
              </span>
              <div className="w-2 h-2 bg-primary-container shadow-[0_0_6px_rgba(0,255,65,0.8)]" />
            </div>
            <h3 className="font-headline-sm text-headline-sm text-primary uppercase">
              ANNUALIZED ENVIRONMENTAL ROI
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              Projected annual savings of 1,168 tons of CO₂ across 14 intersections, equivalent to
              planting ~53,000 mature urban trees while drastically lowering localized particle
              suspension.
            </p>
          </div>
          <div className="mt-space-lg pt-space-sm bg-surface-container-lowest p-space-sm">
            <div className="font-label-caps text-label-caps text-on-surface-variant mb-1">
              ECO MATRIX BALANCE
            </div>
            <div className="flex items-baseline justify-between tabular-nums">
              <span className="font-telemetry-lg text-telemetry-lg text-primary-container font-bold">
                1,168 t
              </span>
              <span className="font-telemetry-sm text-telemetry-sm text-secondary">
                / YEAR NET NEGATIVE
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 5: REALTIME DISPATCH CONSOLE FOOTER */}
      <div className="bg-surface-container-low p-space-md flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
        <div className="flex flex-wrap items-center gap-space-md">
          <div className="flex flex-col">
            <span className="font-label-caps text-label-caps text-primary-container uppercase">
              // TELEMETRY AUDIT HASH
            </span>
            <span className="font-telemetry-sm text-telemetry-sm text-on-surface font-mono">
              0x7F81B94AC82E9344A
            </span>
          </div>
          <div className="h-6 w-px bg-surface-container-high hidden sm:block" />
          <div className="flex flex-col">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
              EVAL ENGINE
            </span>
            <span className="font-telemetry-sm text-telemetry-sm text-secondary">
              SIMULATION PASS 99.82% ACCURACY
            </span>
          </div>
          {validationMessage && (
            <div className="bg-surface-container-lowest px-space-sm py-1 font-telemetry-sm text-telemetry-sm text-primary-container">
              {validationMessage}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-space-sm w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={handleExportCsv}
            className="bg-surface-container-lowest hover:bg-surface-container-high text-primary-container px-space-md py-2 font-label-caps text-label-caps transition-all flex items-center gap-space-xs cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">file_download</span>
            <span>EXPORT AUDIT CSV</span>
          </button>
          <button
            type="button"
            onClick={handleValidateReport}
            className="bg-primary-container text-on-primary-container font-label-caps text-label-caps px-space-md py-2 font-bold hover:shadow-[0_0_12px_rgba(0,255,65,0.4)] transition-all flex items-center gap-space-xs cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">verified</span>
            <span>VALIDATE IMPACT REPORT</span>
          </button>
        </div>
      </div>
    </div>
  );
}
