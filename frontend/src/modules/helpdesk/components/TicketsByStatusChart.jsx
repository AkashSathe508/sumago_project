import { ArcElement, Chart as ChartJS, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { ChartCard } from '../../../common/ChartCard';

ChartJS.register(ArcElement, Tooltip);

export function TicketsByStatusChart({ data }) {
  const { open = 0, inProgress = 0, resolved = 0, total = 0, breakdown = {} } = data || {};
  const hasAnyTickets = total > 0;

  const chartData = {
    labels: ['Open', 'In Progress', 'Resolved'],
    datasets: [
      {
        data: hasAnyTickets ? [open, inProgress, resolved] : [1],
        backgroundColor: hasAnyTickets
          ? ['#E66B6B', '#599BC9', '#69BE78']
          : ['#E2E5E9'],
        hoverBackgroundColor: hasAnyTickets
          ? ['#DC5C5C', '#498DBD', '#59B068']
          : ['#E2E5E9'],
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '66%',
    rotation: 0,
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: hasAnyTickets,
        backgroundColor: '#203F50',
        padding: 10,
        cornerRadius: 8,
      },
    },
  };

  const legendItems = [
    {
      label: 'Open',
      subLabel:
        breakdown.open !== undefined
          ? `open: ${breakdown.open}, assigned: ${breakdown.assigned ?? 0}`
          : null,
      count: open,
      color: '#E66B6B',
    },
    {
      label: 'In Progress',
      subLabel:
        breakdown.in_progress !== undefined
          ? `in_progress: ${breakdown.in_progress}, pending: ${breakdown.pending ?? 0}`
          : null,
      count: inProgress,
      color: '#599BC9',
    },
    {
      label: 'Resolved',
      subLabel:
        breakdown.resolved !== undefined
          ? `resolved: ${breakdown.resolved}, closed: ${breakdown.closed ?? 0}`
          : null,
      count: resolved,
      color: '#69BE78',
    },
  ];

  return (
    <ChartCard title="Tickets by Status" className="h-full">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-2">
        {/* Doughnut with center total */}
        <div className="relative h-[168px] w-[168px] shrink-0 mx-auto sm:mx-2">
          <Doughnut data={chartData} options={options} />
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[26px] font-bold text-[#17212B] leading-none tabular-nums">
              {total}
            </span>
            <span className="mt-1 text-[11px] font-medium text-[#64748B]">
              Total Tickets
            </span>
          </div>
        </div>

        {/* Status Legend & Counts */}
        <div className="w-full flex-1 space-y-3.5 sm:pr-2">
          {legendItems.map((item) => (
            <div
              key={item.label}
              className="flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-2.5">
                <span
                  className="mt-1 h-3 w-3 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <div>
                  <span className="text-[13.5px] font-medium text-[#334155]">
                    {item.label}
                  </span>
                  {item.subLabel && (
                    <p className="text-[10.5px] text-[#64748B]">
                      {item.subLabel}
                    </p>
                  )}
                </div>
              </div>
              <span className="text-[14px] font-bold text-[#17212B] tabular-nums">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  );
}
