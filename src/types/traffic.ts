export type RoutePath =
  | 'live-monitoring'
  | 'ai-agent'
  | 'traffic-control'
  | 'analytics-impact';

export type ControlMode = 'ai' | 'fixed' | 'manual';

export type SignalPhase = 'EW_GREEN' | 'NS_GREEN' | 'ALL_RED';

export type CorridorId = 'north' | 'south' | 'east' | 'west';

export interface CorridorTelemetry {
  id: CorridorId;
  label: string;
  approachId: string;
  vehicles: number;
  queue: number;
  waitTime: number;
  density: number;
  flowSpeed: number;
  inflow: number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  highlight?: string;
  tone: 'default' | 'primary' | 'secondary' | 'error' | 'muted';
}

export interface EpisodeRecord {
  episode: number;
  duration: number;
  vehiclesProcessed: number;
  meanQueue: number;
  avgDelay: number;
  totalReward: number;
  bellmanLoss: number;
  status: 'CONVERGED' | 'NOMINAL' | 'TRAINING';
}

export interface AlertItem {
  id: string;
  title: string;
  detail: string;
  severity: 'critical' | 'warning' | 'info';
  timestamp: string;
  acknowledged: boolean;
}

export type AnalyticsRange = '24h' | '7d' | '30d' | 'all';
