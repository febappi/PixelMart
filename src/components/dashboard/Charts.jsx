"use client";

import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { formatMoney, formatMonth } from "@/lib/format";

const STEEL = "var(--color-ink-2)";
const LIME = "var(--color-lime)";
const RULE = "var(--color-rule)";

const axisProps = { tickLine: false, axisLine: false, tick: { fill: "var(--color-steel)", fontSize: 12 } };

// Monthly bars: past months in steel, the current month in lime (the one value that matters now)
export const MonthlyBars = ({ data = [], dataKey, label, money = false, height = 260 }) => {
  const rows = data.map((item) => ({ ...item, month: formatMonth(item.key ?? item.month) }));
  const config = { [dataKey]: { label, color: STEEL } };
  return (
    <ChartContainer config={config} className="w-full" style={{ height }}>
      <BarChart data={rows} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={RULE} />
        <XAxis dataKey="month" {...axisProps} />
        <YAxis {...axisProps} width={money ? 56 : 32} allowDecimals={false} tickFormatter={money ? (value) => formatMoney(value) : undefined} />
        <ChartTooltip cursor={{ fill: "var(--color-paper-3)" }} content={<ChartTooltipContent formatter={money ? (value) => formatMoney(value) : undefined} />} />
        <Bar dataKey={dataKey} radius={[3, 3, 0, 0]} maxBarSize={38}>
          {rows.map((row, index) => (
            <Cell key={row.month + index} fill={index === rows.length - 1 ? LIME : STEEL} fillOpacity={index === rows.length - 1 ? 1 : 0.55} />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
};

// A line for counts over months (for example new registrations)
export const MonthlyLine = ({ data = [], dataKey, label, height = 260 }) => {
  const rows = data.map((item) => ({ ...item, month: formatMonth(item.key ?? item.month) }));
  return (
    <ChartContainer config={{ [dataKey]: { label, color: STEEL } }} className="w-full" style={{ height }}>
      <LineChart data={rows} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={RULE} />
        <XAxis dataKey="month" {...axisProps} />
        <YAxis {...axisProps} width={32} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Line type="monotone" dataKey={dataKey} stroke={STEEL} strokeWidth={2} dot={(props) => {
          const last = props.index === rows.length - 1;
          return <circle key={props.index} cx={props.cx} cy={props.cy} r={last ? 5 : 3} fill={last ? LIME : STEEL} stroke="none" />;
        }} />
      </LineChart>
    </ChartContainer>
  );
};

// Category share as a ring, steel shades; the largest slice in lime
export const CategoryRing = ({ data = [], height = 240 }) => {
  const rows = data.filter((item) => item.count > 0).sort((a, b) => b.count - a.count);
  const config = Object.fromEntries(rows.map((row) => [row.name, { label: row.name }]));
  const shades = [LIME, "oklch(78% 0.03 232)", "oklch(66% 0.03 232)", "oklch(56% 0.03 232)", "oklch(47% 0.025 232)", "oklch(40% 0.02 232)", "oklch(34% 0.02 232)", "oklch(29% 0.015 232)"];
  if (!rows.length) return <p className="py-10 text-center text-sm text-steel">No approved products yet.</p>;
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[200px_1fr]">
      <ChartContainer config={config} className="mx-auto aspect-square w-full max-w-[200px]" style={{ height }}>
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
          <Pie data={rows} dataKey="count" nameKey="name" innerRadius="62%" outerRadius="95%" strokeWidth={2} stroke="var(--color-paper)">
            {rows.map((row, index) => (
              <Cell key={row.name} fill={shades[index % shades.length]} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
      <ul className="space-y-2 text-sm">
        {rows.map((row, index) => (
          <li key={row.name} className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full" style={{ background: shades[index % shades.length] }} />
            <span className="flex-1 text-ink-2">{row.name}</span>
            <span className="num text-ink">{row.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
