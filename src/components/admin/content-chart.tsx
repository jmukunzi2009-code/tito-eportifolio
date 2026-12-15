"use client";

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface ChartDatum {
  label: string;
  value: number;
}

/** Real content counts — no invented analytics. */
export function ContentChart({ data }: { data: ChartDatum[] }) {
  const hasData = data.some((datum) => datum.value > 0);
  if (!hasData) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-muted">
        Counts will appear here once content is added.
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
          <XAxis
            dataKey="label"
            tick={{ fill: "#777777", fontSize: 11 }}
            axisLine={{ stroke: "#E6E6E2" }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "#777777", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(16,16,16,0.04)" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E6E6E2",
              fontSize: 12,
              boxShadow: "0 14px 40px -18px rgba(16,16,16,0.28)",
            }}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]}>
            {data.map((datum, index) => (
              <Cell key={datum.label} fill={index % 2 === 0 ? "#176B50" : "#C5A46D"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
