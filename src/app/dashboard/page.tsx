
"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  Bot,
  Check,
  CircleDollarSign,
  Clock3,
  Gauge,
  Layers3,
  Plus,
  Rocket,
  Sparkles,
  Trash2,
  WandSparkles,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Workload = {
  id: number;
  name: string;
  model: string;
  requests: number;
  input: number;
  output: number;
  task: string;
  quality: string;
  cache: number;
  batch: boolean;
};

const models = [
  { name: "GPT-4.1", provider: "OpenAI", input: 2, output: 8, tier: "Frontier" },
  { name: "GPT-4.1 mini", provider: "OpenAI", input: 0.4, output: 1.6, tier: "Mid-tier" },
  { name: "GPT-4.1 nano", provider: "OpenAI", input: 0.1, output: 0.4, tier: "Budget" },
  { name: "Claude Sonnet", provider: "Anthropic", input: 3, output: 15, tier: "Frontier" },
  { name: "Claude Haiku", provider: "Anthropic", input: 0.8, output: 4, tier: "Mid-tier" },
  { name: "Gemini 2.5 Pro", provider: "Google", input: 1.25, output: 10, tier: "Frontier" },
  { name: "Gemini 2.5 Flash", provider: "Google", input: 0.3, output: 2.5, tier: "Mid-tier" },
  { name: "Mistral Large", provider: "Mistral", input: 2, output: 6, tier: "Frontier" },
  { name: "Mistral Small", provider: "Mistral", input: 0.1, output: 0.3, tier: "Budget" },
  { name: "DeepSeek V3", provider: "DeepSeek", input: 0.27, output: 1.1, tier: "Mid-tier" },
  { name: "Llama 3.3 70B", provider: "Groq", input: 0.59, output: 0.79, tier: "Mid-tier" },
];

const initial: Workload[] = [
  {
    id: 1,
    name: "Customer support",
    model: "GPT-4.1",
    requests: 100000,
    input: 1200,
    output: 300,
    task: "Chat",
    quality: "Good enough",
    cache: 30,
    batch: false,
  },
  {
    id: 2,
    name: "Document summaries",
    model: "Claude Sonnet",
    requests: 25000,
    input: 3000,
    output: 700,
    task: "Summarisation",
    quality: "Good enough",
    cache: 20,
    batch: true,
  },
];

const STORAGE_KEY = "tokenpilot-workloads";

const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

const cost = (w: Workload, m: (typeof models)[number]) =>
  (w.requests * (w.input * m.input + w.output * m.output)) / 1_000_000;

const qualityRank = (tier: string) =>
  tier === "Frontier" ? 3 : tier === "Mid-tier" ? 2 : 1;

