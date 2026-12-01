# SignalMind

**AI Adaptive Traffic Signal Monitoring & Control Dashboard**

SignalMind is a dark, Matrix-inspired traffic management dashboard that demonstrates how an adaptive traffic signal agent can monitor vehicle density, evaluate traffic conditions, and adjust signal phases to reduce congestion and waiting time.

> **Project status:** The current repository contains a React/Vite frontend with a simulated traffic environment and illustrative AI/DQN telemetry. It is a demonstration UI, not a production traffic controller. SUMO, TraCI, camera feeds, YOLO detection, and a trained PyTorch DQN model are not connected in the current frontend.

## Features

SignalMind is organised into four connected views with shared application state:

1. **Live Monitoring** — intersection telemetry, per-direction vehicle counts, queues, density, waiting time, live-style activity logs, and an AI decision panel.
2. **AI Agent** — DQN/Reinforcement Learning concepts, agent state and action telemetry, reward/training indicators, and decision pipeline visualisation.
3. **Traffic Control** — AI-adaptive, fixed-timer, and manual demonstration modes; signal phase controls; timing safeguards; emergency/all-red demonstration controls.
4. **Analytics & Impact** — performance charts and illustrative comparisons for waiting time, queues, throughput, fuel, and emissions.

The interface also includes a persistent sidebar, responsive navigation, alerts, simulation countdowns, and a black/green/red visual system.

## How the concept works

The intended adaptive-control loop is:

1. **Sense:** obtain vehicle counts, queue lengths, waiting times, and current signal phase from a traffic environment or sensors.
2. **Perceive:** encode observations as the agent's state.
3. **Decide:** a Deep Q-Network estimates the value of available actions.
4. **Act:** request a valid phase action (keep, extend, or switch) through a signal-control layer.
5. **Learn:** calculate a reward from traffic outcomes and use it to improve the policy.

The current frontend simulates dashboard telemetry and the control loop for demonstration. The DQN workflow describes the proposed architecture; this repository does not currently train or serve a PyTorch model.

## Technology stack

- **React 19** and **TypeScript**
- **Vite 8** for development and production builds
- **Tailwind CSS 4** via the Vite plugin
- **Motion** for interface animations
- **Lucide React** for icons
- **Google GenAI SDK** (`@google/genai`) for Gemini integration where used by the application
- **Express** and **dotenv** are included as dependencies; the current package scripts run the Vite frontend

## Repository structure

```text
SignalMind/
├── design/                 # Original screen design references and prompt
├── src/
│   ├── components/         # Shared layout and UI components
│   ├── context/            # Shared traffic simulation state and timers
│   ├── pages/
│   │   ├── LiveMonitoringPage.tsx
│   │   ├── AiAgentPage.tsx
│   │   ├── TrafficControlPage.tsx
│   │   └── AnalyticsImpactPage.tsx
│   ├── types/              # Traffic and simulation types
│   ├── App.tsx             # Application shell and screen selection
│   ├── main.tsx            # React entry point
│   └── index.css           # Theme and global styles
├── .env.example            # Environment variable template
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Requirements

- Node.js compatible with the Vite version in `package.json` (a current Node.js LTS release is recommended).
- npm
- Git

## Run locally

### 1. Clone the repository

```bash
git clone https://github.com/Adii-847/SignalMind.git
cd SignalMind
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file:

**macOS/Linux**

```bash
cp .env.example .env
```

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

The example includes:

- `GEMINI_API_KEY` — required only for features that call the Gemini API. Add your key from Google AI Studio. Do not commit the real key.
- `APP_URL` — the deployed application URL. Set this only if the runtime integration requires it.

Do not expose API keys in client-side code or commit secrets to Git. If Gemini calls are made from the browser, move them behind a backend endpoint before production deployment.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Create a production build

```bash
npm run build
```

Vite writes the production files to `dist/`.

Preview the production build locally:

```bash
npm run preview
```

Type-check the project:

```bash
npm run lint
```

## Deployment

The current app is a Vite single-page frontend and can be deployed to static hosting such as **Vercel**, **Netlify**, or **Cloudflare Pages**.

### Option A: Vercel

