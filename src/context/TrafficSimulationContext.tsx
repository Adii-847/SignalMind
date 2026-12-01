import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertItem,
  ControlMode,
  CorridorId,
  CorridorTelemetry,
  EpisodeRecord,
  LogEntry,
  RoutePath,
  SignalPhase,
} from '../types/traffic';

interface AiDecisionState {
  observation: string;
  analysis: string;
  decisionTitle: string;
  rationale: string;
  recommendedAction: 'KEEP' | 'EXTEND' | 'SWITCH';
  extensionSeconds: number;
  confidence: number;
  qValues: [number, number, number]; // [KEEP, EXTEND, SWITCH]
}

interface TrafficSimulationContextValue {
  activeRoute: RoutePath;
  setActiveRoute: (route: RoutePath) => void;
  utcTimestamp: string;
  controlMode: ControlMode;
  setControlMode: (mode: ControlMode) => void;
  activePhase: SignalPhase;
  remainingSeconds: number;
  cycleNumber: number;
  minGreenInterval: number;
  setMinGreenInterval: (val: number) => void;
  maxGreenExtension: number;
  setMaxGreenExtension: (val: number) => void;
  pedestrianPriority: boolean;
  togglePedestrianPriority: () => void;
  emergencyPreemption: boolean;
  toggleEmergencyPreemption: () => void;
  corridors: Record<CorridorId, CorridorTelemetry>;
  totalVehicles: number;
  totalQueuedVehicles: number;
  avgWaitTime: number;
  avgDensity: number;
  flowRatePcu: number;
  aiDecision: AiDecisionState;
  actionConfirmedTick: number | null;
  confirmAiAction: () => void;
  triggerAllRed: () => void;
  resumeAiControl: () => void;
  forcePhase: (phase: 'NS_GREEN' | 'EW_GREEN') => void;
  activityLogs: LogEntry[];
  kernelLogs: LogEntry[];
  // AI Agent training state
  isTrainingRunning: boolean;
  startTraining: () => void;
  pauseTraining: () => void;
  resetTraining: () => void;
  currentEpisode: number;
  agentTick: number;
  avgReward: number;
  epsilon: number;
  bellmanLoss: number;
  replayBufferUsed: number;
  activePipelineStage: number;
  episodeHistory: EpisodeRecord[];
  // Alerts
  alerts: AlertItem[];
  acknowledgeAlert: (id: string) => void;
  acknowledgeAllAlerts: () => void;
}

const INITIAL_CORRIDORS: Record<CorridorId, CorridorTelemetry> = {
  north: {
    id: 'north',
    label: 'NORTH CORRIDOR',
    approachId: 'ARM_01_N',
    vehicles: 42,
    queue: 18,
    waitTime: 48,
    density: 75,
    flowSpeed: 28,
    inflow: 42,
  },
  south: {
    id: 'south',
    label: 'SOUTH CORRIDOR',
    approachId: 'ARM_03_S',
    vehicles: 15,
    queue: 5,
    waitTime: 20,
    density: 30,
    flowSpeed: 40,
    inflow: 15,
  },
  east: {
    id: 'east',
    label: 'EAST CORRIDOR',
    approachId: 'ARM_02_E',
    vehicles: 65,
    queue: 27,
    waitTime: 75,
    density: 90,
    flowSpeed: 18,
    inflow: 65,
  },
  west: {
    id: 'west',
    label: 'WEST CORRIDOR',
    approachId: 'ARM_04_W',
    vehicles: 28,
    queue: 10,
    waitTime: 32,
    density: 45,
    flowSpeed: 45,
    inflow: 28,
  },
};

