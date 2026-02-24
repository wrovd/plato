import { useEffect, useMemo, useState, useId } from "react";
import { useNavigate } from "react-router-dom";
import { Section, List, Cell, Button, Banner } from "@telegram-apps/telegram-ui";

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

type Period = "7d" | "30d" | "90d";
type SeriesPoint = { label: string; value: number };

// Chart accent color (Telegram-like blue). Uses Telegram UI theme var when available.
const CHART_COLOR = "var(--tgui--link_color, #2AABEE)";

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function formatInt(n: number) {
  return new Intl.NumberFormat("ru-RU").format(Math.round(n));
}

function formatPct(n: number) {
  return `${Math.round(n)}%`;
}

function computeTrendPct(series: SeriesPoint[]) {
  if (series.length < 2) return 0;
  const first = series[0].value;
  const last = series[series.length - 1].value;
  if (first === 0) return last > 0 ? 100 : 0;
  return ((last - first) / first) * 100;
}

function Sparkline({ data, height = 44 }: { data: number[]; height?: number }) {
  const width = 160;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = Math.max(1, max - min);

  const pts = data
    .map((v, i) => {
      const x = (i / Math.max(1, data.length - 1)) * (width - 2) + 1;
      const y = height - ((v - min) / range) * (height - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <polyline
        points={pts}
        stroke={CHART_COLOR}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
    </svg>
  );
}

// --- Modernized LineChart component (Telegram-like) ---
function LineChart({
  series,
  height = 220,
  gradientId,
}: {
  series: SeriesPoint[];
  height?: number;
  gradientId: string;
}) {
  const width = 640;
  const pad = 32;

  const values = series.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);

  const points = series.map((p, i) => {
    const x =
      pad + (i / Math.max(1, series.length - 1)) * (width - pad * 2);
    const y =
      height - pad - ((p.value - min) / range) * (height - pad * 2);
    return { x, y };
  });

  // Smooth curve with quadratic segments
  const d = points
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `Q ${cx} ${prev.y}, ${pt.x} ${pt.y}`;
    })
    .join(" ");

  const area = `${d} L ${points[points.length - 1].x} ${
    height - pad
  } L ${points[0].x} ${height - pad} Z`;

  return (
    <div style={{ width: "100%", overflow: "hidden" }}>
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
        style={{ display: "block" }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLOR} stopOpacity="0.32" />
            <stop offset="100%" stopColor={CHART_COLOR} stopOpacity="0.04" />
          </linearGradient>
        </defs>

        {/* area */}
        <path d={area} fill={`url(#${gradientId})`} />

        {/* line */}
        <path
          d={d}
          stroke={CHART_COLOR}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.92"
        />
      </svg>
    </div>
  );
}

