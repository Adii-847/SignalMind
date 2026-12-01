import { useTrafficSimulation } from '../context/TrafficSimulationContext';

const PIPELINE_STAGES = [
  {
    stage: 'STAGE 01',
    badge: 'INGEST',
    title: 'SENSE',
    desc: 'Inductive loops & YOLOv8 detectors poll queue lengths, vehicle density, waiting time tallies across 4 approaches.',
    footerLabel: 'SAMPLE RATE',
    footerValue: '40Hz',
    highlightTitle: true,
    accentBadge: false,
  },
  {
    stage: 'STAGE 02',
    badge: 'TENSOR',
    title: 'PERCEIVE',
    desc: 'Map sensor telemetry into normalized state vector S_t ∈ ℝ¹⁶, encoding lane velocities and active green durations.',
    footerLabel: 'DIMENSIONS',
    footerValue: '[16, 1] FLOAT32',
    highlightTitle: false,
    accentBadge: false,
  },
  {
    stage: 'STAGE 03',
    badge: 'INFERENCE',
    title: 'DECIDE',
    desc: 'DQN forward pass predicts Q(s,a) for candidate actions. Evaluates phase-switch cost against extension yield.',
    footerLabel: 'LATENCY',
    footerValue: '4.2ms',
    highlightTitle: true,
    accentBadge: true,
  },
  {
    stage: 'STAGE 04',
    badge: 'NTCIP',
    title: 'ACT',
    desc: 'Dispatch physical phase command to cabinet controller via NTCIP 1202 protocol with safe amber clearance guarantee.',
    footerLabel: 'COMMAND',
    footerValue: 'HOLD_P1 (+5s)',
    highlightTitle: false,
    accentBadge: false,
  },
  {
    stage: 'STAGE 05',
    badge: 'GRADIENT',
    title: 'LEARN',
    desc: 'Aggregate cumulative throughput reward, write transition (s, a, r, s\') to replay buffer, trigger Adam backpropagation.',
    footerLabel: 'BATCH SIZE',
    footerValue: '128 SAMPLES',
    highlightTitle: false,
    accentBadge: false,
  },
];