1. Push the project to GitHub.
2. In Vercel, choose **Add New → Project** and import `Adii-847/SignalMind`.
3. Configure:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Install command:** `npm install`
4. Add only the environment variables required by the features you enable. Never put a private API key in a `VITE_*` variable because Vite exposes those values to browser code.
5. Deploy.

### Option B: Netlify

1. Import the GitHub repository into Netlify.
2. Set the build command to `npm run build`.
3. Set the publish directory to `dist`.
4. Add required environment variables in the site's environment-variable settings.
5. Deploy.

If browser-history routing is added later, configure the host to rewrite application routes to `/index.html`. The current app switches views through shared React state rather than separate URL routes.

### Option C: Cloudflare Pages

1. Create a Pages project and connect the GitHub repository.
2. Set the build command to `npm run build`.
3. Set the build output directory to `dist`.
4. Configure required environment variables, then deploy.

### Gemini API deployment note

The repository includes `@google/genai` and an `.env.example` entry for `GEMINI_API_KEY`. A private Gemini key must be used only on a trusted server, not embedded in the browser bundle. For production, create a backend (for example, an Express or FastAPI service) that holds the key and exposes only the application operations the frontend needs.

## Connecting a real traffic simulator and AI agent

The current UI does **not** include a production SUMO or DQN service. A future integration can use this architecture:

```text
SUMO traffic simulation / approved traffic sensors
                 |
               TraCI
                 |
      Vehicle and queue observations
                 |
       Python + PyTorch DQN agent
                 |
       Action proposal (phase/timing)
                 |
          Safety validation
                 |
        Signal controller adapter
                 |
       Reward and telemetry feedback
                 |
         FastAPI / WebSocket API
                 |
       SignalMind React dashboard
```

Suggested integration steps:

1. Build a SUMO junction and traffic-demand scenarios.
2. Use TraCI to read lane-level vehicle counts, waiting time, and queue estimates.
3. Define the RL observation/state, valid actions, and reward function.
4. Train and evaluate a DQN agent in simulation using PyTorch.
5. Put a safety layer between the agent and any signal-control interface. Enforce minimum green, yellow, all-red clearance, pedestrian requirements, and conflict-free phases.
6. Expose read-only telemetry and approved control actions through a Python API/WebSocket.
7. Connect the frontend to that service and distinguish live, simulated, stale, and unavailable data.

Never connect an experimental agent directly to public-road traffic lights. Real-world deployment requires certified controller integration, independent safety engineering, regulatory approval, and supervised pilot testing.

## Interpreting displayed metrics

Traffic counts, queues, wait times, training episode values, rewards, confidence scores, and impact percentages shown in the demonstration are sample/simulated values. They must not be presented as measured improvements or validated model performance.

To report real impact, compare the adaptive controller against a fixed-time baseline under the same SUMO traffic demand and random seeds. Report the methodology, number of runs, and metrics such as average delay, queue length, travel time, throughput, stops, fuel use, and emissions.

## Troubleshooting

- **`npm` is not recognised:** install Node.js and reopen the terminal.
- **Dependencies fail to install:** check your Node.js version, then run `npm install` again.
- **Port 3000 is busy:** stop the process using the port or change the port in the `dev` script in `package.json`.
- **Gemini requests fail:** verify the server-side API key and service configuration. Do not paste secrets into source files.
- **Production page is blank:** inspect the browser console and deployment build logs; confirm that the static host publishes `dist`.

## Future scope

- SUMO + TraCI traffic simulation integration.
- A trained PyTorch DQN agent with evaluation and model checkpointing.
- YOLO/OpenCV vehicle detection from authorised camera feeds.
- Backend APIs and WebSocket telemetry.
- Multi-intersection coordination.
- Emergency vehicle priority with independently verified safety constraints.
- Reproducible fixed-time versus adaptive benchmark reports.

## Contributing

Contributions are welcome. Fork the repository, create a feature branch, test changes with `npm run lint` and `npm run build`, and open a pull request with a clear description.

## License

Source files declare the Apache-2.0 SPDX license identifier. Add a repository-level `LICENSE` file with the complete Apache License 2.0 text before treating the project as formally licensed under Apache-2.0.

---

**SignalMind — Intelligent Traffic. Smarter Cities.**
