import React from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  type ChartOptions
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import type { TypeScoreSummary } from '../lib/score';
import type { EnneagramTypeId, TypeProfile } from '../lib/types';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip);

interface ResultRadarChartProps {
  typeScores: TypeScoreSummary[];
  typeProfiles: Record<EnneagramTypeId, TypeProfile>;
  accentColor: string;
}

export const ResultRadarChart: React.FC<ResultRadarChartProps> = ({
  typeScores,
  typeProfiles,
  accentColor
}) => {
  const labels = typeScores.map((s) => `${s.type}번 ${typeProfiles[s.type].name}`);
  const values = typeScores.map((s) => s.raw);
  const pointColors = typeScores.map((s) =>
    s.isHighest ? typeProfiles[s.type].color : '#8B97A8'
  );
  const pointRadii = typeScores.map((s) => (s.isHighest ? 6 : 3.5));

  const data = {
    labels,
    datasets: [
      {
        label: '유형별 원점수 (최대 45점)',
        data: values,
        backgroundColor: `${accentColor}26`,
        borderColor: accentColor,
        borderWidth: 2.2,
        pointBackgroundColor: pointColors,
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 1.5,
        pointRadius: pointRadii,
        pointHoverRadius: 7
      }
    ]
  };

  const options: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: true,
    scales: {
      r: {
        min: 0,
        max: 45,
        ticks: {
          stepSize: 9,
          backdropColor: 'transparent',
          color: '#556274',
          font: {
            family: "'Pretendard Variable', Pretendard, sans-serif",
            size: 11
          }
        },
        grid: {
          color: '#E2E7E3'
        },
        angleLines: {
          color: '#E2E7E3'
        },
        pointLabels: {
          color: '#212B36',
          font: {
            family: "'Pretendard Variable', Pretendard, sans-serif",
            size: 12,
            weight: 600
          }
        }
      }
    },
    plugins: {
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const raw = Number(ctx.raw);
            const avg = (raw / 9).toFixed(2);
            return ` ${raw} / 45점 (평균 ${avg} / 5.00)`;
          }
        }
      }
    }
  };

  return (
    <div className="radar-wrapper" role="img" aria-label="1번부터 9번까지 유형별 점수 방사형 그래프">
      <Radar data={data} options={options} />
    </div>
  );
};
