"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { ProblemView } from "@/core/problems";
import { ArrowLeftIcon, ArrowRightIcon, ClansIcon, HubIcon, PlusIcon, RadarIcon, SensorsIcon, TuneIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { facingText, IMPACT_LABELS, STATUS_LABELS } from "../problems/labels";

type Props = {
  problems: ProblemView[];
  clanCount: number;
  mode?: "home" | "fullscreen";
};

type Node3D = {
  problem: ProblemView;
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
  glow: string;
  category: "unresolved" | "inquest" | "bounty" | "verified";
};

type ProjectedNode = Node3D & {
  sx: number;
  sy: number;
  scale: number;
  depth: number;
};

type Bridge = {
  a: ProblemView;
  b: ProblemView;
  sharedTag: string;
  affinity: number;
};

const SAMPLE_PROBLEMS: ProblemView[] = [
  {
    id: "sample-p8921",
    title: "Cross-platform Audio Latency & Clock Drift in WebRTC Collaborative DAWs",
    description:
      "Discovered jitter accumulation across Chrome and Safari AudioWorklet threads during 48kHz audio buffer round-trips. Clock skew exceeds 42ms after 120s of synchronized multi-track playback.",
    whoExperiences: "Sound architects, live jam musicians & distributed podcast directors",
    workaround: "Freezing stems to disk and syncing ZIP archives out-of-band",
    frequency: "daily",
    impact: "critical",
    tags: ["audio", "webrtc", "wasm"],
    author: { id: "sample-1", name: "Marcus Vance", avatarUrl: null },
    createdAt: new Date("2026-11-22T10:00:00Z"),
    updatedAt: new Date("2026-11-27T10:00:00Z"),
    facingCount: 34,
    validated: true,
    status: "being_solved",
  },
  {
    id: "sample-p9014",
    title: "V8 TypedArray Deserialization Hang Under Sustained AudioWorklet Load",
    description:
      "Main-thread structured cloning stalls audio worker buffers when transferring multi-channel Float32Array frames faster than 120Hz.",
    whoExperiences: "Browser audio engine & WebAssembly developers",
    workaround: "Downsampling buffer telemetry before worker postMessage",
    frequency: "daily",
    impact: "critical",
    tags: ["wasm", "audio", "memory"],
    author: { id: "sample-2", name: "Elena Rostova", avatarUrl: null },
    createdAt: new Date("2026-11-24T10:00:00Z"),
    updatedAt: new Date("2026-11-27T10:00:00Z"),
    facingCount: 19,
    validated: false,
    status: "open",
  },
  {
    id: "sample-p8742",
    title: "Yjs CRDT Tombstone Bloom Inflation Beyond 10k Concurrent Edits",
    description:
      "Long-lived collaborative rooms accumulate tombstone metadata faster than GC compaction, inflating snapshot payloads above 8.4 MB.",
    whoExperiences: "Local-first & real-time multiplayer workspace engineers",
    workaround: "Periodic manual document snapshot re-seeding",
    frequency: "weekly",
    impact: "high",
    tags: ["crdt", "wasm", "realtime"],
    author: { id: "sample-3", name: "Sarah Jenkins", avatarUrl: null },
    createdAt: new Date("2026-11-25T10:00:00Z"),
    updatedAt: new Date("2026-11-27T10:00:00Z"),
    facingCount: 14,
    validated: false,
    status: "being_solved",
  },
  {
    id: "sample-p8109",
    title: "Cyclic Reasoning Deadlocks in ReAct Multi-Turn Coding Agents",
    description:
      "Sub-agent tool loops inject stale AST assumptions across turns, causing autonomous patches to oscillate endlessly without convergence.",
    whoExperiences: "AI agent infrastructure & developer tooling teams",
    workaround: "Hard turn-limit cutoffs and manual context pruning",
    frequency: "daily",
    impact: "high",
    tags: ["agents", "ast", "realtime"],
    author: { id: "sample-4", name: "Arjun Rao", avatarUrl: null },
    createdAt: new Date("2026-11-26T10:00:00Z"),
    updatedAt: new Date("2026-11-27T10:00:00Z"),
    facingCount: 22,
    validated: true,
    status: "open",
  },
  {
    id: "sample-p7940",
    title: "Silent Schema Lockups in Multi-Tenant Postgres Catalog Migrations",
    description:
      "Concurrent RLS partition queries queue behind brief DDL locks, triggering 504 gateway timeouts without surfacing lock-wait telemetry.",
    whoExperiences: "Multi-tenant SaaS & Supabase backend engineers",
    workaround: "Scheduling migrations at 3 AM with connection drainers",
    frequency: "weekly",
    impact: "high",
    tags: ["postgres", "crdt", "agents"],
    author: { id: "sample-5", name: "Priya Nair", avatarUrl: null },
    createdAt: new Date("2026-11-26T12:00:00Z"),
    updatedAt: new Date("2026-11-27T14:00:00Z"),
    facingCount: 16,
    validated: true,
    status: "being_solved",
  },
  {
    id: "sample-p7812",
    title: "Mobile 5G-to-WiFi Handoff Drops Live Room Socket Subscriptions",
    description:
      "Switching radio interfaces leaves stale WebSocket channels open for 30s before heartbeat expiry, causing missed task board updates.",
    whoExperiences: "Mobile field teams collaborating in real-time Rooms",
    workaround: "Manual pull-to-refresh after switching networks",
    frequency: "daily",
    impact: "medium",
    tags: ["realtime", "webrtc", "mobile"],
    author: { id: "sample-6", name: "Devon Brooks", avatarUrl: null },
    createdAt: new Date("2026-11-27T08:00:00Z"),
    updatedAt: new Date("2026-11-27T16:00:00Z"),
    facingCount: 9,
    validated: false,
    status: "open",
  },
];

function hashCode(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function classifyNode(p: ProblemView): { color: string; glow: string; category: Node3D["category"] } {
  if (p.validated) {
    return { color: "#10B981", glow: "rgba(16, 185, 129, 0.45)", category: "verified" };
  }
  if (p.status === "being_solved") {
    return { color: "#3B82F6", glow: "rgba(59, 130, 246, 0.5)", category: "inquest" };
  }
  if (p.impact === "critical" || p.impact === "high") {
    return { color: "#F59E0B", glow: "rgba(245, 158, 11, 0.45)", category: "bounty" };
  }
  return { color: "#EF4444", glow: "rgba(239, 68, 68, 0.45)", category: "unresolved" };
}

export function Universe3DWorkspace({ problems, clanCount, mode = "fullscreen" }: Props) {
  const isHome = mode === "home";
  const isPreview = problems.length === 0;
  const dataset = isPreview ? SAMPLE_PROBLEMS : problems;

  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [affinityDensity, setAffinityDensity] = useState<number>(82);
  const [selectedId, setSelectedId] = useState<string>(dataset[0]?.id ?? "");
  const [autoOrbit, setAutoOrbit] = useState<boolean>(true);
  const [isolateSubgraph, setIsolateSubgraph] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbitRef = useRef({ yaw: 0.42, pitch: 0.24, zoom: 1 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; moved: boolean }>({
    active: false,
    x: 0,
    y: 0,
    moved: false,
  });
  const projectedRef = useRef<ProjectedNode[]>([]);

  const domainTags = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of dataset) {
      for (const t of p.tags) map.set(t, (map.get(t) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [dataset]);

  const filteredProblems = useMemo(() => {
    if (selectedTag === "all") return dataset;
    return dataset.filter((p) => p.tags.includes(selectedTag));
  }, [dataset, selectedTag]);

  const nodes3D = useMemo<Node3D[]>(() => {
    return filteredProblems.map((p, idx) => {
      const h = hashCode(p.id);
      const phi = Math.acos(1 - (2 * (idx + 0.5)) / Math.max(1, filteredProblems.length));
      const theta = Math.PI * (1 + Math.sqrt(5)) * idx + (h % 40) * 0.03;
      const dist = 165 + ((h % 95) + idx * 13) % 115;
      const style = classifyNode(p);
      return {
        problem: p,
        x: Math.sin(phi) * Math.cos(theta) * dist,
        y: Math.cos(phi) * dist * 0.68,
        z: Math.sin(phi) * Math.sin(theta) * dist,
        radius: Math.min(12.5, 6 + Math.sqrt(Math.max(1, p.facingCount)) * 1.1),
        ...style,
      };
    });
  }, [filteredProblems]);

  const bridges = useMemo<Bridge[]>(() => {
    const list: Bridge[] = [];
    for (let i = 0; i < filteredProblems.length; i++) {
      for (let j = i + 1; j < filteredProblems.length; j++) {
        const a = filteredProblems[i];
        const b = filteredProblems[j];
        const shared = a.tags.filter((t) => b.tags.includes(t));
        if (shared.length > 0) {
          const affinity = Math.min(99, 76 + shared.length * 9 + (hashCode(a.id + b.id) % 10));
          list.push({ a, b, sharedTag: shared[0], affinity });
        }
      }
    }
    list.sort((x, y) => y.affinity - x.affinity);
    const keepCount = Math.max(1, Math.ceil((list.length * affinityDensity) / 100));
    return list.slice(0, keepCount);
  }, [filteredProblems, affinityDensity]);

  const selectedProblem = useMemo(
    () => filteredProblems.find((p) => p.id === selectedId) ?? filteredProblems[0] ?? null,
    [filteredProblems, selectedId],
  );

  const counts = useMemo(() => {
    const res = { unresolved: 0, inquest: 0, bounty: 0, verified: 0 };
    for (const n of nodes3D) res[n.category]++;
    return res;
  }, [nodes3D]);

  const radarTop = useMemo(
    () => [...filteredProblems].sort((a, b) => b.facingCount - a.facingCount).slice(0, 3),
    [filteredProblems],
  );

  // Live 60fps 3D Canvas Loop with collision-free pill labels
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let tick = 0;

    const stars = Array.from({ length: 90 }, (_, i) => ({
      x: ((i * 73) % 1000) / 1000 - 0.5,
      y: ((i * 137) % 1000) / 1000 - 0.5,
      z: ((i * 211) % 1000) / 1000 - 0.5,
      size: (i % 3) * 0.55 + 0.6,
    }));

    const render = () => {
      tick += 0.016;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      if (autoOrbit && !dragRef.current.active) {
        orbitRef.current.yaw += 0.0018;
      }

      const { yaw, pitch, zoom } = orbitRef.current;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      // Ambient 3D starfield
      for (const s of stars) {
        const rx = s.x * 820 * cosY - s.z * 820 * sinY;
        const rz = s.x * 820 * sinY + s.z * 820 * cosY;
        const ry = s.y * 560 * cosP - rz * sinP;
        const persp = (660 / (660 - rz)) * zoom;
        const px = cx + rx * persp;
        const py = cy + ry * persp;
        if (px >= 0 && px <= w && py >= 0 && py <= h) {
          ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
          ctx.beginPath();
          ctx.arc(px, py, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Faint orbital rings
      ctx.strokeStyle = "rgba(148, 163, 184, 0.11)";
      ctx.lineWidth = 1;
      for (const ringR of [160, 265, 370]) {
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy,
          ringR * zoom,
          ringR * zoom * Math.max(0.28, Math.abs(Math.sin(pitch + 0.45))),
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }

      // Project 3D nodes
      const projected: ProjectedNode[] = nodes3D.map((n) => {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.x * sinY + n.z * cosY;
        const y2 = n.y * cosP - z1 * sinP;
        const z2 = n.y * sinP + z1 * cosP;
        const persp = (740 / Math.max(190, 740 - z2)) * zoom;
        return {
          ...n,
          sx: cx + x1 * persp,
          sy: cy + y2 * persp,
          scale: persp,
          depth: z2,
        };
      });

      projected.sort((a, b) => a.depth - b.depth);
      projectedRef.current = projected;
      const byId = new Map(projected.map((p) => [p.problem.id, p]));

      // Edges
      for (const edge of bridges) {
        const pa = byId.get(edge.a.id);
        const pb = byId.get(edge.b.id);
        if (!pa || !pb) continue;
        const touchesSelected =
          selectedProblem && (pa.problem.id === selectedProblem.id || pb.problem.id === selectedProblem.id);
        if (isolateSubgraph && !touchesSelected) continue;

        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        if (touchesSelected) {
          ctx.strokeStyle = "rgba(59, 130, 246, 0.72)";
          ctx.lineWidth = 1.6;
        } else {
          ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
          ctx.lineWidth = 0.9;
        }
        ctx.stroke();
      }

      // Draw spheres first
      for (const n of projected) {
        const isSelected = selectedProblem?.id === n.problem.id;
        const connectedToSelected =
          !isolateSubgraph ||
          isSelected ||
          bridges.some(
            (e) =>
              (e.a.id === selectedProblem?.id && e.b.id === n.problem.id) ||
              (e.b.id === selectedProblem?.id && e.a.id === n.problem.id),
          );
        const alpha = connectedToSelected ? 1 : 0.22;
        const r = n.radius * n.scale;

        ctx.save();
        ctx.globalAlpha = alpha;

        const grad = ctx.createRadialGradient(n.sx, n.sy, r * 0.2, n.sx, n.sy, r * 2.8);
        grad.addColorStop(0, n.glow);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, r * 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (isSelected) {
          const pulseR = r + 7 + Math.sin(tick * 3.5) * 3;
          ctx.strokeStyle = n.color;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(n.sx, n.sy, pulseR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.fillStyle = n.color;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = isSelected ? 2 : 1.1;
        ctx.stroke();
        ctx.restore();
      }

      // Collision-free pill labels drawn front-to-back (selected node always wins)
      const labelOrder = [...projected].sort((a, b) => {
        const aSel = selectedProblem?.id === a.problem.id ? 1 : 0;
        const bSel = selectedProblem?.id === b.problem.id ? 1 : 0;
        if (aSel !== bSel) return bSel - aSel;
        return b.depth - a.depth;
      });
      const placedBoxes: { x1: number; y1: number; x2: number; y2: number }[] = [];

      for (const n of labelOrder) {
        const isSelected = selectedProblem?.id === n.problem.id;
        const r = n.radius * n.scale;
        const short = n.problem.title.length > 22 ? `${n.problem.title.slice(0, 22)}…` : n.problem.title;
        ctx.font = `${isSelected ? "600" : "500"} 10.5px ui-monospace, SFMono-Regular, monospace`;
        const textW = ctx.measureText(short).width;
        const padX = 7;
        const boxW = textW + padX * 2;
        const boxH = 19;
        const lx = n.sx - boxW / 2;
        const ly = n.sy + r + 8;

        const box = { x1: lx - 4, y1: ly - 3, x2: lx + boxW + 4, y2: ly + boxH + 3 };
        const overlaps = placedBoxes.some(
          (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2),
        );
        if (overlaps && !isSelected) continue;
        placedBoxes.push(box);

        ctx.save();
        ctx.fillStyle = isSelected ? "rgba(17, 17, 20, 0.94)" : "rgba(17, 17, 20, 0.78)";
        ctx.strokeStyle = isSelected ? n.color : "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(lx, ly, boxW, boxH, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isSelected ? "#FFFFFF" : "rgba(229, 225, 228, 0.88)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(short, n.sx, ly + boxH / 2 + 0.5);
        ctx.restore();
      }

      ctx.restore();
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [nodes3D, bridges, selectedProblem, autoOrbit, isolateSubgraph]);

  const resetOrbit = () => {
    orbitRef.current = { yaw: 0.42, pitch: 0.24, zoom: 1 };
  };

  return (
    <section
      aria-label="Problem Universe 3D"
      className={`relative select-none overflow-hidden bg-[#09090B] text-[#E5E1E4] ${
        isHome ? "h-[540px] w-full border-b border-hairline md:h-[calc(100vh-56px)] md:min-h-[600px]" : "h-screen w-screen"
      }`}
    >
      {/* Ambient Radial Curvature Scrim */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.14)_0%,rgba(9,9,11,0.52)_58%,#050507_100%)]" />

      {/* Interactive 3D Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          dragRef.current = { active: true, x: e.clientX, y: e.clientY, moved: false };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragRef.current.moved = true;
          orbitRef.current.yaw += dx * 0.006;
          orbitRef.current.pitch = Math.max(-1.1, Math.min(1.1, orbitRef.current.pitch + dy * 0.006));
          dragRef.current.x = e.clientX;
          dragRef.current.y = e.clientY;
        }}
        onPointerUp={(e) => {
          const wasClick = !dragRef.current.moved;
          dragRef.current.active = false;
          if (!wasClick) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const px = e.clientX - rect.left;
          const py = e.clientY - rect.top;
          for (let i = projectedRef.current.length - 1; i >= 0; i--) {
            const node = projectedRef.current[i];
            const dist = Math.hypot(px - node.sx, py - node.sy);
            if (dist <= node.radius * node.scale + 12) {
              setSelectedId(node.problem.id);
              break;
            }
          }
        }}
        onWheel={(e) => {
          if (isHome && !e.ctrlKey) return;
          orbitRef.current.zoom = Math.max(0.55, Math.min(2.1, orbitRef.current.zoom - e.deltaY * 0.0008));
        }}
      />

      {/* FLOATING TOP CARTOGRAPHIC HUD BAR */}
      <header className="pointer-events-none absolute inset-x-4 top-3.5 z-30 flex flex-wrap items-center justify-between gap-2.5">
        <div className="pointer-events-auto flex items-center gap-2">
          {!isHome && (
            <Link
              href="/"
              className="tactile-btn group flex items-center gap-2 rounded-xl border border-white/10 bg-[#111114]/88 px-3 py-1.5 text-xs font-medium text-white shadow-xl backdrop-blur-xl hover:border-white/25"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5 text-blue-400 transition-transform group-hover:-translate-x-0.5" />
              <span className="font-mono uppercase tracking-wider">Exit Workspace</span>
            </Link>
          )}

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111114]/88 px-3 py-1.5 shadow-xl backdrop-blur-xl">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
            <span className="font-headline text-xs font-bold tracking-wide text-white">Connectify</span>
            <span className="text-white/30">/</span>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-400">
              Cartography IV.19
            </span>
          </div>
        </div>

        {/* Center Cosmological Metric Capsules */}
        <div className="pointer-events-auto hidden items-center gap-1.5 rounded-xl border border-white/10 bg-[#111114]/88 px-2 py-1 shadow-xl backdrop-blur-xl xl:flex">
          <div className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">Nodes</span>
            <span className="font-mono text-xs font-bold text-blue-400">{nodes3D.length}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">Circles</span>
            <span className="font-mono text-xs font-bold text-emerald-400">{clanCount}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-blue-500/15 px-2.5 py-1">
            <HubIcon className="h-3 w-3 text-blue-400" />
            <span className="font-mono text-[10px] font-semibold text-blue-300">{bridges.length} Bridges</span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-[#111114]/88 px-2.5 py-1.5 shadow-xl backdrop-blur-xl lg:flex">
            <TuneIcon className="h-3.5 w-3.5 text-zinc-400" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">Density</span>
            <input
              type="range"
              min={10}
              max={100}
              value={affinityDensity}
              onChange={(e) => setAffinityDensity(Number(e.target.value))}
              aria-label="Affinity Density"
              className="h-1 w-14 cursor-pointer accent-blue-500"
            />
            <span className="font-mono text-[10px] font-semibold text-white">{affinityDensity}%</span>
          </div>

          <button
            type="button"
            onClick={() => setAutoOrbit((v) => !v)}
            className={`tactile-btn rounded-xl border px-2.5 py-1.5 font-mono text-[10px] font-medium shadow-xl backdrop-blur-xl ${
              autoOrbit
                ? "border-blue-500/40 bg-blue-500/15 text-blue-300"
                : "border-white/10 bg-[#111114]/88 text-zinc-300 hover:border-white/25"
            }`}
          >
            {autoOrbit ? "Orbit: ON" : "Orbit: OFF"}
          </button>

          <button
            type="button"
            onClick={resetOrbit}
            className="tactile-btn rounded-xl border border-white/10 bg-[#111114]/88 px-2.5 py-1.5 font-mono text-[10px] font-medium text-white shadow-xl backdrop-blur-xl hover:border-white/25"
          >
            Reset
          </button>

          {!isHome && <ThemeToggle />}

          <Link
            href={isHome ? "/universe" : "/"}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#16161A]/90 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-white shadow-xl backdrop-blur-xl hover:border-blue-400"
          >
            <span>{isHome ? "Fullscreen" : "Normal View"}</span>
          </Link>
        </div>
      </header>

      {/* TOP DOMAIN FILTER PILL STRIP */}
      <div className="pointer-events-none absolute inset-x-4 top-[58px] z-20 flex justify-center">
        <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-white/10 bg-[#111114]/88 p-1 shadow-xl backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setSelectedTag("all")}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
              selectedTag === "all" ? "bg-blue-600 text-white" : "text-zinc-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span>All Domains</span>
            <span className="rounded-full bg-white/15 px-1.5 py-0.2 text-[9px] font-bold">{dataset.length}</span>
          </button>
          {domainTags.map(([tag, count]) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                selectedTag === tag ? "bg-blue-600 text-white" : "text-zinc-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span>#{tag}</span>
              <span className="rounded-full bg-white/10 px-1.5 py-0.2 text-[9px]">{count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* FLOATING LEFT TELEMETRY DRAWER: SELECTED NODE */}
      {selectedProblem && (
        <aside className="pointer-events-none absolute bottom-20 left-4 top-24 z-20 hidden w-84 flex-col md:flex">
          <div className="pointer-events-auto flex flex-col gap-3 overflow-y-auto rounded-2xl border border-white/10 bg-[#111114]/90 p-4 shadow-2xl backdrop-blur-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                  {isPreview ? "Preview Signal" : `${IMPACT_LABELS[selectedProblem.impact]} Gravity`}
                </span>
              </div>
              <span className="font-mono text-[10px] text-zinc-400">
                #{selectedProblem.id.slice(0, 6).toUpperCase()}
              </span>
            </div>

            <div className="space-y-1">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-blue-400">
                {selectedProblem.tags.map((t) => `#${t}`).join(" · ")}
              </span>
              <h2 className="font-headline text-base font-bold leading-snug text-white">{selectedProblem.title}</h2>
            </div>

            <p className="line-clamp-3 text-xs leading-relaxed text-zinc-300">{selectedProblem.description}</p>

            <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/5 bg-[#16161A] p-2.5">
              <div>
                <span className="block font-mono text-[9px] uppercase tracking-wider text-zinc-400">Resonance</span>
                <span className="font-headline text-xs font-bold text-white">
                  {facingText(selectedProblem.facingCount)}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[9px] uppercase tracking-wider text-zinc-400">Status</span>
                <span className="font-headline text-xs font-bold text-emerald-400">
                  {selectedProblem.validated ? "Validated" : STATUS_LABELS[selectedProblem.status]}
                </span>
              </div>
            </div>

            {/* Inline Resonance Velocity Sparkline */}
            <div className="space-y-1.5 rounded-xl border border-white/5 bg-[#16161A] p-2.5">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="uppercase tracking-wider text-zinc-400">Resonance Velocity</span>
                <span className="font-semibold text-blue-400">{selectedProblem.frequency.toUpperCase()}</span>
              </div>
              <svg className="h-7 w-full overflow-visible text-blue-500" fill="none" viewBox="0 0 200 28">
                <path
                  d="M0,22 Q25,25 50,18 T100,12 T150,18 T200,4"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2"
                />
                <circle cx="200" cy="4" r="3" fill="currentColor" />
              </svg>
            </div>

            <div className="flex flex-col gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setIsolateSubgraph((v) => !v)}
                className={`tactile-btn flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-[11px] font-semibold ${
                  isolateSubgraph
                    ? "border-blue-500/50 bg-blue-500/20 text-blue-300"
                    : "border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10"
                }`}
              >
                <HubIcon className="h-3.5 w-3.5" />
                <span>{isolateSubgraph ? "Show Full Graph" : "Isolate Subgraph"}</span>
              </button>
              <Link
                href={isPreview ? "/problems/new" : `/problems/${selectedProblem.id}`}
                className="tactile-btn flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white shadow-lg"
              >
                <span>{isPreview ? "Submit First Problem" : "Inspect Monograph"}</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </aside>
      )}

      {/* FLOATING RIGHT DIAGNOSTICS: LIVE RESONANCE RADAR */}
      <aside className="pointer-events-none absolute right-4 top-24 z-20 hidden w-76 flex-col gap-3 xl:flex">
        <div className="pointer-events-auto flex flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#111114]/90 p-4 shadow-2xl backdrop-blur-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-2">
              <RadarIcon className="h-4 w-4 text-blue-400" />
              <h3 className="font-headline text-xs font-bold uppercase tracking-wide text-white">
                Live Resonance Radar
              </h3>
            </div>
            <span className="animate-pulse rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-400">
              {isPreview ? "Preview" : "Live DB"}
            </span>
          </div>

          <div className="space-y-1.5">
            {radarTop.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full rounded-xl border p-2 text-left transition-colors ${
                  selectedProblem?.id === p.id
                    ? "border-blue-500/40 bg-blue-500/10"
                    : "border-white/5 bg-[#16161A] hover:border-white/15"
                }`}
              >
                <div className="mb-0.5 flex items-center justify-between font-mono text-[10px]">
                  <span className="font-semibold text-blue-400">#{p.id.slice(0, 6).toUpperCase()}</span>
                  <span className="font-bold text-emerald-400">{facingText(p.facingCount)}</span>
                </div>
                <p className="line-clamp-1 text-xs font-medium text-white">{p.title}</p>
              </button>
            ))}
          </div>

          <div className="border-t border-white/10 pt-2">
            <span className="mb-1.5 block font-mono text-[9px] font-medium uppercase tracking-wider text-zinc-400">
              Chromatic Topology Classification
            </span>
            <div className="space-y-1 font-mono text-[10px]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-zinc-200">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  Unresolved Friction
                </span>
                <span className="text-zinc-400">{counts.unresolved}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-zinc-200">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Active Clan Pod
                </span>
                <span className="text-zinc-400">{counts.inquest}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-zinc-200">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  High-Impact Track
                </span>
                <span className="text-zinc-400">{counts.bounty}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-zinc-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Peer-Verified
                </span>
                <span className="text-zinc-400">{counts.verified}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* FLOATING BOTTOM CONTROL STRIP & ISOMORPHIC BRIDGES */}
      <footer className="pointer-events-none absolute inset-x-4 bottom-3.5 z-30 flex items-center justify-between gap-3">
        <div className="pointer-events-auto flex min-w-0 max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/10 bg-[#111114]/90 p-1.5 shadow-2xl backdrop-blur-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex shrink-0 items-center gap-1.5 border-r border-white/10 px-2.5 py-1 text-zinc-300">
            <SensorsIcon className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider">Bridges</span>
          </div>

          {bridges.length === 0 ? (
            <span className="px-3 py-1 font-mono text-[10px] text-zinc-400">
              Post problems with shared tags to map bridges
            </span>
          ) : (
            bridges.slice(0, 3).map((b) => (
              <button
                key={`${b.a.id}-${b.b.id}`}
                type="button"
                onClick={() => setSelectedId(b.a.id)}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-white/5 px-2.5 py-1 text-left transition-colors hover:bg-white/10"
              >
                <div className="max-w-[175px] truncate">
                  <span className="block truncate text-[10px] font-medium text-white">
                    {b.a.title.slice(0, 14)}… ↔ {b.b.title.slice(0, 14)}…
                  </span>
                  <span className="font-mono text-[9px] text-zinc-400">#{b.sharedTag}</span>
                </div>
                <span className="rounded bg-blue-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-blue-300">
                  {b.affinity}%
                </span>
              </button>
            ))
          )}
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          {isHome && (
            <a
              href="#feed-stream"
              className="tactile-btn hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#111114]/90 px-3.5 py-2 font-mono text-[11px] font-semibold text-white shadow-xl backdrop-blur-xl hover:border-white/30 sm:inline-flex"
            >
              <span>Feed Monographs ↓</span>
            </a>
          )}
          {!isHome && (
            <Link
              href="/clans"
              className="tactile-btn hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#111114]/90 px-3.5 py-2 font-mono text-[11px] font-semibold text-white shadow-xl backdrop-blur-xl hover:border-white/30 sm:inline-flex"
            >
              <ClansIcon className="h-3.5 w-3.5 text-emerald-400" />
              <span>Clans</span>
            </Link>
          )}
          <Link
            href="/problems/new"
            className="tactile-btn group relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white shadow-[0_8px_24px_rgba(37,99,235,0.45)] hover:scale-[1.03]"
          >
            <PlusIcon className="h-3.5 w-3.5 transition-transform group-hover:rotate-90" />
            <span>{isHome ? "Broadcast Node" : "Post a Problem · Broadcast"}</span>
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-amber-300" />
          </Link>
        </div>
      </footer>
    </section>
  );
}
