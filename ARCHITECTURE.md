# CricketIQ — System Architecture

CricketIQ is built on the **WAT framework** (Workflows, Agents, Tools): probabilistic AI handles reasoning and orchestration; deterministic code handles execution. That separation keeps multi-step pipelines reliable.

---

## Design goals

| Goal | How WAT achieves it |
|------|---------------------|
| Reliability | Each step runs in testable JS tools, not ad-hoc AI execution |
| Clarity | Workflows are human-readable SOPs; agents only coordinate |
| Evolvability | Failures feed the self-improvement loop (fix tool → update workflow) |
| Operational safety | Secrets in `.env`; deliverables in cloud; `.tmp/` is disposable |

**Accuracy intuition:** If each step is ~90% accurate when done by AI alone, five chained steps land near **59%** success. Offloading execution to tools keeps the agent focused on decisions where it performs best.

---

## High-level architecture

```mermaid
flowchart TB
    subgraph Human["Human (you)"]
        Intent["Goals & triggers"]
        Cloud["Cloud deliverables<br/>(Sheets, Slides, etc.)"]
    end

    subgraph Layer1["Layer 1 — Workflows"]
        WF["workflows/*.md<br/>SOPs: inputs, tools, outputs, edge cases"]
    end

    subgraph Layer2["Layer 2 — Agent"]
        Agent["Agent (orchestrator)<br/>Read workflow → choose tools → handle errors"]
    end

    subgraph Layer3["Layer 3 — Tools"]
        Tools["tools/*.js<br/>APIs, transforms, files, DB"]
    end

    subgraph Runtime["Runtime & storage"]
        Trigger["Trigger.dev tasks<br/>(scheduled / event-driven)"]
        Tmp[".tmp/ — intermediates"]
        Env[".env + OAuth credentials"]
    end

    Intent --> Agent
    WF --> Agent
    Agent --> Tools
    Tools --> Tmp
    Tools --> Cloud
    Tools --> Env
    Trigger --> Tools
    Agent -.->|"on failure: fix tool, update workflow"| WF
```

---

## The three layers

### Layer 1 — Workflows (instructions)

- **Location:** `workflows/`
- **Format:** Markdown SOPs
- **Contents per workflow:**
  - Objective
  - Required inputs
  - Which tools to call (and order)
  - Expected outputs
  - Edge cases and failure handling

Workflows are written like briefing a teammate—plain language, not code.

### Layer 2 — Agents (decision-makers)

- **Role:** Intelligent coordination only—not direct execution of brittle steps
- **Responsibilities:**
  1. Read the relevant workflow (e.g. `workflows/scrape_website.md`)
  2. Resolve required inputs (ask when ambiguous)
  3. Invoke tools in the correct sequence
  4. Handle failures gracefully (trace errors, retry policy, escalate when needed)
  5. Propose workflow updates after verified fixes (with human approval unless explicitly told otherwise)

**Rule:** Do not skip workflow → tool discipline. No “do everything in the model” shortcuts.

### Layer 3 — Tools (execution)

- **Location:** `tools/` (JavaScript)
- **Responsibilities:** API calls, data transforms, file I/O, database queries
- **Properties:** Deterministic, testable, fast

Agents discover tools by checking `tools/` before authoring new scripts.

---

## Request lifecycle (happy path)

```mermaid
sequenceDiagram
    participant U as Human
    participant A as Agent
    participant W as Workflow (markdown)
    participant T as Tool (JS)
    participant X as External APIs / DB
    participant C as Cloud deliverable

    U->>A: Request / trigger
    A->>W: Load matching SOP
    W-->>A: Inputs, tool list, outputs
    A->>A: Validate inputs (ask if missing)
    loop Per workflow step
        A->>T: Run tool with params
        T->>X: Deterministic calls
        X-->>T: Response
        T-->>A: Result / error
    end
    T->>C: Final artifact (when applicable)
    A-->>U: Summary + links to deliverables
```

---

## Failure handling & self-improvement loop

```mermaid
flowchart LR
    E[Error in tool run] --> R[Read trace + message]
    R --> F[Fix tool script]
    F --> V[Verify fix<br/>caution: paid APIs]
    V --> U[Update workflow<br/>with learnings]
    U --> N[Continue with stronger system]
```

