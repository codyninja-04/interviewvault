'use client';

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import type { RadarPoint } from '@/lib/types';

// The shape of a user's interview ability across the fixed axes. Filled area is
// where they stand now. Deliberately monochrome-leaning: one indigo shape on a
// quiet grid, so the dips read instantly.
export default function WeaknessRadar({ data }: { data: RadarPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis
            dataKey="topic"
            tick={{ fill: '#94A3B8', fontSize: 11 }}
          />
          <PolarRadiusAxis
            domain={[0, 100]}
            tick={{ fill: '#475569', fontSize: 10 }}
            axisLine={false}
          />
          <Radar
            name="You"
            dataKey="score"
            stroke="#6366F1"
            fill="#6366F1"
            fillOpacity={0.35}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
