"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export type DailyData = {
  date: string;
  profit: number;
};

export default function ProfitChart({ data }: { data: DailyData[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl p-6 shadow-md border border-gray-700 h-full flex items-center justify-center">
        <p className="text-gray-400">Sem dados para o gráfico.</p>
      </div>
    );
  }

  const chartData = {
    labels: data.map((d) => d.date),
    datasets: [
      {
        label: "Lucro Diário",
        data: data.map((d) => d.profit),
        borderColor: "rgb(52, 211, 153)", // emerald-400
        backgroundColor: "rgba(52, 211, 153, 0.1)",
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: "rgb(52, 211, 153)",
        pointRadius: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        mode: "index" as const,
        intersect: false,
        backgroundColor: "rgba(17, 24, 39, 0.8)", // gray-900
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "rgb(55, 65, 81)", // gray-700
        borderWidth: 1,
        callbacks: {
          label: function (context: any) {
            let label = context.dataset.label || "";
            if (label) {
              label += ": ";
            }
            if (context.parsed.y !== null) {
              label += "R$ " + context.parsed.y.toFixed(2);
            }
            return label;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
          color: "rgba(75, 85, 99, 0.2)",
        },
        ticks: {
          color: "rgb(156, 163, 175)", // gray-400
        },
      },
      y: {
        grid: {
          color: "rgba(75, 85, 99, 0.2)",
        },
        ticks: {
          color: "rgb(156, 163, 175)",
          callback: function (value: any) {
            return "R$ " + value;
          },
        },
      },
    },
  };

  return (
    <div className="bg-gray-800 rounded-xl p-4 shadow-md border border-gray-700 h-full flex flex-col">
      <h3 className="text-yellow-400 font-bold mb-4">Evolução P/L (Diário)</h3>
      <div className="flex-1 w-full relative min-h-[250px]">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