export default function Home() {
  const [workloads, setWorkloads] = useState<Workload[]>(initial);
  const [hydrated, setHydrated] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [rocket, setRocket] = useState(false);
  const [cacheEnabled, setCacheEnabled] = useState(true);
  const [batchEnabled, setBatchEnabled] = useState(true);
  const [routingEnabled, setRoutingEnabled] = useState(true);
  const [capacityEnabled, setCapacityEnabled] = useState(false);
  const [toast, setToast] = useState("");

  const reduceMotion = useReducedMotion();

  // Load saved workloads once when the page mounts.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setWorkloads(parsed as Workload[]);
        } else {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Storage may be unavailable in restricted browser environments.
      }
    } finally {
      setHydrated(true);
    }
  }, []);

  // Save workloads only after initial hydration.
  useEffect(() => {
    if (!hydrated) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch (error) {
      console.error("Unable to save workloads:", error);
    }
  }, [workloads, hydrated]);

  // Run the rocket animation only once per browser session.
  useEffect(() => {
    if (reduceMotion) return;

    try {
      if (window.sessionStorage.getItem("tokenpilot-launched")) {
        return;
      }

      window.sessionStorage.setItem("tokenpilot-launched", "yes");
    } catch {
      // Continue without session persistence if storage is unavailable.
    }

    const startTimer = window.setTimeout(() => {
      setRocket(true);
    }, 0);

    const stopTimer = window.setTimeout(() => {
      setRocket(false);
    }, 2400);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(stopTimer);
    };
  }, [reduceMotion]);

  const results = useMemo(
    () =>
      workloads.map((w) => {
        const current = models.find((m) => m.name === w.model) ?? models[0];

        const minTier =
          w.quality === "Must stay frontier"
            ? 3
            : w.quality === "Good enough"
              ? 2
              : 1;

        const choices = models.filter((m) => qualityRank(m.tier) >= minTier);

        const recommended =
          [...choices].sort((a, b) => cost(w, a) - cost(w, b))[0] ?? current;

        const base = cost(w, current);
        const modelCost = cost(w, recommended);

        const cacheSaving = cacheEnabled
          ? modelCost * (Math.min(100, Math.max(0, w.cache)) / 100) * 0.5
          : 0;

        const afterCache = Math.max(0, modelCost - cacheSaving);

        const batchSaving =
          batchEnabled && w.batch ? afterCache * 0.5 : 0;

        const afterBatch = Math.max(0, afterCache - batchSaving);

        const routingSaving = routingEnabled ? afterBatch * 0.12 : 0;

        const afterRouting = Math.max(0, afterBatch - routingSaving);

        const capacitySaving = capacityEnabled ? afterRouting * 0.2 : 0;

        const optimised = Math.max(0, afterRouting - capacitySaving);

        return {
          w,
          current,
          recommended,
          base,
          modelCost,
          cacheSaving,
          batchSaving,
          routingSaving,
          capacitySaving,
          optimised,
          saving: Math.max(0, base - optimised),
          alternatives: [...choices]
            .sort((a, b) => cost(w, a) - cost(w, b))
            .slice(0, 3),
        };
      }),
    [workloads, cacheEnabled, batchEnabled, routingEnabled, capacityEnabled]
  );

  const total = results.reduce((s, r) => s + r.base, 0);
  const optimised = results.reduce((s, r) => s + r.optimised, 0);
  const savings = total - optimised;
  const pct = total ? (savings / total) * 100 : 0;

  const waterfall = [
    {
      name: "Model choice",
      value: results.reduce((s, r) => s + r.base - r.modelCost, 0),
    },
    {
      name: "Caching",
      value: results.reduce((s, r) => s + r.cacheSaving, 0),
    },
    {
      name: "Batch",
      value: results.reduce((s, r) => s + r.batchSaving, 0),
    },
    {
      name: "Routing",
      value: results.reduce((s, r) => s + r.routingSaving, 0),
    },
    {
      name: "Capacity",
      value: results.reduce((s, r) => s + r.capacitySaving, 0),
    },
  ];

  const chartColors = [
    "#a78bfa",
    "#67e8f9",
    "#38bdf8",
    "#818cf8",
    "#34d399",
  ];

  function update(
    id: number,
    field: keyof Workload,
    value: string | number | boolean
  ) {
    setWorkloads((items) =>
      items.map((w) => (w.id === id ? { ...w, [field]: value } : w))
    );
  }

  function addWorkload() {
    setWorkloads((items) => [
      ...items,
      {
        id: Date.now(),
        name: "New workload",
        model: "GPT-4.1 mini",
        requests: 10000,
        input: 1000,
        output: 300,
        task: "Chat",
        quality: "Good enough",
        cache: 0,
        batch: false,
      },
    ]);
  }

  function celebrateResults() {
    setCelebrate(true);
    setToast("Optimisation recalculated successfully");

    window.setTimeout(() => setCelebrate(false), 1100);
    window.setTimeout(() => setToast(""), 3000);
  }

  const field =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white outline-none transition focus:border-cyan-300/60";

  const label = "block text-xs font-medium text-slate-400";

  return (
    <main className="relative min-h-screen overflow-hidden pb-20 text-slate-100">
      <div className="ambient-bg" />
      <div className="grid-overlay" />

      <AnimatePresence>
        {rocket && (
          <motion.div
            initial={{ x: "-10vw", y: "85vh", opacity: 0, rotate: -35 }}
            animate={{
              x: "110vw",
              y: "-15vh",
              opacity: [0, 1, 1, 0],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2, ease: "easeInOut" }}
            className="pointer-events-none fixed bottom-0 left-0 z-50 text-cyan-200"
          >
            <Rocket
              size={42}
              className="drop-shadow-[0_0_18px_#65e6f5]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#080b16]/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 lg:px-9">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 to-violet-500 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Zap size={22} fill="currentColor" />
            </div>

            <div>
              <div className="text-xl font-black tracking-tight">
                tokenpilot<span className="text-cyan-300">.</span>
              </div>
              <div className="text-[10px] uppercase tracking-[.25em] text-slate-500">
                LLM cost intelligence
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-2 text-xs text-emerald-300 sm:flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Workspace active
            </span>

            <button
              onClick={() =>
                document
                  .getElementById("workloads")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-300/50 hover:text-cyan-200"
            >
              My workloads <ArrowRight size={13} className="ml-1 inline" />
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1500px] px-5 pt-10 lg:px-9 lg:pt-14">
        <section className="mb-9 grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.07] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.18em] text-violet-200">
              <Sparkles size={13} /> Your AI spend command centre
            </div>

            <h1 className="max-w-3xl text-4xl font-black leading-[1.12] tracking-tight sm:text-6xl">
              Make every token{" "}
              <span className="gradient-text soft-glow">count.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
              Find the smartest model for every workload. Reveal hidden
              savings, protect quality, and make every AI dollar work harder.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() =>
                  document
                    .getElementById("workloads")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="rounded-xl bg-gradient-to-r from-cyan-300 to-sky-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5"
              >
                Optimise my stack{" "}
                <ArrowRight className="ml-2 inline" size={16} />
              </button>

              <span className="flex items-center gap-2 px-2 text-xs text-slate-500">
                <Activity size={14} className="text-cyan-300" />
                Deterministic cost analysis
              </span>
            </div>
          </div>

          <div className="glass-panel glow-border float-slow hidden w-64 rounded-3xl p-6 lg:block">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-xl bg-violet-400/10 p-3 text-violet-200">
                <Bot size={26} />
              </div>
              <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-[10px] text-emerald-300">
                READY
              </span>
            </div>

            <p className="text-sm font-bold">Your optimisation copilot</p>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Compare models, test scenarios and uncover opportunities across
              your AI stack.
            </p>

            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-cyan-300 to-violet-400" />
            </div>

            <p className="mt-2 text-[10px] text-slate-500">
              Analysis workspace ready
            </p>
          </div>
        </section>

        <section className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Current monthly spend",
              value: money(total),
              note: "Across your workloads",
              icon: CircleDollarSign,
              color: "text-slate-100",
            },
            {
              title: "Optimised estimate",
              value: money(optimised),
              note: "After selected levers",
              icon: Gauge,
              color: "text-cyan-200",
            },
            {
              title: "Potential savings",
              value: money(savings),
              note: `${pct.toFixed(1)}% estimated reduction`,
              icon: ArrowDownRight,
              color: "text-emerald-300",
            },
            {
              title: "Annual opportunity",
              value: money(savings * 12),
              note: "If usage stays consistent",
              icon: Activity,
              color: "text-violet-200",
            },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={reduceMotion ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-panel rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/20"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="text-xs text-slate-400">{item.title}</span>
                <item.icon size={18} className={item.color} />
              </div>

              <div
                className={`text-3xl font-bold tracking-tight ${item.color}`}
              >
                {item.value}
              </div>

              <div className="mt-2 text-[11px] text-slate-500">
                {item.note}
              </div>
            </motion.div>
          ))}
        </section>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/15 bg-amber-300/[0.045] px-4 py-3">
          <div className="flex items-center gap-3">
            <Clock3 size={17} className="text-amber-200" />
            <div>
              <p className="text-xs font-semibold text-amber-100">
                Sample pricing mode
              </p>
              <p className="text-[11px] text-slate-400">
                Illustrative prices and savings assumptions — not verified
                live provider quotes.
              </p>
            </div>
          </div>

          <span className="rounded-full border border-amber-300/20 px-3 py-1 text-[10px] text-amber-200">
            Verification pending
          </span>
        </div>

        <section
          id="workloads"
          className="glass-panel mb-7 rounded-3xl p-5 sm:p-7"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-cyan-300">
                <Layers3 size={14} /> Workload intelligence
              </div>

              <h2 className="text-2xl font-bold">Your AI workloads</h2>

              <p className="mt-1 text-sm text-slate-400">
                Edit usage patterns and see recommendations update instantly.
              </p>
            </div>

            <button
              onClick={addWorkload}
              className="rounded-xl bg-cyan-300 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-200"
            >
              <Plus size={16} className="mr-1 inline" /> Add workload
            </button>
          </div>

          <div className="space-y-5">
            {results.map(
              (
                {
                  w,
                  current,
                  recommended,
                  base,
                  optimised: opt,
                  saving,
                  alternatives,
                },
                index
              ) => (
                <motion.div
                  layout
                  key={w.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#090e1a]/80 p-4 sm:p-6"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-200">
                        {index + 1}
                      </div>

                      <input
                        aria-label="Workload name"
                        value={w.name}
                        onChange={(e) =>
                          update(w.id, "name", e.target.value)
                        }
                        className="w-full max-w-xs bg-transparent font-semibold outline-none focus:text-cyan-200"
                      />
                    </div>

                    <button
                      aria-label="Remove workload"
                      onClick={() =>
                        setWorkloads((items) =>
                          items.filter((x) => x.id !== w.id)
                        )
                      }
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-red-400/10 hover:text-red-300"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <label className={label}>
                      Current model
                      <select
                        className={field}
                        value={w.model}
                        onChange={(e) =>
                          update(w.id, "model", e.target.value)
                        }
                      >
                        {models.map((m) => (
                          <option key={m.name} value={m.name}>
                            {m.name} · {m.provider}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className={label}>
                      Monthly requests
                      <input
                        className={field}
                        type="number"
                        min="0"
                        value={w.requests}
                        onChange={(e) =>
                          update(
                            w.id,
                            "requests",
                            Math.max(0, Number(e.target.value))
                          )
                        }
                      />
                    </label>

                    <label className={label}>
                      Input tokens / request
                      <input
                        className={field}
                        type="number"
                        min="0"
                        value={w.input}
                        onChange={(e) =>
                          update(
                            w.id,
                            "input",
                            Math.max(0, Number(e.target.value))
                          )
                        }
                      />
                    </label>

                    <label className={label}>
                      Output tokens / request
                      <input
                        className={field}
                        type="number"
                        min="0"
                        value={w.output}
                        onChange={(e) =>
                          update(
                            w.id,
                            "output",
                            Math.max(0, Number(e.target.value))
                          )
                        }
                      />
                    </label>

                    <label className={label}>
                      Task type
                      <select
                        className={field}
                        value={w.task}
                        onChange={(e) =>
                          update(w.id, "task", e.target.value)
                        }
                      >
                        {[
                          "Chat",
                          "Classification / extraction",
                          "Summarisation",
                          "Code generation",
                          "RAG / Q&A",
                          "Agentic / multi-step",
                        ].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>

                    <label className={label}>
                      Quality guardrail
                      <select
                        className={field}
                        value={w.quality}
                        onChange={(e) =>
                          update(w.id, "quality", e.target.value)
                        }
                      >
                        {[
                          "Must stay frontier",
                          "Good enough",
                          "Cheapest that works",
                        ].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>

                    <label className={label}>
                      Repeated input prefix · {w.cache}%
                      <input
                        aria-label="Repeated input prefix percentage"
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={w.cache}
                        onChange={(e) =>
                          update(w.id, "cache", Number(e.target.value))
                        }
                        className="mt-5 w-full accent-cyan-300"
                      />
                    </label>

                    <label className="flex items-center gap-3 self-end rounded-xl border border-white/10 bg-[#111827] p-3 text-sm text-slate-300">
                      <input
                        type="checkbox"
                        checked={w.batch}
                        onChange={(e) =>
                          update(w.id, "batch", e.target.checked)
                        }
                        className="h-4 w-4 accent-cyan-300"
                      />
                      Can wait up to 24 hours
                    </label>
                  </div>

                  <div className="mt-5 grid gap-3 border-t border-white/[0.07] pt-5 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] text-slate-500">
                        Current monthly cost
                      </p>
                      <p className="mt-1 text-lg font-bold">{money(base)}</p>
                      <p className="text-[10px] text-slate-500">
                        {current.name}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500">
                        Suggested model
                      </p>
                      <p className="mt-1 text-lg font-bold text-cyan-200">
                        {recommended.name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {recommended.tier} · {recommended.provider}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500">
                        Estimated monthly savings
                      </p>
                      <p className="mt-1 text-lg font-bold text-emerald-300">
                        {money(saving)}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Optimised estimate: {money(opt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-white/[0.025] p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-300">
                        Top model options
                      </p>
                      <span className="text-[10px] text-slate-500">
                        Quality guardrail: {w.quality}
                      </span>
                    </div>

                    <div className="grid gap-2 md:grid-cols-3">
                      {alternatives.map((m, i) => (
                        <button
                          key={m.name}
                          onClick={() => update(w.id, "model", m.name)}
                          className={`rounded-xl border p-3 text-left transition hover:border-cyan-300/40 ${
                            m.name === recommended.name
                              ? "border-cyan-300/30 bg-cyan-300/[0.06]"
                              : "border-white/[0.07] bg-[#0b101b]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold">
                              {m.name}
                            </span>
                            {i === 0 && (
                              <span className="text-[9px] text-emerald-300">
                                LOWEST COST
                              </span>
                            )}
                          </div>

                          <div className="mt-2 text-sm font-bold text-cyan-200">
                            {money(cost(w, m))}
                            <span className="text-[10px] font-normal text-slate-500">
                              {" "}
                              / mo
                            </span>
                          </div>

                          <div className="mt-1 text-[10px] text-slate-500">
                            {m.tier} · {m.provider}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )
            )}
          </div>
        </section>

        <section className="mb-7 grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
          <div className="glass-panel rounded-3xl p-5 sm:p-7">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-violet-200">
              <Activity size={15} /> Explainable savings engine
            </div>

            <h2 className="text-xl font-bold">
              Where your savings come from
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Sequential estimates: each lever applies to the remaining spend,
              avoiding overlapping discounts.
            </p>

            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={waterfall}
                  margin={{ top: 10, right: 8, left: 0, bottom: 4 }}
                >
                  <CartesianGrid stroke="#ffffff0c" vertical={false} />

                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => "$" + Math.round(v)}
                  />

                  <Tooltip
                    cursor={{ fill: "#ffffff08" }}
                    contentStyle={{
                      background: "#111827",
                      border: "1px solid #ffffff18",
                      borderRadius: 12,
                      color: "#fff",
                    }}
                    formatter={(v) => [money(Number(v)), "Estimated savings"]}
                  />

                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {waterfall.map((_, i) => (
                      <Cell key={i} fill={chartColors[i]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {waterfall.map((x, i) => (
                <div
                  key={x.name}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 text-slate-400">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: chartColors[i] }}
                    />
                    {x.name}
                  </span>

                  <span className="font-semibold text-slate-200">
                    {money(x.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-5 sm:p-7">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-cyan-200">
              <WandSparkles size={15} /> What-if simulator
            </div>

            <h2 className="text-xl font-bold">Tune your savings</h2>

            <p className="mt-1 text-xs text-slate-400">
              Switch optimisation levers on or off and see the estimate
              recalculate.
            </p>

            <div className="mt-6 space-y-3">
              {[
                {
                  name: "Prompt caching",
                  desc: "Reduce repeated-prefix input costs",
                  value: cacheEnabled,
                  set: setCacheEnabled,
                  icon: Layers3,
                },
                {
                  name: "Batch processing",
                  desc: "Use eligible asynchronous discounts",
                  value: batchEnabled,
                  set: setBatchEnabled,
                  icon: Clock3,
                },
                {
                  name: "Intelligent routing",
                  desc: "Assumed 12% saving from easy requests",
                  value: routingEnabled,
                  set: setRoutingEnabled,
                  icon: Activity,
                },
                {
                  name: "Committed capacity",
                  desc: "Assumed 20% discount on remaining spend",
                  value: capacityEnabled,
                  set: setCapacityEnabled,
                  icon: Gauge,
                },
              ].map((x) => (
                <button
                  key={x.name}
                  onClick={() => x.set(!x.value)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#0b101b] p-4 text-left transition hover:border-cyan-300/25"
                >
                  <span className="flex items-center gap-3">
                    <span className="rounded-lg bg-violet-400/10 p-2 text-violet-200">
                      <x.icon size={17} />
                    </span>

                    <span>
                      <span className="block text-xs font-semibold">
                        {x.name}
                      </span>
                      <span className="mt-1 block text-[10px] text-slate-500">
                        {x.desc}
                      </span>
                    </span>
                  </span>

                  <span
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      x.value ? "bg-cyan-400" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                        x.value ? "left-6" : "left-1"
                      }`}
                    />
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-emerald-300/15 bg-emerald-300/[0.05] p-5">
              <p className="text-xs text-emerald-200">
                Projected monthly savings
              </p>

              <p className="mt-2 text-4xl font-black text-emerald-300">
                {money(savings)}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {pct.toFixed(1)}% reduction against current spend
              </p>

              <button
                onClick={celebrateResults}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-cyan-300 to-violet-400 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110"
              >
                <Sparkles size={15} className="mr-2 inline" />
                Recalculate optimisation
              </button>
            </div>
          </div>
        </section>

        <section className="glass-panel mb-7 rounded-3xl p-5 sm:p-7">
          <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-emerald-200">
            <Check size={15} /> Your action plan
          </div>

          <h2 className="text-xl font-bold">Recommended next moves</h2>

          <p className="mt-1 text-xs text-slate-400">
            Prioritised actions based on the selected workload assumptions.
          </p>

          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {[
              {
                title: "Review model downgrades",
                desc: "Run a task-specific quality evaluation before switching models.",
                effort: "Medium effort",
                impact: money(waterfall[0].value),
              },
              {
                title: "Enable prompt caching",
                desc: "Identify repeated system prompts and shared context prefixes.",
                effort: "Low effort",
                impact: money(waterfall[1].value),
              },
              {
                title: "Move eligible work to batch",
                desc: "Shift non-urgent workloads to asynchronous processing.",
                effort: "Low effort",
                impact: money(waterfall[2].value),
              },
            ].map((x, i) => (
              <div
                key={x.title}
                className="rounded-2xl border border-white/[0.08] bg-[#0b101b] p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="rounded-lg bg-emerald-300/10 px-2 py-1 text-[10px] text-emerald-200">
                    PRIORITY 0{i + 1}
                  </span>

                  <span className="text-[10px] text-slate-500">
                    {x.effort}
                  </span>
                </div>

                <h3 className="text-sm font-bold">{x.title}</h3>

                <p className="mt-2 min-h-10 text-xs leading-5 text-slate-400">
                  {x.desc}
                </p>

                <div className="mt-4 border-t border-white/[0.07] pt-3">
                  <p className="text-[10px] text-slate-500">
                    Potential monthly impact
                  </p>

                  <p className="mt-1 text-lg font-bold text-emerald-300">
                    {x.impact}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-bold">
              tokenpilot<span className="text-cyan-300">.</span>
            </p>

            <p className="mt-1 text-[10px] text-slate-500">
              Spend smarter. Scale further.
            </p>
          </div>

          <p className="max-w-xl text-[10px] leading-5 text-slate-500">
            Prototype estimates use illustrative model prices and optimisation
            assumptions. Actual pricing, cache eligibility, batch discounts,
            routing outcomes and committed-capacity terms vary by provider.
            Validate before making production changes.
          </p>
        </footer>
      </div>

      <AnimatePresence>
        {celebrate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
          >
            <div className="rounded-3xl border border-cyan-200/30 bg-[#10172a]/95 px-9 py-7 text-center shadow-2xl shadow-cyan-500/20">
              <motion.div
                initial={{ scale: 0.2, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                className="mb-3 text-5xl"
              >
                🚀
              </motion.div>

              <p className="text-lg font-bold text-white">
                Optimisation complete!
              </p>

              <p className="mt-1 text-sm text-emerald-300">
                Your savings estimate has been refreshed.
              </p>

              <div className="mt-3 text-2xl">✨ 🎉 💫</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 right-6 z-50 rounded-xl border border-emerald-300/20 bg-[#101b25] px-4 py-3 text-xs text-emerald-200 shadow-xl"
          >
            <Check size={14} className="mr-2 inline" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