const INITIAL_ACTIVITY_LOGS: LogEntry[] = [
  {
    id: 'act-1',
    timestamp: '22:10:01',
    message: 'Vehicle detection completed across 8 sensor lanes.',
    tone: 'default',
  },
  {
    id: 'act-2',
    timestamp: '22:10:02',
    message: 'Traffic density matrix calculated: ',
    highlight: '[N:0.75, S:0.30, E:0.90, W:0.45]',
    tone: 'secondary',
  },
  {
    id: 'act-3',
    timestamp: '22:10:03',
    message: 'State vector s_t encoded (dim=16).',
    tone: 'default',
  },
  {
    id: 'act-4',
    timestamp: '22:10:04',
    message: 'DQN forward pass executed: Q-values evaluated across 4 actions.',
    tone: 'default',
  },
  {
    id: 'act-5',
    timestamp: '22:10:05',
    message: 'Optimal action selected: EXTEND_EW_GREEN (Q=+18.42).',
    tone: 'primary',
  },
  {
    id: 'act-6',
    timestamp: '22:10:05',
    message: 'Actuator dispatched: Signal phase extended +15s.',
    tone: 'default',
  },
  {
    id: 'act-7',
    timestamp: '22:10:06',
    message: 'Monitoring vehicle clearance in East-West corridor...',
    tone: 'secondary',
  },
  {
    id: 'act-8',
    timestamp: '22:10:08',
    message: 'Telemetry packet sync confirmed via UDP_NODE_4182.',
    tone: 'default',
  },
  {
    id: 'act-9',
    timestamp: '22:10:10',
    message: 'East corridor discharge rate: 1.8 veh/sec (discharging).',
    tone: 'default',
  },
];

const INITIAL_KERNEL_LOGS: LogEntry[] = [
  {
    id: 'ker-1',
    timestamp: '14:38:02.11',
    message: 'ACTUATOR_INIT: Sync pulse locked to Node 4182.',
    tone: 'muted',
  },
  {
    id: 'ker-2',
    timestamp: '14:38:05.48',
    message: 'AI_ADAPTIVE_ACTIVE: Optimizing E-W Corridor. Next scheduled evaluation in 4.2s.',
    tone: 'primary',
  },
  {
    id: 'ker-3',
    timestamp: '14:38:07.90',
    message: 'DETECT_STREAM: Approach North density surge (+4 veh). Threshold stable.',
    tone: 'default',
  },
  {
    id: 'ker-4',
    timestamp: '14:38:09.10',
    message: 'QUEUE_ESTIMATE: E-W throughput clearance rate nominal at 44 km/h.',
    tone: 'secondary',
  },
];

const INITIAL_EPISODES: EpisodeRecord[] = [
  {
    episode: 1250,
    duration: 3600,
    vehiclesProcessed: 4812,
    meanQueue: 8.4,
    avgDelay: 14.2,
    totalReward: 142.8,
    bellmanLoss: 0.0034,
    status: 'CONVERGED',
  },
  {
    episode: 1249,
    duration: 3600,
    vehiclesProcessed: 4790,
    meanQueue: 9.1,
    avgDelay: 15.0,
    totalReward: 139.1,
    bellmanLoss: 0.0038,
    status: 'NOMINAL',
  },
  {
    episode: 1248,
    duration: 3600,
    vehiclesProcessed: 4650,
    meanQueue: 9.8,
    avgDelay: 16.3,
    totalReward: 135.4,
    bellmanLoss: 0.0041,
    status: 'NOMINAL',
  },
  {
    episode: 1000,
    duration: 3600,
    vehiclesProcessed: 4120,
    meanQueue: 18.6,
    avgDelay: 28.4,
    totalReward: 84.2,
    bellmanLoss: 0.012,
    status: 'TRAINING',
  },
  {
    episode: 500,
    duration: 3600,
    vehiclesProcessed: 3400,
    meanQueue: 32.1,
    avgDelay: 46.8,
    totalReward: 12.0,
    bellmanLoss: 0.045,
    status: 'TRAINING',
  },
];

const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'alert-east-congestion',
    title: 'CRITICAL CONGESTION: EAST CORRIDOR',
    detail: 'Queue depth at 27 vehicles (90% density). DQN extending EW green phase.',
    severity: 'critical',
    timestamp: '14:38:04 UTC',
    acknowledged: false,
  },
  {
    id: 'alert-north-surge',
    title: 'NORTHBOUND INFLOW SURGE',
    detail: 'Approach ARM_01_N density at 75%. Evaluating cross-phase transfer.',
    severity: 'warning',
    timestamp: '14:37:52 UTC',
    acknowledged: false,
  },
];

