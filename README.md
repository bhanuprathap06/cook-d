# cook'd

a private, offline-first academic dashboard for students. attendance, marks,
timetable, assignments, focus timer, and smart alerts — all in one place.

inspired by [ratio-d](https://github.com/projectakshith/ratio-d), rebuilt from
scratch with a new design system and extra features.

## what's inside

- **attendance tracker** — per-subject status (safe / warn / danger / cooked),
  with margin math that tells you how many classes you can miss or need to
  attend in a row to recover.
- **marks + GPA** — weighted course scores and a live projected GPA based on
  current marks.
- **timetable** — clean weekly grid, highlights today.
- **assignments** — lightweight to-do list with per-subject tagging, priorities,
  and due-soon signals. stored locally.
- **focus timer** — 25/5 pomodoro with subject tagging, a streak counter, and
  session history. fires a notification when a cycle ends.
- **what-if calculator** — toggle hypothetical grades on any course, see your
  simulated GPA move in real time.
- **smart notifications** — opt-in local alerts for attendance-at-risk subjects,
  exams within 48 hours, and assignments due tomorrow.
- **5 themes out of the box** — minimalist (light + dark), brutalist, gojo, and
  matcha. themed entirely through CSS variables.
- **AI agents (local, via ollama)** — four specialized agents that reason about
  your actual academic data. nothing leaves your laptop:
  - 📚 **study buddy** — patient tutor for any subject.
  - 🗓️ **plan architect** — generates day-by-day exam study plans.
  - ✂️ **notes distiller** — turns rough notes into clean summaries + practice Qs.
  - 🎯 **coach** — daily, data-driven advice on what to focus on.

## stack

next.js 16 (app router) · react 19 · typescript · tailwind v4 ·
framer motion · radix ui · next-themes · recharts · zod + react-hook-form

## run it

```bash
npm install
npm run dev
```

open [http://localhost:3000](http://localhost:3000).

### enable AI agents

agents run on a local [ollama](https://ollama.com) daemon (no cloud, no
account). after installing ollama:

```bash
ollama pull llama3.2          # any small chat model works (~2GB)
ollama serve                  # daemon at http://localhost:11434
```

open cook&rsquo;d → settings → AI agents and confirm the green "connected" badge.
the daily coach blurb on the dashboard will start filling in.

#### troubleshooting

| symptom | what it means | fix |
| --- | --- | --- |
| "couldn&rsquo;t reach the ollama daemon" | the daemon isn&rsquo;t running | run `ollama serve` |
| "no such file or directory" | ollama binary isn&rsquo;t on PATH | reinstall from [ollama.com](https://ollama.com) |
| "model X isn&rsquo;t installed" | model not pulled yet | run `ollama pull <model>` |
| "connected, 0 models" | daemon up, no models | run `ollama pull llama3.2` |

## project structure

```
src/
├── app/
│   ├── (app)/          # authed/app routes (dashboard, attendance, etc.)
│   ├── globals.css     # design tokens (tailwind v4 @theme)
│   ├── layout.tsx      # root layout + fonts + theme provider
│   └── page.tsx        # landing
├── components/         # AppShell, ThemeProvider, ThemeSwitcher, icons
├── context/            # AppContext (mock data wiring)
├── data/mock.ts        # demo academia payload
├── hooks/              # useSmartNotifications
├── lib/                # attendance math, gpa math, storage, utils
└── types/              # domain types
```

## data

cook'd currently ships with mock data so the UI is usable out of the box.
the next step is a FastAPI backend (like ratio-d uses) for real portal
integration — coming soon.

## credits

design direction, math, and some logic patterns adapted from
[ratio-d](https://github.com/projectakshith/ratio-d) by projectakshith.