| Step | Action |
|------|--------|
| 1 | Identify what broke |
| 2 | Fix the tool |
| 3 | Verify (confirm before re-running costly API calls) |
| 4 | Update workflow (rate limits, batch endpoints, timing) |
| 5 | Resume with documented guardrails |

Workflows are **living documents** but should not be created or overwritten without explicit approval— they are the system’s source of truth for behavior.

---

## Data & file topology

```mermaid
flowchart LR
    subgraph Local["Local (processing only)"]
        Tmp[".tmp/<br/>scrapes, exports, caches"]
        ToolsDir["tools/"]
        WfDir["workflows/"]
    end

    subgraph Secrets["Secrets (gitignored)"]
        DotEnv[".env"]
        OAuth["credentials.json, token.json"]
    end

    subgraph Durable["Durable / user-facing"]
        Cloud["Google Sheets, Slides, etc."]
    end

    ToolsDir --> Tmp
    ToolsDir --> Cloud
    ToolsDir --> DotEnv
    ToolsDir --> OAuth
```

| Class | Location | Lifetime |
|-------|----------|----------|
| Deliverables | Cloud services | Durable; user accesses directly |
| Intermediates | `.tmp/` | Regenerable; safe to delete |
| Instructions | `workflows/` | Versioned; updated after learnings |
| Execution | `tools/` | Versioned; unit-testable |
| Secrets | `.env`, OAuth JSON | Never committed elsewhere |

**Principle:** Anything you need to *use* lives in the cloud. Local disk is a processing lane only.

---

## Directory layout (target)

```
CricketIQ/
├── ARCHITECTURE.md      # This document
├── CricketIQ.md         # Agent / WAT operating instructions
├── README.md            # Project overview + web quick start
├── web/                 # React analytics dashboard (Vite)
├── workflows/           # Layer 1 — markdown SOPs
├── tools/               # Layer 3 — deterministic JS
├── .tmp/                # Disposable intermediates (gitignored)
├── .env                 # API keys (gitignored)
├── credentials.json     # Google OAuth (gitignored)
├── token.json           # Google OAuth token (gitignored)
└── (Trigger.dev app)    # Optional: scheduled / background tasks
```

---

## Background jobs (Trigger.dev)

Long-running or scheduled work can run via **Trigger.dev**:

- `node_modules` is bundled automatically on deploy—no extra config
- Use project reference `/trigger-ref` for patterns: tasks, schedules, waits, `triggerAndWait`, batch triggers, debounce, Zod schema tasks

**Suggested mapping:**

| Concern | Owner |
|---------|--------|
| When to run | Trigger.dev schedule / event |
| What to do | Workflow markdown (behavior spec) |
| How to do it | `tools/*.js` invoked from Trigger task handlers |
| Orchestration on failure | Agent or workflow-defined retry; loop back to tool fix |

```mermaid
flowchart TB
    Cron["Trigger.dev schedule / webhook"] --> Task["Task handler"]
    Task --> Tool["tools/*.js"]
    Tool --> Tmp[".tmp/"]
    Tool --> Cloud["Cloud deliverable"]
```

---

## Agent operating rules (summary)

1. **Tools first** — Search `tools/` before writing new scripts.
2. **Workflow-driven** — Never execute a multi-step job without the matching SOP.
3. **Fail forward** — Fix tools, verify, then document in workflows.
4. **Protect secrets** — Only `.env` and gitignored OAuth files.
5. **Pragmatic cloud output** — Publish what the user needs to Sheets/Slides/etc., not buried paths in `.tmp/`.

---

## Boundaries & non-goals

- **Agents do not** replace tools for API/file/DB work at scale.
- **Workflows do not** contain implementation logic—they reference tools.
- **`.tmp/` is not** a deliverable store.
- **CricketIQ.md** remains the canonical *operating* guide for agents; **ARCHITECTURE.md** is the structural map for humans and onboarding.

---

## Evolution path

As CricketIQ grows, add workflows and tools without changing the layer model:

1. New capability → new `workflows/<name>.md` + `tools/<name>.js`
2. Repeated manual agent steps → consider Trigger.dev task + same tool
3. Recurring failures → self-improvement loop updates workflow + tool

The architecture stays stable; the workflow catalog and tool library expand.
