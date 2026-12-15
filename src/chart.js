import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Legend, Tooltip);

export const campaignMonths = Array.from(
  { length: 6 },
  (_, index) => `Month ${index + 1}`,
);
const monthlyWeights = [1, 2, 3, 4, 5, 6];
const totalWeight = monthlyWeights.reduce((sum, weight) => sum + weight, 0);
const numberFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });

let chartInstance = null;
let chartCanvas = null;

// Allocate whole people proportionally with largest remainders. Using the
// displayed KPI total keeps the six monthly integers equal to that KPI.
export function distributeMonthlyTotal(total) {
  if (typeof total !== 'number' || !Number.isFinite(total) || total < 0) {
    return monthlyWeights.map(() => 0);
  }

  const wholeTotal = Math.ceil(total);
  const quotas = monthlyWeights.map((weight) => wholeTotal * weight / totalWeight);
  const monthlyValues = quotas.map(Math.floor);
  const remainingPeople = wholeTotal - monthlyValues.reduce((sum, value) => sum + value, 0);
  const remainderOrder = quotas
    .map((quota, index) => ({ index, remainder: quota - monthlyValues[index] }))
    .sort((left, right) => (
      right.remainder - left.remainder || left.index - right.index
    ));

  remainderOrder
    .slice(0, remainingPeople)
    .forEach(({ index }) => {
      monthlyValues[index] += 1;
    });

  return monthlyValues;
}

export function createMonthlyFunnelDatasets(totals) {
  const safeTotals = totals && typeof totals === 'object' ? totals : {};

  return [
    { label: 'Prospects', total: safeTotals.prospects, color: '#788596' },
    { label: 'Leads', total: safeTotals.leads, color: '#a0aaba' },
    { label: 'Customers', total: safeTotals.customers, color: '#d0d5de' },
  ].map(({ label, total, color }) => ({
    label,
    data: distributeMonthlyTotal(total),
    backgroundColor: color,
    borderRadius: 3,
    categoryPercentage: 0.78,
    barPercentage: 0.88,
  }));
}

// Reuse the chart attached to this canvas; Chart.js allows only one per canvas.
export function createLeadFunnelChart(canvas, totals) {
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new TypeError('A canvas element is required to create the campaign chart.');
  }

  if (chartInstance && chartCanvas === canvas) {
    updateLeadFunnelChart(totals);
    return chartInstance;
  }

  if (chartInstance) {
    chartInstance.destroy();
  }

  const existingChart = Chart.getChart(canvas);
  if (existingChart) {
    existingChart.destroy();
  }

  chartCanvas = canvas;
  chartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: campaignMonths,
      datasets: createMonthlyFunnelDatasets(totals),
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 180,
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'start',
          labels: {
            color: '#c9d0dc',
            usePointStyle: true,
            pointStyle: 'rectRounded',
            boxWidth: 10,
            boxHeight: 10,
            padding: 18,
            font: {
              family: 'Inter, system-ui, sans-serif',
              size: 12,
            },
          },
        },
        tooltip: {
          backgroundColor: '#2b3649',
          borderColor: '#414d60',
          borderWidth: 1,
          titleColor: '#f7f8fb',
          bodyColor: '#e2e6ed',
          padding: 10,
          callbacks: {
            title: (items) => items[0]?.label ?? '',
            label: (context) => (
              `${context.dataset.label}: ${numberFormatter.format(context.parsed.x)}`
            ),
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'People',
            color: '#aeb8c8',
            font: {
              family: 'Inter, system-ui, sans-serif',
              size: 11,
            },
          },
          ticks: {
            color: '#c4cbd6',
            callback: (value) => numberFormatter.format(Number(value)),
            maxTicksLimit: 7,
          },
          grid: {
            color: 'rgb(185 196 211 / 10%)',
          },
          border: {
            display: false,
          },
        },
        y: {
          title: {
            display: true,
            text: 'Months',
            color: '#e0e4eb',
            font: {
              family: 'Inter, system-ui, sans-serif',
              size: 12,
            },
          },
          ticks: {
            color: '#e0e4eb',
          },
          grid: {
            display: false,
          },
          border: {
            display: false,
          },
        },
      },
    },
  });

  return chartInstance;
}

export function updateLeadFunnelChart(totals) {
  if (!chartInstance) {
    throw new Error('Create the campaign chart before updating it.');
  }

  chartInstance.data.datasets = createMonthlyFunnelDatasets(totals);
  chartInstance.update();
  return chartInstance.data.datasets;
}

export function destroyLeadFunnelChart() {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
    chartCanvas = null;
  }
}
