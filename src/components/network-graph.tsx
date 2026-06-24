"use client";

import * as React from "react";
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  type Simulation,
  type SimulationNodeDatum,
} from "d3-force";
import type { EntityType } from "@prisma/client";
import type { Graph, GraphNode } from "@/lib/graph";
import { cn } from "@/lib/utils";

type SimNode = GraphNode & SimulationNodeDatum;

const TYPE_COLOR: Record<EntityType, string> = {
  PERSON: "#4f46e5",
  ORGANIZATION: "#0d9488",
  EVENT: "#dc2626",
  ARTICLE: "#64748b",
};

const TYPE_HREF: Record<EntityType, string> = {
  PERSON: "/people",
  ORGANIZATION: "/organizations",
  EVENT: "/events",
  ARTICLE: "/articles",
};

const WIDTH = 900;
const HEIGHT = 560;

export function NetworkGraph({ graph, height = 560 }: { graph: Graph; height?: number }) {
  const [, force] = React.useReducer((x) => x + 1, 0);
  const simRef = React.useRef<Simulation<SimNode, undefined> | null>(null);
  const nodesRef = React.useRef<SimNode[]>([]);
  const [hover, setHover] = React.useState<string | null>(null);
  const [active, setActive] = React.useState<Record<EntityType, boolean>>({
    PERSON: true, ORGANIZATION: true, EVENT: true, ARTICLE: true,
  });
  const dragId = React.useRef<string | null>(null);

  React.useEffect(() => {
    const nodes: SimNode[] = graph.nodes.map((n) => ({ ...n, x: WIDTH / 2 + (Math.random() - 0.5) * 200, y: HEIGHT / 2 + (Math.random() - 0.5) * 200 }));
    nodesRef.current = nodes;
    const links = graph.edges.map((e) => ({ ...e }));

    const sim = forceSimulation<SimNode>(nodes)
      .force("link", forceLink(links).id((d: SimulationNodeDatum & { id?: string }) => (d as SimNode).id).distance(110).strength(0.4))
      .force("charge", forceManyBody().strength(-320))
      .force("center", forceCenter(WIDTH / 2, HEIGHT / 2))
      .force("collide", forceCollide(34))
      .on("tick", force);

    simRef.current = sim;
    return () => { sim.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graph]);

  function clientToSvg(e: React.PointerEvent, svg: SVGSVGElement) {
    const rect = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * HEIGHT,
    };
  }
  function onPointerDown(e: React.PointerEvent, id: string) {
    dragId.current = id;
    const svg = (e.currentTarget as SVGElement).ownerSVGElement!;
    const p = clientToSvg(e, svg);
    const node = nodesRef.current.find((n) => n.id === id);
    if (node) { node.fx = p.x; node.fy = p.y; }
    simRef.current?.alphaTarget(0.3).restart();
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragId.current) return;
    const svg = e.currentTarget as SVGSVGElement;
    const p = clientToSvg(e, svg);
    const node = nodesRef.current.find((n) => n.id === dragId.current);
    if (node) { node.fx = p.x; node.fy = p.y; }
  }
  function onPointerUp() {
    const node = nodesRef.current.find((n) => n.id === dragId.current);
    if (node) { node.fx = null; node.fy = null; }
    dragId.current = null;
    simRef.current?.alphaTarget(0);
  }

  const nodes = nodesRef.current;
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const visible = (t: EntityType) => active[t];

  if (graph.nodes.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground" style={{ height }}>
        No relationships to display yet.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {(Object.keys(TYPE_COLOR) as EntityType[]).map((t) => (
          <button
            key={t}
            onClick={() => setActive((s) => ({ ...s, [t]: !s[t] }))}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-opacity",
              active[t] ? "opacity-100" : "opacity-40"
            )}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: TYPE_COLOR[t] }} />
            {t.charAt(0) + t.slice(1).toLowerCase()}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">Drag nodes · click to open</span>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full rounded-lg border bg-card"
        style={{ height }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        {/* edges */}
        {graph.edges.map((e, i) => {
          const s = nodeById.get(e.source);
          const t = nodeById.get(e.target);
          if (!s || !t || !visible(s.type) || !visible(t.type)) return null;
          const isHot = hover === s.id || hover === t.id;
          return (
            <g key={i}>
              <line
                x1={s.x} y1={s.y} x2={t.x} y2={t.y}
                stroke={isHot ? "hsl(var(--accent))" : "hsl(var(--border))"}
                strokeWidth={isHot ? 2 : 1.2}
              />
              {isHot && (
                <text x={(s.x! + t.x!) / 2} y={(s.y! + t.y!) / 2} className="fill-muted-foreground text-[9px]" textAnchor="middle">
                  {e.type.replace(/_/g, " ").toLowerCase()}
                </text>
              )}
            </g>
          );
        })}
        {/* nodes */}
        {nodes.map((n) => {
          if (!visible(n.type)) return null;
          return (
            <g
              key={n.id}
              transform={`translate(${n.x},${n.y})`}
              onPointerDown={(e) => onPointerDown(e, n.id)}
              onMouseEnter={() => setHover(n.id)}
              onMouseLeave={() => setHover(null)}
              style={{ cursor: "grab" }}
            >
              <a href={n.slug ? `${TYPE_HREF[n.type]}/${n.slug}` : undefined}>
                <circle r={n.center ? 16 : 11} fill={TYPE_COLOR[n.type]} stroke="white" strokeWidth={2} opacity={n.center ? 1 : 0.9} />
                <text y={n.center ? -22 : -16} textAnchor="middle" className="fill-foreground text-[11px] font-medium" style={{ pointerEvents: "none" }}>
                  {n.label.length > 26 ? n.label.slice(0, 24) + "…" : n.label}
                </text>
              </a>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
