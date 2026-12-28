import { BarChart3 } from 'lucide-react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { ChartCard } from '../../../common/ChartCard';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

export function TaskOverviewChart({ data = null }) {
  const hasSeries =
    Boolean(data) &&
    Array.isArray(data.labels) &&
    data.labels.length > 0 &&
    Array.isArray(data.assigned) &&
    Array.isArray(data.completed);

  const legendSlot = (
    <div className="flex items-center gap-5 text-[12.5px] font-medium text-[#334155]">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-[2px] bg-[#8BAAC9]" />
        Assigned
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-[2px] bg-[#9872B4]" />
        Completed
      </span>
    </div>
  );

  if (!hasSeries) {
    return (
      <ChartCard title="Task Overview" headerRight={legendSlot} className="h-full">
        <div className="flex h-[180px] flex-col items-center justify-center rounded-lg border border-dashed border-[#E2E5E9] bg-[#F8F9FB] px-4 text-center">
          <BarChart3 className="h-6 w-6 text-[#94A3B8]" aria-hidden="true" />
          <p className="mt-2 text-xs font-semibold text-[#17212B]">
            Historical Task Overview Unavailable
          </p>
          <p className="mt-1 max-w-sm text-[11px] text-[#64748B]">
            The backend does not currently expose weekday Assigned vs. Completed
            time-series data. Chart values are withheld rather than fabricated.
          </p>
        </div>
      </ChartCard>
    );
  }

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'Assigned',
        data: data.assigned,
        backgroundColor: '#8BAAC9',
        borderRadius: 2,
        barPercentage: 0.72,
        categoryPercentage: 0.56,
      },
      {
        label: 'Completed',
        data: data.completed,
        backgroundColor: '#9872B4',
        borderRadius: 2,
        barPercentage: 0.72,
        categoryPercentage: 0.56,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#203F50',
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#64748B',
          font: { size: 11.5 },
        },
      },
      y: {
        min: 0,
        suggestedMax: 20,
        ticks: {
          stepSize: 5,
          color: '#64748B',
          font: { size: 11.5 },
          padding: 6,
        },
        border: { display: false },
        grid: {
          color: '#EDF0F4',
        },
      },
    },
  };

  return (
    <ChartCard title="Task Overview" headerRight={legendSlot} className="h-full">
      <div className="h-[180px] w-full">
        <Bar data={chartData} options={options} />
      </div>
    </ChartCard>
  );
}
