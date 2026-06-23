"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function ReportsChart({
  data,
}: {
  data: { name: string; prizePool: number; charity: number }[];
}) {
  return (
    <div className="h-80 w-full" aria-label="Prize pool and charity contributions over time">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <Tooltip formatter={(value) => `£${Number(value).toFixed(2)}`} />
          <Bar dataKey="prizePool" fill="#4ea1ff" radius={[6, 6, 0, 0]} />
          <Bar dataKey="charity" fill="#ff554f" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