export function AiAgentPage() {
  const {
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
    aiDecision,
    activePhase,
  } = useTrafficSimulation();

  const bufferPct = ((replayBufferUsed / 100000) * 100).toFixed(1);
  const exploitPct = Math.round((1 - epsilon) * 100);
  const explorePct = Math.round(epsilon * 100);
  const maxQIndex = aiDecision.qValues.indexOf(Math.max(...aiDecision.qValues));

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* 1. TOP AGENT STATUS BANNER */}
      <section className="bg-surface-container-low p-space-md shadow-md relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md mb-space-md">
          <div className="flex items-center gap-space-md">
            <div className="w-10 h-10 bg-surface-container-lowest flex items-center justify-center text-primary-container shadow-[0_0_12px_rgba(0,255,65,0.25)]">
              <span className="material-symbols-outlined text-[24px]">neurology</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-space-sm">
                <span className="font-headline-md text-headline-md text-primary tracking-wide">
                  SignalMind DQN Agent
                </span>
                <span className="px-2 py-0.5 bg-primary-container text-on-primary-container font-label-caps text-label-caps tracking-widest font-bold">
                  {isTrainingRunning ? 'ACTIVE // ONLINE' : 'PAUSED // STANDBY'}
                </span>
                <span className="font-label-caps text-label-caps text-on-surface-variant">
                  // AGENT_HASH: 0x9FD4_A1
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                Autonomous Multi-Intersection Deep Reinforcement Learning Engine
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-space-sm font-telemetry-sm text-telemetry-sm tabular-nums">
            <span className="text-on-surface-variant font-label-caps text-label-caps">
              LAST SYNCHRONIZED
            </span>
            <span className="bg-surface-container-lowest px-2 py-1 text-primary-container">
              TICK #{agentTick.toLocaleString()}
            </span>
            <span className="bg-surface-container-lowest px-2 py-1 text-secondary">
              LOSS: {bellmanLoss.toFixed(4)}
            </span>
          </div>
        </div>

        {/* Agent Parameters Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-space-xs">
          <div className="bg-surface-container-lowest p-space-sm flex flex-col justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
              ALGORITHM
            </span>
            <span className="font-telemetry-md text-telemetry-md text-primary mt-1">
              DQN + Prioritized Replay
            </span>
          </div>
          <div className="bg-surface-container-lowest p-space-sm flex flex-col justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
              LEARNING MODE
            </span>
            <span className="font-telemetry-md text-telemetry-md text-on-surface mt-1">
              Experience Replay
            </span>
          </div>
          <div className="bg-surface-container-lowest p-space-sm flex flex-col justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
              ENVIRONMENT
            </span>
            <span className="font-telemetry-md text-telemetry-md text-primary mt-1">
              SUMO v1.20
            </span>
          </div>
          <div className="bg-surface-container-lowest p-space-sm flex flex-col justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
              BACKEND / HW
            </span>
            <span className="font-telemetry-md text-telemetry-md text-secondary mt-1">
              PyTorch 2.4 (CUDA)
            </span>
          </div>
          <div className="bg-surface-container-lowest p-space-sm flex flex-col justify-between tabular-nums">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
              CURRENT EPISODE
            </span>
            <span className="font-telemetry-lg text-telemetry-lg text-primary-container mt-1">
              {currentEpisode.toLocaleString()}
            </span>
          </div>
          <div className="bg-surface-container-lowest p-space-sm flex flex-col justify-between tabular-nums">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
              AVG REWARD (100 EP)
            </span>
            <span className="font-telemetry-lg text-telemetry-lg text-secondary mt-1">
              +{avgReward.toFixed(1)}
            </span>
          </div>
          <div className="bg-surface-container-lowest p-space-sm flex flex-col justify-between tabular-nums">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
              EPSILON (ε)
            </span>
            <span className="font-telemetry-lg text-telemetry-lg text-primary mt-1">
              {epsilon.toFixed(2)}{' '}
              <span className="font-label-caps text-label-caps text-on-surface-variant">
                GREEDY
              </span>
            </span>
          </div>
          <div className="bg-surface-container-lowest p-space-sm flex flex-col justify-between tabular-nums">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
              GAMMA (γ)
            </span>
            <span className="font-telemetry-lg text-telemetry-lg text-primary mt-1">0.95</span>
          </div>
        </div>
      </section>

      {/* 2. COGNITIVE LOOP VISUAL FLOW */}
      <section className="bg-surface-container-low p-space-md shadow-md flex flex-col gap-space-md relative">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-sm">
            <span className="w-2 h-2 bg-primary-container shadow-[0_0_8px_rgba(0,255,65,0.8)]" />
            <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">
              // COGNITIVE CLOSED-LOOP PIPELINE
            </span>
          </div>
          <div className="flex items-center gap-space-sm bg-surface-container-lowest px-space-sm py-1 font-telemetry-sm text-telemetry-sm text-primary-container">
            <span
              className={`material-symbols-outlined text-[14px] ${
                isTrainingRunning ? 'animate-spin' : ''
              }`}
            >
              sync
            </span>
            <span>REPEAT CYCLE: 250ms TICK</span>
          </div>
        </div>

        {/* 5-Stage Pipeline Container */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-space-xs relative">
          {PIPELINE_STAGES.map((item, idx) => {
            const isActiveStage = activePipelineStage === idx;
            return (
              <div
                key={item.stage}
                className={`p-space-sm flex flex-col justify-between relative transition-colors ${
                  isActiveStage
                    ? 'bg-surface-container shadow-[0_0_12px_rgba(0,255,65,0.12)]'
                    : 'bg-surface-container-lowest hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between mb-space-xs">
                  <span className="font-label-caps text-label-caps text-on-surface-variant">
                    {item.stage}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 font-telemetry-sm text-telemetry-sm ${
                      item.accentBadge
                        ? 'bg-primary-container text-on-primary-container font-bold'
                        : 'bg-surface-container-high text-primary'
                    }`}
                  >
                    {item.badge}
                  </span>
                </div>
                <div>
                  <span
                    className={`font-headline-sm text-headline-sm block mb-1 ${
                      item.highlightTitle || isActiveStage
                        ? 'text-primary-container'
                        : item.stage === 'STAGE 05'
                        ? 'text-secondary'
                        : 'text-primary'
                    }`}
                  >
                    {item.title}
                  </span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-space-sm pt-space-xs bg-surface-container-low px-space-xs py-1 flex items-center justify-between text-on-surface-variant font-telemetry-sm text-telemetry-sm">
                  <span>{item.footerLabel}</span>
                  <span
                    className={
                      item.stage === 'STAGE 03'
                        ? 'text-secondary'
                        : item.stage === 'STAGE 04'
                        ? 'text-primary-container'
                        : 'text-primary'
                    }
                  >
                    {item.footerValue}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. MIDDLE 2-COLUMN SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* LEFT COLUMN: RL Mathematical Formulation (5 Cols) */}
        <div className="lg:col-span-5 bg-surface-container-low p-space-md shadow-md flex flex-col justify-between gap-space-md">
          <div>
            <div className="flex items-center justify-between mb-space-sm">
              <div className="flex items-center gap-space-sm">
                <span className="w-2 h-2 bg-primary-container" />
                <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">
                  // MDP FORMULATION TUPLE (S, A, R, P, γ)
                </span>
              </div>
              <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                BELLMAN EQN. OPTIMIZER
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
              Markov Decision Process governing autonomous intersection actuation under stochastic
              urban flow.
            </p>

            {/* MDP Breakdown Cards */}
            <div className="flex flex-col gap-space-xs font-telemetry-sm text-telemetry-sm">
              {/* State */}
              <div className="bg-surface-container-lowest p-space-sm">
                <div className="flex items-center justify-between text-primary mb-1">
                  <span className="font-label-caps text-label-caps text-primary-container uppercase">
                    STATE SPACE (S)
                  </span>
                  <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                    S ∈ ℝ¹⁶
                  </span>
                </div>
                <p className="text-on-surface-variant font-body-sm text-body-sm">
                  Vector of vehicle density per corridor, queue lengths in meters, delay timers per
                  halted vehicle, and 1-hot encoding of current active signal phase.
                </p>
              </div>

              {/* Action */}
              <div className="bg-surface-container-lowest p-space-sm">
                <div className="flex items-center justify-between text-primary mb-1">
                  <span className="font-label-caps text-label-caps text-primary-container uppercase">
                    ACTION SPACE (A)
                  </span>
                  <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                    |A| = 3 DISCRETE
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-space-xs mt-space-xs">
                  <div
                    className={`p-1.5 text-center ${
                      maxQIndex === 0
                        ? 'bg-surface-container-high text-primary-container'
                        : 'bg-surface-container'
                    }`}
                  >
                    <span className="font-label-caps text-label-caps block">a₀: KEEP</span>
                    <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
                      Preserve Phase
                    </span>
                  </div>
                  <div
                    className={`p-1.5 text-center ${
                      maxQIndex === 1
                        ? 'bg-surface-container-high text-primary-container'
                        : 'bg-surface-container'
                    }`}
                  >
                    <span className="font-label-caps text-label-caps block font-bold">
                      a₁: EXTEND
                    </span>
                    <span className="font-telemetry-sm text-telemetry-sm">+5s Green</span>
                  </div>
                  <div
                    className={`p-1.5 text-center ${
                      maxQIndex === 2
                        ? 'bg-surface-container-high text-primary-container'
                        : 'bg-surface-container'
                    }`}
                  >
                    <span className="font-label-caps text-label-caps block">a₂: SWITCH</span>
                    <span className="font-telemetry-sm text-telemetry-sm">Advance Phase</span>
                  </div>
                </div>
              </div>

              {/* Reward Function */}
              <div className="bg-surface-container-lowest p-space-sm">
                <div className="flex items-center justify-between text-primary mb-1">
                  <span className="font-label-caps text-label-caps text-primary-container uppercase">
                    REWARD FUNCTION (R)
                  </span>
                  <span className="font-telemetry-sm text-telemetry-sm text-secondary">
                    R = Σ(wᵢ · rᵢ)
                  </span>
                </div>
                <div className="flex flex-col gap-1 mt-1 font-telemetry-sm text-telemetry-sm tabular-nums">
                  <div className="flex justify-between text-secondary">
                    <span>+ Wait Time Mitigation (ΔW_t)</span>
                    <span>+0.45 per sec</span>
                  </div>
                  <div className="flex justify-between text-secondary">
                    <span>+ Queue Depth Clearance (Q_c)</span>
                    <span>+2.10 per veh</span>
                  </div>
                  <div className="flex justify-between text-secondary">
                    <span>+ Throughput Velocity Gain (V_avg)</span>
                    <span>+1.20 km/h</span>
                  </div>
                  <div className="flex justify-between text-error">
                    <span>- Excessive Queue Spillover Penalty</span>
                    <span>-15.00 flat</span>
                  </div>
                  <div className="flex justify-between text-error">
                    <span>- Rapid/Unsafe Churn Phase Penalty</span>
                    <span>-8.50 per switch</span>
                  </div>
                </div>
              </div>

              {/* Policy */}
              <div className="bg-surface-container-lowest p-space-sm flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-label-caps text-label-caps text-primary-container uppercase block">
                    POLICY FORMULATION (π)
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    ε-greedy action selection over target Q-network
                  </span>
                </div>
                <span className="bg-surface-container px-2 py-1 text-primary font-telemetry-md text-telemetry-md">
                  π(s) = argmax Q*(s, a)
                </span>
              </div>
            </div>
          </div>

          {/* Memory Buffer Visualizer */}
          <div className="bg-surface-container-lowest p-space-sm">
            <div className="flex justify-between items-center text-on-surface-variant font-label-caps text-label-caps mb-1 tabular-nums">
              <span>PRIORITIZED REPLAY BUFFER (CAPACITY: 100,000)</span>
              <span className="text-primary">
                {replayBufferUsed.toLocaleString()} OCCUPIED ({bufferPct}%)
              </span>
            </div>
            <div className="w-full bg-surface-container h-2 relative overflow-hidden">
              <div
                className="bg-primary-container h-full transition-all duration-500"
                style={{ width: `${bufferPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Deep Q-Network Topology Diagram (7 Cols) */}
        <div className="lg:col-span-7 bg-surface-container-low p-space-md shadow-md flex flex-col justify-between gap-space-md">
          <div>
            <div className="flex items-center justify-between mb-space-sm">
              <div className="flex items-center gap-space-sm">
                <span className="w-2 h-2 bg-primary-container shadow-[0_0_8px_rgba(0,255,65,0.8)]" />
                <span className="font-label-caps text-label-caps text-primary uppercase tracking-widest">
                  // NEURAL NETWORK TOPOLOGY (DQN INFERENCE ENGINE)
                </span>
              </div>
              <span className="font-telemetry-sm text-telemetry-sm text-primary-container">
                WEIGHTS: FLOAT16 TENSORRT
              </span>
            </div>

            {/* SVG Topology Visualization */}
            <div className="bg-surface-container-lowest p-space-md relative overflow-hidden">
              <div className="flex items-center justify-between text-on-surface-variant font-label-caps text-label-caps mb-space-sm">
                <span>INPUT TENSOR [16]</span>
                <span>FC_LAYER_01 [64]</span>
                <span>FC_LAYER_02 [64]</span>
                <span>OUTPUT Q-VECTOR [3]</span>
              </div>
              <svg
                className="w-full h-48"
                fill="none"
                viewBox="0 0 600 180"
                xmlns="http://www.w3.org/2000/svg"
              >
                <line stroke="#1c1b1b" strokeWidth="1" x1="0" x2="600" y1="30" y2="30" />
                <line stroke="#1c1b1b" strokeWidth="1" x1="0" x2="600" y1="90" y2="90" />
                <line stroke="#1c1b1b" strokeWidth="1" x1="0" x2="600" y1="150" y2="150" />

                {/* Input Nodes */}
                <g>
                  <circle cx="60" cy="30" fill="#131313" r="7" stroke="#84967e" strokeWidth="1.5" />
                  <circle cx="60" cy="70" fill="#131313" r="7" stroke="#84967e" strokeWidth="1.5" />
                  <circle
                    cx="60"
                    cy="110"
                    fill="#131313"
                    r="7"
                    stroke="#84967e"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="60"
                    cy="150"
                    fill="#131313"
                    r="7"
                    stroke="#84967e"
                    strokeWidth="1.5"
                  />
                  <text fill="#84967e" fontFamily="JetBrains Mono" fontSize="9" x="75" y="34">
                    VEH_COUNT
                  </text>
                  <text fill="#84967e" fontFamily="JetBrains Mono" fontSize="9" x="75" y="74">
                    QUEUE_LEN
                  </text>
                  <text fill="#84967e" fontFamily="JetBrains Mono" fontSize="9" x="75" y="114">
                    WAIT_TIME
                  </text>
                  <text fill="#84967e" fontFamily="JetBrains Mono" fontSize="9" x="75" y="154">
                    PHASE_HOT
                  </text>
                </g>

                {/* Hidden Layer 1 */}
                <g>
                  <line stroke="#2a2a2a" strokeWidth="1" x1="67" x2="223" y1="30" y2="30" />
                  <line stroke="#2a2a2a" strokeWidth="1" x1="67" x2="223" y1="70" y2="60" />
                  <line stroke="#2a2a2a" strokeWidth="1" x1="67" x2="223" y1="110" y2="90" />
                  <line stroke="#2a2a2a" strokeWidth="1" x1="67" x2="223" y1="150" y2="120" />
                  {[30, 60, 90, 120, 150].map((cy) => (
                    <circle
                      key={`h1-${cy}`}
                      cx="230"
                      cy={cy}
                      fill="#131313"
                      r="6"
                      stroke="#00ff41"
                      strokeWidth="1"
                    />
                  ))}
                </g>

                {/* Connections H1 -> H2 */}
                <line stroke="#2a2a2a" strokeWidth="1" x1="236" x2="374" y1="30" y2="60" />
                <line
                  stroke="#00ff41"
                  strokeOpacity="0.8"
                  strokeWidth="1.5"
                  x1="236"
                  x2="374"
                  y1="90"
                  y2="90"
                />
                <line stroke="#2a2a2a" strokeWidth="1" x1="236" x2="374" y1="120" y2="90" />
                <line stroke="#2a2a2a" strokeWidth="1" x1="236" x2="374" y1="150" y2="120" />

                {/* Hidden Layer 2 */}
                <g>
                  {[30, 60, 90, 120, 150].map((cy) => (
                    <circle
                      key={`h2-${cy}`}
                      cx="380"
                      cy={cy}
                      fill={cy === 90 ? '#00ff41' : '#131313'}
                      r="6"
                      stroke="#00ff41"
                      strokeWidth="1"
                    />
                  ))}
                </g>

                {/* Connections H2 -> Output */}
                <line
                  stroke={maxQIndex === 0 ? '#00ff41' : '#2a2a2a'}
                  strokeWidth={maxQIndex === 0 ? '2' : '1'}
                  x1="386"
                  x2="514"
                  y1="90"
                  y2="40"
                />
                <line
                  stroke={maxQIndex === 1 ? '#00ff41' : '#2a2a2a'}
                  strokeWidth={maxQIndex === 1 ? '2' : '1'}
                  x1="386"
                  x2="514"
                  y1="90"
                  y2="90"
                />
                <line
                  stroke={maxQIndex === 2 ? '#00ff41' : '#2a2a2a'}
                  strokeWidth={maxQIndex === 2 ? '2' : '1'}
                  x1="386"
                  x2="514"
                  y1="90"
                  y2="140"
                />

                {/* Output Layer */}
                <g>
                  {[
                    { cy: 40, label: 'Q(s, a₀)', idx: 0 },
                    { cy: 90, label: 'Q(s, a₁)', idx: 1 },
                    { cy: 140, label: 'Q(s, a₂)', idx: 2 },
                  ].map((node) => {
                    const isBest = maxQIndex === node.idx;
                    return (
                      <g key={node.label}>
                        <circle
                          cx="520"
                          cy={node.cy}
                          fill={isBest ? '#00ff41' : '#131313'}
                          r={isBest ? 9 : 8}
                          stroke={isBest ? '#00ff41' : '#84967e'}
                          strokeWidth={isBest ? 2 : 1.5}
                        />
                        <text
                          fill={isBest ? '#00ff41' : '#e5e2e1'}
                          fontFamily="JetBrains Mono"
                          fontSize={isBest ? '11' : '10'}
                          fontWeight={isBest ? 'bold' : 'normal'}
                          x="535"
                          y={node.cy + 4}
                        >
                          {node.label}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>

            {/* Output Evaluation Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-xs mt-space-md tabular-nums">
              {[
                {
                  idx: 0,
                  title: 'ACTION 0: KEEP',
                  sub: 'Hold current signal interval',
                },
                {
                  idx: 1,
                  title: 'ACTION 1: EXTEND',
                  sub: 'Yields optimal cross-platoon flow',
                },
                {
                  idx: 2,
                  title: 'ACTION 2: SWITCH',
                  sub: 'Trigger clearance sequence',
                },
              ].map((action) => {
                const isBest = maxQIndex === action.idx;
                const val = aiDecision.qValues[action.idx];
                return (
                  <div
                    key={action.title}
                    className={`p-space-sm relative ${
                      isBest
                        ? 'bg-surface-container-high shadow-[0_0_15px_rgba(0,255,65,0.15)]'
                        : 'bg-surface-container-lowest'
                    }`}
                  >
                    <div
                      className={`flex justify-between items-center font-label-caps text-label-caps ${
                        isBest ? 'text-primary-container' : 'text-on-surface-variant'
                      }`}
                    >
                      <span>{action.title}</span>
                      {isBest ? (
                        <span className="px-1 bg-primary-container text-on-primary-container font-bold">
                          MAX Q
                        </span>
                      ) : (
                        <span>INDEX: {action.idx}</span>
                      )}
                    </div>
                    <div
                      className={`font-telemetry-lg text-telemetry-lg mt-1 ${
                        isBest ? 'text-primary-container font-bold' : 'text-on-surface'
                      }`}
                    >
                      {isBest ? `+${val.toFixed(2)}` : val.toFixed(2)}
                    </div>
                    <div
                      className={`font-body-sm text-body-sm ${
                        isBest ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {action.sub}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Action Decision Banner */}
          <div className="bg-surface-container-lowest p-space-md flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
            <div className="flex items-center gap-space-md">
              <div className="w-3 h-3 bg-primary-container shadow-[0_0_10px_rgba(0,255,65,0.8)]" />
              <div>
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                  DISPATCH DECISION ARBITRATION
                </span>
                <div className="font-headline-md text-headline-md text-primary-container tracking-tight">
                  MAX Q-VALUE: {aiDecision.recommendedAction} GREEN (+
                  {aiDecision.qValues[maxQIndex].toFixed(2)})
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-space-sm tabular-nums">
              <div className="font-telemetry-sm text-telemetry-sm bg-surface-container px-space-sm py-1 text-on-surface">
                TARGET: <span className="text-primary">{activePhase}</span>
              </div>
              <div className="font-telemetry-sm text-telemetry-sm bg-primary-container text-on-primary-container px-space-sm py-1 font-bold">
                CONFIDENCE: {aiDecision.confidence.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM TRAINING TELEMETRY & PERFORMANCE CHARTS */}
      <section className="bg-surface-container-low p-space-md shadow-md flex flex-col gap-space-md">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md bg-surface-container-lowest p-space-sm">
          <div className="flex flex-wrap items-center gap-space-xs">
            <button
              type="button"
              onClick={startTraining}
              className={`px-space-md py-space-xs font-label-caps text-label-caps font-bold transition-all flex items-center gap-space-xs cursor-pointer ${
                isTrainingRunning
                  ? 'bg-primary-container text-on-primary-container shadow-[0_0_15px_rgba(0,255,65,0.6)]'
                  : 'bg-primary-container text-on-primary-container hover:shadow-[0_0_12px_rgba(0,255,65,0.5)]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">play_arrow</span>
              <span>START SIMULATION</span>
            </button>
            <button
              type="button"
              onClick={pauseTraining}
              className={`px-space-md py-space-xs font-label-caps text-label-caps font-medium transition-all flex items-center gap-space-xs cursor-pointer ${
                !isTrainingRunning
                  ? 'bg-surface-container-high text-primary'
                  : 'bg-surface-container text-on-surface hover:text-primary hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">pause</span>
              <span>PAUSE TRAINING</span>
            </button>
            <button
              type="button"
              onClick={resetTraining}
              className="bg-surface-container text-error hover:bg-surface-container-high px-space-md py-space-xs font-label-caps text-label-caps font-medium transition-all flex items-center gap-space-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">replay</span>
              <span>RESET EPISODE</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-space-md">
            <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant flex items-center gap-space-xs">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isTrainingRunning ? 'bg-primary-container animate-pulse' : 'bg-on-surface-variant'
                }`}
              />
              DATA GENERATION: {isTrainingRunning ? 'CONTINUOUS (SUMO RUNTIME)' : 'PAUSED'}
            </span>
            <span className="font-label-caps text-label-caps text-on-surface-variant bg-surface-container px-space-xs py-1">
              SIMULATED DATASET
            </span>
          </div>
        </div>

        {/* 3 Telemetry Graphs Side-by-Side */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
          {/* Chart 1: Episode Reward Curve */}
          <div className="bg-surface-container-lowest p-space-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-space-xs">
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                  EPISODE REWARD TRAJECTORY
                </span>
                <span className="font-telemetry-md text-telemetry-md text-secondary tabular-nums">
                  +{avgReward.toFixed(1)} CR
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-sm">
                Convergence profile over {currentEpisode.toLocaleString()} reinforcement episodes
              </p>
              <div className="h-28 w-full relative flex items-end">
                <svg
                  className="w-full h-full overflow-visible"
                  preserveAspectRatio="none"
                  viewBox="0 0 240 80"
                >
                  <line
                    stroke="#2a2a2a"
                    strokeDasharray="2 2"
                    strokeWidth="1"
                    x1="0"
                    x2="240"
                    y1="20"
                    y2="20"
                  />
                  <line
                    stroke="#2a2a2a"
                    strokeDasharray="2 2"
                    strokeWidth="1"
                    x1="0"
                    x2="240"
                    y1="50"
                    y2="50"
                  />
                  <defs>
                    <linearGradient id="rewardGrad" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#00ff41" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#00ff41" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 0 75 Q 30 70, 60 55 T 120 40 T 180 25 T 240 12 L 240 80 L 0 80 Z"
                    fill="url(#rewardGrad)"
                  />
                  <path
                    d="M 0 75 Q 30 70, 60 55 T 120 40 T 180 25 T 240 12"
                    fill="none"
                    stroke="#00ff41"
                    strokeWidth="2"
                  />
                  <circle cx="240" cy="12" fill="#00ff41" r="3" />
                </svg>
              </div>
            </div>
            <div className="flex justify-between items-center text-on-surface-variant font-telemetry-sm text-telemetry-sm pt-space-xs mt-space-xs tabular-nums">
              <span>EPISODE 0</span>
              <span>EPISODE 600</span>
              <span className="text-primary-container">
                EPISODE {currentEpisode.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Chart 2: Average Waiting Time Convergence */}
          <div className="bg-surface-container-lowest p-space-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-space-xs">
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                  AVG WAITING TIME REDUCTION
                </span>
                <span className="font-telemetry-md text-telemetry-md text-primary-container tabular-nums">
                  -62.0%
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-sm">
                Vehicle delay reduction from 68.0s baseline to{' '}
                {episodeHistory[0]?.avgDelay.toFixed(1) ?? '14.2'}s
              </p>
              <div className="h-28 w-full relative flex items-end">
                <svg
                  className="w-full h-full overflow-visible"
                  preserveAspectRatio="none"
                  viewBox="0 0 240 80"
                >
                  <line
                    stroke="#353534"
                    strokeDasharray="2 2"
                    strokeWidth="1"
                    x1="0"
                    x2="240"
                    y1="65"
                    y2="65"
                  />
                  <path
                    d="M 0 10 Q 40 15, 80 40 T 160 58 T 240 65"
                    fill="none"
                    stroke="#69df5c"
                    strokeWidth="2"
                  />
                  <path
                    d="M 0 10 Q 40 15, 80 40 T 160 58 T 240 65 L 240 80 L 0 80 Z"
                    fill="#69df5c"
                    fillOpacity="0.08"
                  />
                  <circle cx="240" cy="65" fill="#69df5c" r="3" />
                </svg>
              </div>
            </div>
            <div className="flex justify-between items-center text-on-surface-variant font-telemetry-sm text-telemetry-sm pt-space-xs mt-space-xs tabular-nums">
              <span>INITIAL: 68.0s</span>
              <span>MIDPOINT: 32.5s</span>
              <span className="text-secondary font-bold">
                CURRENT: {episodeHistory[0]?.avgDelay.toFixed(1) ?? '14.2'}s
              </span>
            </div>
          </div>

          {/* Chart 3: Policy Decay & Convergence */}
          <div className="bg-surface-container-lowest p-space-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-space-xs">
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                  POLICY DECAY &amp; CONVERGENCE
                </span>
                <span className="font-telemetry-md text-telemetry-md text-primary tabular-nums">
                  78.4% STABLE
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-sm">
                Epsilon-greedy annealing vs deterministic exploitation
              </p>

              <div className="flex flex-col gap-space-sm pt-2 tabular-nums">
                <div>
                  <div className="flex justify-between text-on-surface-variant font-label-caps text-label-caps mb-1">
                    <span>EXPLORATION (ε): {explorePct}%</span>
                    <span className="text-primary-container">
                      EXPLOITATION (1-ε): {exploitPct}%
                    </span>
                  </div>
                  <div className="w-full h-3 bg-surface-container flex overflow-hidden">
                    <div
                      className="bg-outline-variant h-full transition-all duration-500"
                      style={{ width: `${explorePct}%` }}
                    />
                    <div
                      className="bg-primary-container h-full shadow-[0_0_8px_rgba(0,255,65,0.4)] transition-all duration-500"
                      style={{ width: `${exploitPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-on-surface-variant font-label-caps text-label-caps mb-1">
                    <span>CONVERGENCE THRESHOLD TARGET</span>
                    <span className="text-primary">78.4%</span>
                  </div>
                  <div className="w-full h-3 bg-surface-container relative overflow-hidden">
                    <div className="bg-secondary h-full w-[78.4%]" />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-center text-on-surface-variant font-telemetry-sm text-telemetry-sm pt-space-xs mt-space-xs">
              <span>STOCHASTIC MODE</span>
              <span className="text-primary">OPTIMAL DETERMINISTIC</span>
            </div>
          </div>
        </div>

        {/* Monospace Telemetry Metrics Table */}
        <div className="bg-surface-container-lowest p-space-sm overflow-x-auto">
          <div className="flex items-center justify-between mb-space-xs pb-space-xs">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">
              // DETAILED EPISODIC TELEMETRY STREAM [SIMULATED SUMO DATASET]
            </span>
            <span className="font-telemetry-sm text-telemetry-sm text-on-surface-variant">
              LOGS PINNED TO MEMORY
            </span>
          </div>
          <table className="w-full text-left font-telemetry-sm text-telemetry-sm tabular-nums">
            <thead>
              <tr className="text-on-surface-variant font-label-caps text-label-caps bg-surface-container-low">
                <th className="p-space-xs">EPISODE</th>
                <th className="p-space-xs">DURATION (s)</th>
                <th className="p-space-xs">VEHICLES PROCESSED</th>
                <th className="p-space-xs">MEAN QUEUE (m)</th>
                <th className="p-space-xs">AVG DELAY (s)</th>
                <th className="p-space-xs">TOTAL REWARD</th>
                <th className="p-space-xs">BELLMAN LOSS</th>
                <th className="p-space-xs text-right">OPTIMIZER STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high text-on-surface">
              {episodeHistory.map((row, idx) => (
                <tr key={row.episode} className="hover:bg-surface-container transition-colors">
                  <td
                    className={`p-space-xs ${
                      idx === 0
                        ? 'font-bold text-primary'
                        : row.status === 'TRAINING'
                        ? 'text-on-surface-variant'
                        : ''
                    }`}
                  >
                    #{row.episode}
                  </td>
                  <td className="p-space-xs">{row.duration.toLocaleString()}</td>
                  <td className="p-space-xs">{row.vehiclesProcessed.toLocaleString()}</td>
                  <td className="p-space-xs">{row.meanQueue.toFixed(1)}m</td>
                  <td
                    className={`p-space-xs ${
                      row.avgDelay > 35
                        ? 'text-error'
                        : row.avgDelay < 20
                        ? 'text-secondary font-bold'
                        : ''
                    }`}
                  >
                    {row.avgDelay.toFixed(1)}s
                  </td>
                  <td
                    className={`p-space-xs ${
                      row.totalReward < 30
                        ? 'text-error'
                        : row.totalReward > 100
                        ? 'text-primary-container font-bold'
                        : 'text-on-surface'
                    }`}
                  >
                    +{row.totalReward.toFixed(1)}
                  </td>
                  <td className="p-space-xs">{row.bellmanLoss.toFixed(4)}</td>
                  <td
                    className={`p-space-xs text-right ${
                      row.status === 'CONVERGED'
                        ? 'text-primary-container'
                        : row.status === 'NOMINAL'
                        ? 'text-secondary'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {row.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
