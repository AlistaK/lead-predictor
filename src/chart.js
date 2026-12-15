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

const numberFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const millisecondsPerDay = 24 * 60 * 60 * 1000;

let chartInstance = null;
let chartCanvas = null;

const createUTCDate = (year, month, day) => {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

const parseDateInput = (value) => {
  const match = typeof value === 'string'
    ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
    : null;

  if (!match) {
    return null;
  }

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText) - 1;
  const day = Number(dayText);
  const date = createUTCDate(year, month, day);

  if (
    date.getUTCFullYear() !== year
    || date.getUTCMonth() !== month
    || date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
};

// Each period covers the campaign days overlapping one calendar month.
export function createCampaignPeriods(startValue, endValue) {
  const startDate = parseDateInput(startValue);
  const endDate = parseDateInput(endValue);

  if (!startDate || !endDate || endDate < startDate) {
    return [];
  }

  const periods = [];
  let monthStart = createUTCDate(
    startDate.getUTCFullYear(),
    startDate.getUTCMonth(),
    1,
  );

  while (monthStart <= endDate) {
    const nextMonth = createUTCDate(
      monthStart.getUTCFullYear(),
      monthStart.getUTCMonth() + 1,
      1,
    );
    const monthEnd = new Date(nextMonth.getTime() - millisecondsPerDay);
    const activeStart = startDate > monthStart ? startDate : monthStart;
    const activeEnd = endDate < monthEnd ? endDate : monthEnd;
    const days = Math.floor(
      (activeEnd.getTime() - activeStart.getTime()) / millisecondsPerDay,
    ) + 1;

    periods.push({
      label: monthFormatter.format(monthStart),
      days,
    });
    monthStart = nextMonth;
  }

  return periods;
}

// Allocate whole people proportionally with largest remainders. Using the
// campaign-day weights keeps partial months proportional to their duration.
export function distributeMonthlyTotal(total, weights) {
  if (!Array.isArray(weights) || weights.length === 0) {
    return [];
  }

  const validWeights = weights.every(
    (weight) => typeof weight === 'number' && Number.isFinite(weight) && weight > 0,
  );
  if (
    !validWeights
    || typeof total !== 'number'
    || !Number.isFinite(total)
    || total < 0
  ) {
    return weights.map(() => 0);
  }

  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const wholeTotal = Math.ceil(total);
  const quotas = weights.map((weight) => wholeTotal * weight / totalWeight);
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

export function createMonthlyFunnelDatasets(totals, periods) {
  const safeTotals = totals && typeof totals === 'object' ? totals : {};
  const weights = periods.map(({ days }) => days);

  return [
    { label: 'Prospects', total: safeTotals.prospects, color: '#788596' },
    { label: 'Leads', total: safeTotals.leads, color: '#a0aaba' },
    { label: 'Customers', total: safeTotals.customers, color: '#d0d5de' },
  ].map(({ label, total, color }) => ({
    label,
    data: distributeMonthlyTotal(total, weights),
    backgroundColor: color,
    borderRadius: 3,
    categoryPercentage: 0.78,
    barPercentage: 0.88,
  }));
}

// Reuse the chart attached to this canvas; Chart.js allows only one per canvas.
export function createLeadFunnelChart(canvas, totals, periods) {
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new TypeError('A canvas element is required to create the campaign chart.');
  }

  if (chartInstance && chartCanvas === canvas) {
    updateLeadFunnelChart(totals, periods);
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
      labels: periods.map(({ label }) => label),
      datasets: createMonthlyFunnelDatasets(totals, periods),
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

export function updateLeadFunnelChart(totals, periods) {
  if (!chartInstance) {
    throw new Error('Create the campaign chart before updating it.');
  }

  chartInstance.data.labels = periods.map(({ label }) => label);
  chartInstance.data.datasets = createMonthlyFunnelDatasets(totals, periods);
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