function formatUtcNow(): string {
  const now = new Date();
  const iso = now.toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 23)}`;
}

function formatTimeShort(): string {
  return new Date().toISOString().slice(11, 19);
}

function formatTimeKernel(): string {
  return new Date().toISOString().slice(11, 22);
}

const TrafficSimulationContext = createContext<TrafficSimulationContextValue | null>(null);

export function TrafficSimulationProvider({ children }: { children: React.ReactNode }) {
  const [activeRoute, setActiveRoute] = useState<RoutePath>('live-monitoring');
  const [utcTimestamp, setUtcTimestamp] = useState<string>(() => formatUtcNow());
  const [controlMode, setControlModeState] = useState<ControlMode>('ai');
  const [activePhase, setActivePhase] = useState<SignalPhase>('EW_GREEN');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(15);
  const [cycleNumber, setCycleNumber] = useState<number>(189);
  const [minGreenInterval, setMinGreenIntervalState] = useState<number>(24);
  const [maxGreenExtension, setMaxGreenExtensionState] = useState<number>(45);
  const [pedestrianPriority, setPedestrianPriority] = useState<boolean>(true);
  const [emergencyPreemption, setEmergencyPreemption] = useState<boolean>(false);
  const [corridors, setCorridors] = useState<Record<CorridorId, CorridorTelemetry>>(INITIAL_CORRIDORS);
  const [activityLogs, setActivityLogs] = useState<LogEntry[]>(INITIAL_ACTIVITY_LOGS);
  const [kernelLogs, setKernelLogs] = useState<LogEntry[]>(INITIAL_KERNEL_LOGS);
  const [actionConfirmedTick, setActionConfirmedTick] = useState<number | null>(null);

  // AI Agent training state
  const [isTrainingRunning, setIsTrainingRunning] = useState<boolean>(true);
  const [currentEpisode, setCurrentEpisode] = useState<number>(1250);
  const [agentTick, setAgentTick] = useState<number>(884912);
  const [avgReward, setAvgReward] = useState<number>(142.8);
  const [epsilon, setEpsilon] = useState<number>(0.08);
  const [bellmanLoss, setBellmanLoss] = useState<number>(0.0034);
  const [replayBufferUsed, setReplayBufferUsed] = useState<number>(84210);
  const [activePipelineStage, setActivePipelineStage] = useState<number>(2);
  const [episodeHistory, setEpisodeHistory] = useState<EpisodeRecord[]>(INITIAL_EPISODES);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);

  const phaseRef = useRef(activePhase);
  phaseRef.current = activePhase;
  const modeRef = useRef(controlMode);
  modeRef.current = controlMode;
  const corridorsRef = useRef(corridors);
  corridorsRef.current = corridors;
  const minGreenRef = useRef(minGreenInterval);
  minGreenRef.current = minGreenInterval;
  const maxGreenRef = useRef(maxGreenExtension);
  maxGreenRef.current = maxGreenExtension;

  const pushActivityLog = useCallback(
    (message: string, tone: LogEntry['tone'] = 'default', highlight?: string) => {
      setActivityLogs((prev) => [
        ...prev.slice(-28),
        {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: formatTimeShort(),
          message,
          highlight,
          tone,
        },
      ]);
    },
    []
  );

  const pushKernelLog = useCallback((message: string, tone: LogEntry['tone'] = 'default') => {
    setKernelLogs((prev) => [
      ...prev.slice(-24),
      {
        id: `ker-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatTimeKernel(),
        message,
        tone,
      },
    ]);
  }, []);

  // Live UTC clock + cognitive pipeline tick
  useEffect(() => {
    const fastTimer = setInterval(() => {
      setUtcTimestamp(formatUtcNow());
      setActivePipelineStage((prev) => (prev + 1) % 5);
      setAgentTick((prev) => prev + (isTrainingRunning ? 4 : 1));
    }, 500);
    return () => clearInterval(fastTimer);
  }, [isTrainingRunning]);

  // Main 1-second traffic intersection simulation loop
  useEffect(() => {
    const simTimer = setInterval(() => {
      // Update countdown
      setRemainingSeconds((prev) => {
        if (prev > 1) {
          return prev - 1;
        }

        const currentPhase = phaseRef.current;
        const mode = modeRef.current;
        const c = corridorsRef.current;

        if (currentPhase === 'ALL_RED') {
          return 0;
        }

        if (mode === 'manual') {
          // In manual hold, recycle timer smoothly while holding phase
          return minGreenRef.current;
        }

        if (mode === 'fixed') {
          const nextPhase: SignalPhase = currentPhase === 'EW_GREEN' ? 'NS_GREEN' : 'EW_GREEN';
          setActivePhase(nextPhase);
          setCycleNumber((n) => n + 1);
          pushActivityLog(
            `Fixed-timer statutory cycle expired. Switched to ${nextPhase}.`,
            'secondary'
          );
          pushKernelLog(`PHASE_SHIFT: Fixed timer transitioning to ${nextPhase}.`, 'secondary');
          return 30;
        }

        // AI Adaptive Mode logic
        const ewPressure = c.east.density + c.west.density;
        const nsPressure = c.north.density + c.south.density;

        if (currentPhase === 'EW_GREEN' && ewPressure > nsPressure + 10) {
          const ext = Math.min(15, Math.max(10, Math.round(maxGreenRef.current / 3)));
          pushActivityLog(
            `DQN cycle recycled. Signal holding EW_GREEN (+${ext}s) for bottleneck clearance.`,
            'primary'
          );
          pushKernelLog(
            `AI_ADAPTIVE_ACTIVE: Extending EW_GREEN +${ext}s (East density ${c.east.density}%).`,
            'primary'
          );
          return ext;
        }

        if (currentPhase === 'NS_GREEN' && nsPressure > ewPressure + 10) {
          const ext = Math.min(15, Math.max(10, Math.round(maxGreenRef.current / 3)));
          pushActivityLog(
            `DQN cycle recycled. Signal holding NS_GREEN (+${ext}s) for North-South discharge.`,
            'primary'
          );
          pushKernelLog(
            `AI_ADAPTIVE_ACTIVE: Extending NS_GREEN +${ext}s (North density ${c.north.density}%).`,
            'primary'
          );
          return ext;
        }

        const nextPhase: SignalPhase = currentPhase === 'EW_GREEN' ? 'NS_GREEN' : 'EW_GREEN';
        const nextDuration = Math.max(minGreenRef.current, Math.min(maxGreenRef.current, 21));
        setActivePhase(nextPhase);
        setCycleNumber((n) => n + 1);
        pushActivityLog(
          `DQN optimal transition -> ${nextPhase} (${nextDuration}s allocated).`,
          'primary'
        );
        pushKernelLog(
          `PHASE_SHIFT: Transitioning active green corridor dynamically to ${nextPhase}.`,
          'primary'
        );
        return nextDuration;
      });

      // Evolve corridor vehicle queues & densities realistically
      setCorridors((prev) => {
        const phase = phaseRef.current;
        const updateCorridor = (
          c: CorridorTelemetry,
          isGreen: boolean,
          baseArrival: number
        ): CorridorTelemetry => {
          const arrivalJitter = Math.random() > 0.55 ? 1 : 0;
          const discharge = isGreen ? (c.queue > 15 ? 2 : 1) : 0;
          const nextQueue = Math.max(2, Math.min(34, c.queue + arrivalJitter - discharge));
          const nextVehicles = Math.max(
            nextQueue + 4,
            Math.min(72, Math.round(nextQueue * 1.9 + baseArrival * 0.3))
          );
          const nextDensity = Math.max(18, Math.min(96, Math.round((nextQueue / 30) * 100)));
          const nextWait = isGreen
            ? Math.max(12, c.waitTime - 1)
            : Math.min(88, c.waitTime + (arrivalJitter > 0 ? 1 : 0));
          const nextSpeed = isGreen
            ? Math.min(52, Math.max(26, 54 - Math.round(nextDensity * 0.3)))
            : Math.max(8, 20 - Math.round(nextDensity * 0.12));

          return {
            ...c,
            queue: nextQueue,
            vehicles: nextVehicles,
            density: nextDensity,
            waitTime: nextWait,
            flowSpeed: nextSpeed,
          };
        };

        const ewGreen = phase === 'EW_GREEN';
        const nsGreen = phase === 'NS_GREEN';

        return {
          north: updateCorridor(prev.north, nsGreen, 28),
          south: updateCorridor(prev.south, nsGreen, 12),
          east: updateCorridor(prev.east, ewGreen, 38),
          west: updateCorridor(prev.west, ewGreen, 20),
        };
      });
    }, 1000);

    return () => clearInterval(simTimer);
  }, [pushActivityLog, pushKernelLog]);

  // AI Agent episode advancement when training is active
  useEffect(() => {
    if (!isTrainingRunning) return;
    const epTimer = setInterval(() => {
      setCurrentEpisode((ep) => {
        const nextEp = ep + 1;
        const nextReward = Number((142.8 + Math.sin(nextEp * 0.4) * 3.6 + 0.15).toFixed(1));
        const nextDelay = Number(Math.max(11.4, 14.2 - ((nextEp - 1250) % 12) * 0.12).toFixed(1));
        const nextLoss = Number(Math.max(0.0021, 0.0034 - ((nextEp - 1250) % 10) * 0.0001).toFixed(4));
        setAvgReward(nextReward);
        setBellmanLoss(nextLoss);
        setEpsilon((eps) => Number(Math.max(0.05, eps - 0.0005).toFixed(3)));
        setReplayBufferUsed((buf) => Math.min(100000, buf + 128));
        setEpisodeHistory((hist) => [
          {
            episode: nextEp,
            duration: 3600,
            vehiclesProcessed: 4800 + Math.floor(Math.random() * 65),
            meanQueue: Number((8.1 + Math.random() * 1.1).toFixed(1)),
            avgDelay: nextDelay,
            totalReward: nextReward,
            bellmanLoss: nextLoss,
            status: 'CONVERGED',
          },
          ...hist.slice(0, 6),
        ]);
        return nextEp;
      });
    }, 5500);
    return () => clearInterval(epTimer);
  }, [isTrainingRunning]);

  const setControlMode = useCallback(
    (mode: ControlMode) => {
      setControlModeState(mode);
      if (mode === 'ai' && activePhase === 'ALL_RED') {
        setActivePhase('EW_GREEN');
        setRemainingSeconds(15);
      }
      pushKernelLog(
        `MODE_ENGAGED: Controller state switched to [${mode.toUpperCase()}_MODE]`,
        'secondary'
      );
      pushActivityLog(`Governance switched to ${mode.toUpperCase()} control mode.`, 'secondary');
    },
    [activePhase, pushActivityLog, pushKernelLog]
  );

  const setMinGreenInterval = useCallback(
    (val: number) => {
      setMinGreenIntervalState(val);
      pushKernelLog(`PARAM_UPDATE: MIN_GREEN_INTERVAL locked to ${val}s`, 'muted');
    },
    [pushKernelLog]
  );

  const setMaxGreenExtension = useCallback(
    (val: number) => {
      setMaxGreenExtensionState(val);
      pushKernelLog(`PARAM_UPDATE: MAX_GREEN_EXTENSION calibrated to ${val}s`, 'muted');
    },
    [pushKernelLog]
  );

  const togglePedestrianPriority = useCallback(() => {
    setPedestrianPriority((prev) => {
      const next = !prev;
      if (next) {
        pushKernelLog('POLICY_RESTORE: Pedestrian crosswalk prioritization online.', 'secondary');
      } else {
        pushKernelLog('POLICY_SUSPEND: Crosswalk call evaluation deactivated.', 'error');
      }
      return next;
    });
  }, [pushKernelLog]);

  const toggleEmergencyPreemption = useCallback(() => {
    setEmergencyPreemption((prev) => {
      const next = !prev;
      pushKernelLog(
        next
          ? 'V2X_PREEMPTION: Emergency siren preemption beacon ARMED.'
          : 'V2X_PREEMPTION: Emergency siren preemption placed on STANDBY.',
        next ? 'primary' : 'muted'
      );
      return next;
    });
  }, [pushKernelLog]);

  const confirmAiAction = useCallback(() => {
    const ext = 15;
    setRemainingSeconds((prev) => Math.min(maxGreenExtension, prev + ext));
    setActionConfirmedTick(Date.now());
    pushActivityLog(
      `OPERATOR CONFIRMED DQN ACTION: Extended ${activePhase} by +${ext}s.`,
      'primary'
    );
    pushKernelLog(`OPERATOR_ACK: Confirmed DQN extension (+${ext}s) on ${activePhase}.`, 'primary');
  }, [activePhase, maxGreenExtension, pushActivityLog, pushKernelLog]);

  const triggerAllRed = useCallback(() => {
    setControlModeState('manual');
    setActivePhase('ALL_RED');
    setRemainingSeconds(0);
    pushKernelLog('CRITICAL_OVERRIDE: EMERGENCY ALL-RED ENGAGED. ALL SIGNALS TERMINATED.', 'error');
    pushActivityLog('EMERGENCY ALL-RED engaged by operator. All approaches halted.', 'error');
    setAlerts((prev) => [
      {
        id: `alert-allred-${Date.now()}`,
        title: 'EMERGENCY ALL-RED OVERRIDE ENGAGED',
        detail: 'All intersection approaches locked RED via dispatch intervention.',
        severity: 'critical',
        timestamp: `${formatTimeShort()} UTC`,
        acknowledged: false,
      },
      ...prev.slice(0, 4),
    ]);
  }, [pushActivityLog, pushKernelLog]);

  const resumeAiControl = useCallback(() => {
    setControlModeState('ai');
    if (activePhase === 'ALL_RED') {
      setActivePhase('EW_GREEN');
    }
    setRemainingSeconds(15);
    pushKernelLog(
      'SUPERVISOR_RESET: Handing node governance back to DQN Autonomous Agent.',
      'primary'
    );
    pushActivityLog('AI Adaptive Governance resumed by supervisor.', 'primary');
  }, [activePhase, pushActivityLog, pushKernelLog]);

  const forcePhase = useCallback(
    (phase: 'NS_GREEN' | 'EW_GREEN') => {
      setControlModeState('manual');
      setActivePhase(phase);
      setRemainingSeconds(minGreenInterval);
      pushKernelLog(
        `MANUAL_SIGNAL: Forcing immediate priority transition to ${
          phase === 'NS_GREEN' ? 'N-S Corridor' : 'E-W Corridor'
        }.`,
        'secondary'
      );
      pushActivityLog(`Manual override dispatched: ${phase} active for ${minGreenInterval}s.`, 'secondary');
    },
    [minGreenInterval, pushActivityLog, pushKernelLog]
  );

  const startTraining = useCallback(() => {
    setIsTrainingRunning(true);
    pushActivityLog('SUMO continuous training simulation resumed.', 'primary');
  }, [pushActivityLog]);

  const pauseTraining = useCallback(() => {
    setIsTrainingRunning(false);
    pushActivityLog('DQN training loop paused by operator.', 'secondary');
  }, [pushActivityLog]);

  const resetTraining = useCallback(() => {
    setIsTrainingRunning(false);
    setCurrentEpisode(1250);
    setAvgReward(142.8);
    setEpsilon(0.08);
    setBellmanLoss(0.0034);
    setReplayBufferUsed(84210);
    setEpisodeHistory(INITIAL_EPISODES);
    pushActivityLog('DQN episodic telemetry reset to baseline checkpoint #1250.', 'error');
  }, [pushActivityLog]);

  const acknowledgeAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
  }, []);

  const acknowledgeAllAlerts = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, acknowledged: true })));
  }, []);

  const totalVehicles = useMemo(
    () =>
      corridors.north.vehicles +
      corridors.south.vehicles +
      corridors.east.vehicles +
      corridors.west.vehicles +
      98, // feeder vehicles in surrounding radial ring to match 248 baseline
    [corridors]
  );

  const totalQueuedVehicles = useMemo(
    () => corridors.north.queue + corridors.south.queue + corridors.east.queue + corridors.west.queue,
    [corridors]
  );

  const avgWaitTime = useMemo(
    () =>
      Math.round(
        (corridors.north.waitTime +
          corridors.south.waitTime +
          corridors.east.waitTime +
          corridors.west.waitTime) /
          4
      ),
    [corridors]
  );

  const avgDensity = useMemo(
    () =>
      Math.round(
        (corridors.north.density +
          corridors.south.density +
          corridors.east.density +
          corridors.west.density) /
          4
      ),
    [corridors]
  );

  const flowRatePcu = useMemo(() => {
    if (activePhase === 'ALL_RED') return 0;
    const base = activePhase === 'EW_GREEN' ? 1480 : 1240;
    return base + Math.round((corridors.west.flowSpeed + corridors.east.flowSpeed) * 1.5);
  }, [activePhase, corridors]);

  const aiDecision = useMemo<AiDecisionState>(() => {
    const eastQueue = corridors.east.queue;
    const eastDensity = corridors.east.density;
    const northDensity = corridors.north.density;

    if (activePhase === 'ALL_RED') {
      return {
        observation: 'Manual Emergency All-Red lock active across all 4 approach arms.',
        analysis: 'Cross-corridor discharge halted. Queues accumulating at stop lines.',
        decisionTitle: 'HOLD SAFE CLEARANCE UNTIL SUPERVISOR RELEASE',
        rationale:
          '"Safety interlock active; awaiting operator command to restore adaptive DQN phase control."',
        recommendedAction: 'KEEP',
        extensionSeconds: 0,
        confidence: 99.8,
        qValues: [19.4, 4.12, 6.8],
      };
    }

    if (activePhase === 'EW_GREEN' && eastDensity >= 60) {
      return {
        observation: `East corridor queue exceeds threshold (${eastQueue} veh, ${eastDensity}% density).`,
        analysis: `Severe asymmetric flow detected. North-South cross traffic at ${Math.round(
          (northDensity + corridors.south.density) / 2
        )}% avg density.`,
        decisionTitle: 'EXTEND EAST-WEST GREEN PHASE BY +15 SECONDS',
        rationale:
          '"Maximises corridor throughput, clears bottleneck, and prevents spillback into radial feeder nodes."',
        recommendedAction: 'EXTEND',
        extensionSeconds: 15,
        confidence: 96.4,
        qValues: [11.2, 18.42, 9.65],
      };
    }

    if (activePhase === 'EW_GREEN' && northDensity > eastDensity + 10) {
      return {
        observation: `Northbound queue elevated (${corridors.north.queue} veh, ${northDensity}% density).`,
        analysis: 'East-West corridor cleared below threshold; North-South demand rising.',
        decisionTitle: 'SWITCH TO NORTH-SOUTH GREEN PHASE',
        rationale:
          '"Rebalances cross-axis delay equity and prevents North approach queue spillover."',
        recommendedAction: 'SWITCH',
        extensionSeconds: 0,
        confidence: 94.8,
        qValues: [8.45, 10.12, 17.85],
      };
    }

    return {
      observation: `Active phase ${activePhase} discharging nominally (avg wait ${avgWaitTime}s).`,
      analysis: 'Cross-corridor demand balanced within optimal Bellman threshold.',
      decisionTitle:
        activePhase === 'NS_GREEN'
          ? 'MAINTAIN NORTH-SOUTH GREEN FLOW (+10S)'
          : 'EXTEND EAST-WEST GREEN PHASE BY +15 SECONDS',
      rationale:
        '"Sustains platoon progression while keeping orthogonal wait delay under 50s SLA."',
      recommendedAction: 'EXTEND',
      extensionSeconds: 15,
      confidence: 95.9,
      qValues: [11.6, 17.95, 10.1],
    };
  }, [activePhase, avgWaitTime, corridors]);

  const value: TrafficSimulationContextValue = {
    activeRoute,
    setActiveRoute,
    utcTimestamp,
    controlMode,
    setControlMode,
    activePhase,
    remainingSeconds,
    cycleNumber,
    minGreenInterval,
    setMinGreenInterval,
    maxGreenExtension,
    setMaxGreenExtension,
    pedestrianPriority,
    togglePedestrianPriority,
    emergencyPreemption,
    toggleEmergencyPreemption,
    corridors,
    totalVehicles,
    totalQueuedVehicles,
    avgWaitTime,
    avgDensity,
    flowRatePcu,
    aiDecision,
    actionConfirmedTick,
    confirmAiAction,
    triggerAllRed,
    resumeAiControl,
    forcePhase,
    activityLogs,
    kernelLogs,
    isTrainingRunning,
    startTraining,
    pauseTraining,
    resetTraining,
    currentEpisode,
    agentTick,
    avgReward,
    epsilon,
    bellmanLoss,
    replayBufferUsed,
    activePipelineStage,
    episodeHistory,
    alerts,
    acknowledgeAlert,
    acknowledgeAllAlerts,
  };

  return (
    <TrafficSimulationContext.Provider value={value}>{children}</TrafficSimulationContext.Provider>
  );
}

export function useTrafficSimulation() {
  const ctx = useContext(TrafficSimulationContext);
  if (!ctx) {
    throw new Error('useTrafficSimulation must be used within TrafficSimulationProvider');
  }
  return ctx;
}
