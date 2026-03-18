"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import { Search, Ticket } from "lucide-react";

type ScreenRecord = {
  id: string;
  cinema_name: string;
  city: string;
  seats: number;
  width: number;
  height: number;
  area?: number;
  type: string;
};

type TooltipState = {
  x: number;
  y: number;
  item: ScreenRecord;
} | null;

const TYPE_COLORS: Record<string, string> = {
  "IMAX Commercial Laser": "rgba(18, 52, 99, 0.45)",
  "IMAX Laser XT": "rgba(90, 168, 255, 0.45)",
  "IMAX Xenon": "rgba(216, 70, 70, 0.45)"
};

const TYPE_LABELS: Record<string, string> = {
  "IMAX Commercial Laser": "Commercial Laser",
  "IMAX Laser XT": "Laser XT",
  "IMAX Xenon": "Xenon"
};

const UNIT = 10; // 1 meter = 10 SVG units

export default function Home() {
  const [records, setRecords] = useState<ScreenRecord[]>([]);
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [tooltip, setTooltip] = useState<TooltipState>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch("/imax_data.csv");
      const text = await response.text();
      const parsed = Papa.parse<Record<string, string>>(text, {
        header: true,
        skipEmptyLines: true
      });

      const cleaned: ScreenRecord[] = parsed.data
        .filter((row) => row.cinema_name && row.width && row.height)
        .map((row, index) => {
          const width = Number.parseFloat(row.width ?? "0");
          const height = Number.parseFloat(row.height ?? "0");
          return {
            id: `${index}-${row.cinema_name}`,
            cinema_name: row.cinema_name?.trim() ?? "",
            city: row.city?.trim() ?? "",
            seats: Number.parseInt(row.seats ?? "0", 10),
            width,
            height,
            area: Number.parseFloat(row.area ?? "") || width * height,
            type: row.type?.trim() ?? "Unknown"
          };
        });

      setRecords(cleaned);
    };

    fetchData();
  }, []);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return records;
    return records.filter((record) => {
      return (
        record.cinema_name.toLowerCase().includes(keyword) ||
        record.city.toLowerCase().includes(keyword)
      );
    });
  }, [records, query]);

  const selectedItems = useMemo(() => {
    const map = new Map(records.map((item) => [item.id, item]));
    return selectedIds.map((id) => map.get(id)).filter(Boolean) as ScreenRecord[];
  }, [records, selectedIds]);

  const maxWidth = Math.max(...selectedItems.map((item) => item.width), 0);
  const maxHeight = Math.max(...selectedItems.map((item) => item.height), 0);

  const maxWidthUnits = maxWidth * UNIT;
  const maxHeightUnits = maxHeight * UNIT;

  const humanHeight = 1.75 * UNIT;
  const humanWidth = 0.6 * UNIT;
  const leftPadding = humanWidth + 40;
  const baseY = maxHeightUnits + 50;
  const viewBoxWidth = leftPadding + maxWidthUnits + 80;
  const viewBoxHeight = baseY + 40;

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resolveColor = (type: string) => {
    if (TYPE_COLORS[type]) return TYPE_COLORS[type];
    const lower = type.toLowerCase();
    if (lower.includes("laser") && lower.includes("commercial")) {
      return TYPE_COLORS["IMAX Commercial Laser"];
    }
    if (lower.includes("laser") && lower.includes("xt")) {
      return TYPE_COLORS["IMAX Laser XT"];
    }
    if (lower.includes("xenon")) {
      return TYPE_COLORS["IMAX Xenon"];
    }
    return "rgba(77, 116, 150, 0.35)";
  };

  const onRectMove = (
    event: React.MouseEvent<SVGRectElement>,
    item: ScreenRecord
  ) => {
    const bounds = containerRef.current?.getBoundingClientRect();
    if (!bounds) return;
    setTooltip({
      x: event.clientX - bounds.left + 12,
      y: event.clientY - bounds.top + 12,
      item
    });
  };

  return (
    <div className="min-h-screen bg-grid bg-[radial-gradient(circle_at_top,_rgba(12,40,80,0.08),_rgba(246,244,239,0.2)_55%,_rgba(246,244,239,1)_100%)]">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-6 py-8 lg:flex-row">
        <aside className="w-full shrink-0 rounded-3xl border border-[#d7d2c9] bg-white/70 p-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)] backdrop-blur lg:w-[360px]">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-[0.3em] text-[#58718d]">
              IMAX Size Visualizer
            </p>
            <h1 className="mt-3 text-2xl font-semibold text-[#0b0f1a]">
              银幕尺寸可视化比较
            </h1>
            <p className="mt-2 text-sm text-[#465468]">
              选择影院并在右侧叠加对比银幕尺寸。支持名称与城市搜索。
            </p>
          </div>

          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#748195]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索影院或城市"
              className="w-full rounded-2xl border border-[#d7d2c9] bg-white py-2.5 pl-10 pr-3 text-sm text-[#0b0f1a] shadow-sm outline-none transition focus:border-[#3a5c84]"
            />
          </div>

          <div className="mb-3 flex items-center justify-between text-xs text-[#596475]">
            <span>可用影院 {filtered.length} 家</span>
            <span>已选 {selectedIds.length} 家</span>
          </div>

          <div className="max-h-[60vh] overflow-auto pr-2">
            <ul className="space-y-3">
              {filtered.map((record) => {
                const active = selectedIds.includes(record.id);
                return (
                  <li
                    key={record.id}
                    className={`rounded-2xl border px-3 py-3 transition ${
                      active
                        ? "border-[#1d3f63] bg-[#eef4ff]"
                        : "border-[#e0dacf] bg-white"
                    }`}
                  >
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() => toggleSelection(record.id)}
                        className="mt-1 h-4 w-4 rounded border-[#b4b0a7] text-[#1d3f63] focus:ring-[#1d3f63]"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium text-[#0b0f1a]">
                              {record.cinema_name}
                            </p>
                            <p className="text-xs text-[#6a7486]">
                              {record.city} · {record.seats} seats
                            </p>
                          </div>
                          <span className="rounded-full bg-[#0d1f3c] px-2 py-1 text-[10px] uppercase tracking-wide text-white">
                            {TYPE_LABELS[record.type] ?? record.type}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-xs text-[#506072]">
                          <Ticket className="h-3.5 w-3.5" />
                          {record.width}m × {record.height}m
                        </div>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        <main className="flex min-h-[70vh] flex-1 flex-col gap-6">
          <section className="rounded-3xl border border-[#d7d2c9] bg-white/80 p-6 shadow-[0_24px_60px_rgba(12,31,60,0.1)] backdrop-blur">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#0b0f1a]">
                  银幕叠加对比画布
                </h2>
                <p className="mt-1 text-sm text-[#506072]">
                  左下角对齐叠加，自动缩放最大银幕。悬停查看详细参数。
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#5f6c7a]">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#123463]" />
                  Commercial Laser
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#5aa8ff]" />
                  Laser XT
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#d84646]" />
                  Xenon
                </span>
              </div>
            </div>

            <div
              ref={containerRef}
              className="relative mt-6 rounded-2xl border border-dashed border-[#c2c9d3] bg-gradient-to-br from-white via-[#f8f4ea] to-[#eef5ff] p-4"
            >
              {selectedItems.length === 0 ? (
                <div className="flex min-h-[360px] items-center justify-center text-sm text-[#6a7486]">
                  请选择左侧影院进行对比。
                </div>
              ) : (
                <svg
                  className="h-[420px] w-full"
                  viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
                  preserveAspectRatio="xMinYMin meet"
                >
                  <defs>
                    <linearGradient id="floor" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#d7d2c9" />
                      <stop offset="100%" stopColor="#c2c9d3" />
                    </linearGradient>
                  </defs>

                  <rect
                    x="0"
                    y={baseY + 12}
                    width={viewBoxWidth}
                    height="6"
                    fill="url(#floor)"
                    opacity="0.5"
                  />

                  <g
                    transform={`translate(${leftPadding - humanWidth - 20}, ${
                      baseY - humanHeight
                    })`}
                  >
                    <circle cx={humanWidth / 2} cy={humanWidth / 2} r={humanWidth / 2} fill="#f5c542" />
                    <rect
                      x={humanWidth / 4}
                      y={humanWidth}
                      width={humanWidth / 2}
                      height={humanHeight - humanWidth}
                      rx={humanWidth / 4}
                      fill="#f5c542"
                    />
                  </g>

                  {selectedItems.map((item, index) => {
                    const width = item.width * UNIT;
                    const height = item.height * UNIT;
                    const x = leftPadding;
                    const y = baseY - height;
                    return (
                      <g key={item.id}>
                        <rect
                          x={x}
                          y={y}
                          width={width}
                          height={height}
                          fill={resolveColor(item.type)}
                          stroke="rgba(9, 20, 40, 0.35)"
                          strokeWidth="1"
                          onMouseMove={(event) => onRectMove(event, item)}
                          onMouseLeave={() => setTooltip(null)}
                        />
                        <text
                          x={x + 6}
                          y={y + 16}
                          fontSize="12"
                          fill="#0b0f1a"
                          fontFamily="var(--font-jetbrains)"
                        >
                          {index + 1}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}

              {tooltip && (
                <div
                  className="tooltip absolute z-10 rounded-xl border border-[#c8ccd5] bg-white px-3 py-2 text-xs text-[#0b0f1a] shadow-lg"
                  style={{ left: tooltip.x, top: tooltip.y }}
                >
                  <div className="font-semibold text-[#0b0f1a]">
                    {tooltip.item.cinema_name}
                  </div>
                  <div className="text-[#4e5a6a]">{tooltip.item.city}</div>
                  <div className="mt-1 text-[#0b0f1a]">
                    {tooltip.item.width}m × {tooltip.item.height}m
                  </div>
                  <div className="text-[#4e5a6a]">
                    Area = {tooltip.item.width} × {tooltip.item.height} = {(
                      tooltip.item.width * tooltip.item.height
                    ).toFixed(1)} m²
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-[#d7d2c9] bg-white/70 p-6 text-sm text-[#556276] shadow-[0_20px_50px_rgba(12,31,60,0.08)]">
            <div className="flex flex-wrap items-center gap-4">
              <div className="rounded-2xl bg-[#0d1f3c] px-4 py-2 text-xs uppercase tracking-[0.25em] text-white">
                Tips
              </div>
              <p>
                银幕编号按照你的选择顺序排序。为获得最佳对比，尽量选择尺寸差异较大的银幕。
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