// --- Modernized BarChart component ---
function BarChart({
  items,
  height = 220,
}: {
  items: { label: string; value: number }[];
  height?: number;
}) {
  const width = 640;
  const pad = 32;

  const max = Math.max(1, ...items.map((i) => i.value));
  const barW = (width - pad * 2) / Math.max(1, items.length);

  return (
    <div style={{ width: "100%", overflow: "hidden" }}>
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
        style={{ display: "block" }}
      >
        {items.map((it, i) => {
          const h = ((it.value / max) * (height - pad * 2));
          const x = pad + i * barW + barW * 0.2;
          const y = height - pad - h;
          const w = barW * 0.6;

          return (
            <g key={it.label}>
              <rect
                x={x}
                y={y}
                width={w}
                height={Math.max(3, h)}
                rx="14"
                fill={CHART_COLOR}
                opacity="0.22"
              />
              <text
                x={x + w / 2}
                y={height - 10}
                textAnchor="middle"
                fontSize="11"
                fill="currentColor"
                opacity="0.6"
              >
                {it.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// --- Modernized Donut component ---
function Donut({ valuePct, size = 180 }: { valuePct: number; size?: number }) {
  const r = 60;
  const cx = size / 2;
  const cy = size / 2;
  const c = 2 * Math.PI * r;
  const pct = clamp(valuePct, 0, 100);
  const dash = (pct / 100) * c;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <circle
        cx={cx}
        cy={cy}
        r={r}
        stroke={CHART_COLOR}
        strokeWidth="14"
        opacity="0.12"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        stroke={CHART_COLOR}
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c - dash}`}
        transform={`rotate(-90 ${cx} ${cy})`}
        opacity="0.85"
      />
      <text
        x={cx}
        y={cy + 8}
        textAnchor="middle"
        fontSize="26"
        fill="currentColor"
        style={{ fontWeight: 900 }}
      >
        {formatPct(pct)}
      </text>
    </svg>
  );
}

export default function StatsPage() {
  const nav = useNavigate();
  const isMobile = isMobileDevice();

  const [cols, setCols] = useState(2);
  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      if (w < 420) return 1;
      if (w < 860) return 2;
      return 3;
    };
    const apply = () => setCols(compute());
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);
  const isDesktop = cols >= 3;

  const [period, setPeriod] = useState<Period>("30d");
  const lineGradId = `lineGradient-${useId().replace(/[:]/g, "")}`;

  // Mock data (позже подключим Google Sheets)
  const data = useMemo(() => {
    const base = period === "7d" ? 7 : period === "30d" ? 10 : 12;

    const points: SeriesPoint[] = Array.from({ length: base }).map((_, i) => ({
      label:
        period === "7d" ? `Д${i + 1}` : period === "30d" ? `Н${i + 1}` : `М${i + 1}`,
      value:
        80 +
        Math.round(Math.sin(i / 1.6) * 18) +
        Math.round((i / Math.max(1, base - 1)) * 16),
    }));

    const searches = points.reduce((s, p) => s + p.value, 0);
    const scans = Math.round(searches * 0.62);
    const successes = Math.round(searches * 0.78);
    const successRate = Math.round((successes / Math.max(1, searches)) * 100);

    const channels = [
      { label: "Поиск", value: Math.round(searches * 0.52) },
      { label: "QR", value: Math.round(searches * 0.28) },
      { label: "ШК", value: Math.round(searches * 0.20) },
    ];

    const bySection = [
      { label: "Товары", value: 34 },
      { label: "Ячейки", value: 22 },
      { label: "Коробки", value: 18 },
      { label: "Сборщик", value: 26 },
    ];

    return { points, searches, scans, successes, successRate, channels, bySection };
  }, [period]);

  const trend = computeTrendPct(data.points);

  const containerMaxWidth = isDesktop ? 1120 : 960;

  const Icon = useMemo(() => {
    const stroke = {
      stroke: "currentColor",
      strokeWidth: 1.8,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
    };

    const base = (d: JSX.Element, size = 20) => (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ display: "block" }}
      >
        {d}
      </svg>
    );

    return {
      ArrowLeft: () =>
        base(
          <>
            <path d="M14 6l-6 6 6 6" {...stroke} />
          </>,
          18
        ),
      Chart: () =>
        base(
          <>
            <path d="M4 18V6" {...stroke} />
            <path d="M4 18h16" {...stroke} />
            <path d="M7 15l3-4 3 2 4-6" {...stroke} />
          </>,
          18
        ),
      Bolt: () =>
        base(
          <>
            <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8Z" {...stroke} />
          </>,
          18
        ),
      TrendUp: () =>
        base(
          <>
            <path d="M4 14l6-6 4 4 6-6" {...stroke} />
            <path d="M14 6h6v6" {...stroke} />
          </>,
          18
        ),
    };
  }, []);

  const kpiCard = (
    title: string,
    value: string,
    subtitle: string,
    icon: JSX.Element,
    spark: number[]
  ) => (
    <div
      style={{
        padding: 14,
        borderRadius: 16,
        background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
        border: "1px solid rgba(0,0,0,0.06)",
        display: "grid",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "grid", gap: 4 }}>
          <div style={{ fontSize: 12, opacity: 0.7, fontWeight: 700 }}>{title}</div>
          <div style={{ fontSize: 22, fontWeight: 900, lineHeight: "26px" }}>{value}</div>
          <div style={{ fontSize: 12, opacity: 0.65, lineHeight: "16px" }}>{subtitle}</div>
        </div>
        <div style={{ opacity: 0.9, marginTop: 2 }}>{icon}</div>
      </div>

      <div style={{ opacity: 0.72 }}>
        <Sparkline data={spark} />
      </div>
    </div>
  );

  return (
    <div
      style={{
        padding: 16,
        paddingBottom: 24,
        maxWidth: containerMaxWidth,
        margin: "0 auto",
      }}
    >
      {/* Top nav */}
      <div style={{ marginBottom: 12 }}>
        <Button mode="bezeled" onClick={() => nav("/home")}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <Icon.ArrowLeft /> Назад
          </span>
        </Button>
      </div>

      <div style={{ marginBottom: 12 }}>
        <div style={{ fontWeight: 800, fontSize: 22, lineHeight: "28px" }}>Статистика</div>
        <div style={{ opacity: 0.65, fontSize: 13, lineHeight: "16px" }}>
          Метрики поиска и операций. Позже подключим реальные данные из Google Sheets.
        </div>
      </div>

      {/* Period selector */}
      <Section header="Период">
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button
            mode={period === "7d" ? "filled" : "bezeled"}
            onClick={() => setPeriod("7d")}
            style={{ borderRadius: 16 }}
          >
            7 дней
          </Button>
          <Button
            mode={period === "30d" ? "filled" : "bezeled"}
            onClick={() => setPeriod("30d")}
            style={{ borderRadius: 16 }}
          >
            30 дней
          </Button>
          <Button
            mode={period === "90d" ? "filled" : "bezeled"}
            onClick={() => setPeriod("90d")}
            style={{ borderRadius: 16 }}
          >
            90 дней
          </Button>
        </div>
      </Section>

      {/* Layout */}
      {isDesktop ? (
        <div
          style={{
            marginTop: 14,
            display: "grid",
            gridTemplateColumns: "1.15fr 0.85fr",
            gap: 14,
            alignItems: "start",
          }}
        >
          {/* LEFT */}
          <div style={{ display: "grid", gap: 14 }}>
            <Section header="Ключевые показатели">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: 12,
                }}
              >
                {kpiCard(
                  "Запросы",
                  formatInt(data.searches),
                  `Тренд: ${trend >= 0 ? "+" : ""}${trend.toFixed(0)}%`,
                  <Icon.Chart />,
                  data.points.map((p) => p.value)
                )}
                {kpiCard(
                  "Сканы",
                  formatInt(data.scans),
                  "QR и штрихкод",
                  <Icon.Bolt />,
                  data.points.map((p) => Math.round(p.value * 0.62))
                )}
                {kpiCard(
                  "Успешно",
                  formatInt(data.successes),
                  `Успех: ${formatPct(data.successRate)}`,
                  <Icon.TrendUp />,
                  data.points.map((p) => Math.round(p.value * 0.78))
                )}
              </div>
            </Section>

            <Section header="Динамика активности">
              <div
                style={{
                  padding: 14,
                  borderRadius: 16,
                  background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
                  border: "1px solid rgba(0,0,0,0.06)",
                }}
              >
                <LineChart series={data.points} gradientId={lineGradId} />
              </div>
            </Section>

            <Section header="Активность по разделам">
              <div
                style={{
                  padding: 14,
                  borderRadius: 16,
                  background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
                  border: "1px solid rgba(0,0,0,0.06)",
                }}
              >
                <BarChart items={data.bySection} />
              </div>
            </Section>
          </div>

          {/* RIGHT */}
          <div style={{ display: "grid", gap: 14 }}>
            <Section header="Успешность">
              <div
                style={{
                  padding: 14,
                  borderRadius: 16,
                  background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
                  border: "1px solid rgba(0,0,0,0.06)",
                  display: "grid",
                  placeItems: "center",
                  gap: 8,
                }}
              >
                <Donut valuePct={data.successRate} />
                <div
                  style={{
                    opacity: 0.65,
                    fontSize: 13,
                    lineHeight: "16px",
                    textAlign: "center",
                  }}
                >
                  Доля успешных действий (поиск/скан/операции)
                </div>
              </div>
            </Section>

            <Section header="Каналы">
              <List>
                {data.channels.map((t) => (
                  <Cell key={t.label} subtitle={formatInt(t.value)}>
                    {t.label}
                  </Cell>
                ))}
              </List>
            </Section>

            {isMobile && (
              <Banner
                header="Совет"
                subheader="На мобилке смотри общую динамику и успешность. Детальная аналитика удобнее на ПК."
              />
            )}
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 14, display: "grid", gap: 14 }}>
          <Section header="Ключевые показатели">
            <div style={{ display: "grid", gap: 12 }}>
              {kpiCard(
                "Запросы",
                formatInt(data.searches),
                `Тренд: ${trend >= 0 ? "+" : ""}${trend.toFixed(0)}%`,
                <Icon.Chart />,
                data.points.map((p) => p.value)
              )}
              {kpiCard(
                "Сканы",
                formatInt(data.scans),
                "QR и штрихкод",
                <Icon.Bolt />,
                data.points.map((p) => Math.round(p.value * 0.62))
              )}
              {kpiCard(
                "Успешно",
                formatInt(data.successes),
                `Успех: ${formatPct(data.successRate)}`,
                <Icon.TrendUp />,
                data.points.map((p) => Math.round(p.value * 0.78))
              )}
            </div>
          </Section>

          <Section header="Динамика активности">
            <div
              style={{
                padding: 14,
                borderRadius: 16,
                background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
                border: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              <LineChart series={data.points} gradientId={lineGradId} />
            </div>
          </Section>

          <Section header="Успешность">
            <div
              style={{
                padding: 14,
                borderRadius: 16,
                background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
                border: "1px solid rgba(0,0,0,0.06)",
                display: "grid",
                placeItems: "center",
                gap: 8,
              }}
            >
              <Donut valuePct={data.successRate} />
              <div
                style={{
                  opacity: 0.65,
                  fontSize: 13,
                  lineHeight: "16px",
                  textAlign: "center",
                }}
              >
                Доля успешных действий
              </div>
            </div>
          </Section>

          <Section header="Активность по разделам">
            <div
              style={{
                padding: 14,
                borderRadius: 16,
                background: "var(--tgui--secondary_bg_color, rgba(0,0,0,0.04))",
                border: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              <BarChart items={data.bySection} />
            </div>
          </Section>

          <Section header="Каналы">
            <List>
              {data.channels.map((t) => (
                <Cell key={t.label} subtitle={formatInt(t.value)}>
                  {t.label}
                </Cell>
              ))}
            </List>
          </Section>

          <Banner
            header="Дальше будет лучше"
            subheader="Когда подключим Google Sheets, графики будут строиться по реальным данным и с фильтрами по пользователям."
          />
        </div>
      )}
    </div>
  );
}