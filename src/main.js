import './style.css';
import { calculateLeadFunnel } from './calculator.js';
import {
  createCampaignPeriods,
  createLeadFunnelChart,
  destroyLeadFunnelChart,
  updateLeadFunnelChart,
} from './chart.js';

const icon = (name) => {
  const paths = {
    filter: '<path d="M4 5h16l-6.5 7.5v5L10.5 19v-6.5L4 5Z"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h5l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5Z"/><path d="M3.5 9h17"/>',
    person: '<circle cx="12" cy="8" r="3"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0"/>',
    trophy: '<path d="M8 4h8v4a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5v2a4 4 0 0 0 4 4M16 6h3v2a4 4 0 0 1-4 4M12 12v5m-4 3h8m-7-3h6"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M7.5 3v4M16.5 3v4M4 9h16"/>',
  };

  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths[name]}</svg>`;
};

const kpis = [
  { key: 'prospects', label: 'Prospects', value: '125', percentage: '100%', progress: 100, icon: 'folder' },
  { key: 'leads', label: 'Leads', value: '25', percentage: '20%', progress: 20, icon: 'person' },
  { key: 'customers', label: 'Customers', value: '10', percentage: '8%', progress: 8, icon: 'trophy' },
];

document.querySelector('#app').innerHTML = `
  <div class="dashboard">
    <aside class="sidebar" aria-label="Campaign settings">
      <a class="brand" href="#" aria-label="Lead Predictor home">
        <span class="brand-mark">${icon('filter')}</span>
        <span class="brand-name"><strong>Lead</strong>Predictor</span>
      </a>

      <form class="settings-panel">
        <div class="field">
          <label for="language">Language</label>
          <select id="language" name="language">
            <option value="en">🇺🇸 English</option>
            <option value="bg">🇧🇬 Bulgarian</option>
          </select>
        </div>

        <div class="field">
          <label for="currency">Currency</label>
          <select id="currency" name="currency">
            <option value="usd">$ US Dollar</option>
            <option value="eur">€ Euro</option>
            <option value="gbp">£ British Pound</option>
          </select>
        </div>

        <div class="field">
          <label for="campaign-start">Campaign Start</label>
          <div class="input-wrap has-icon">
            <input id="campaign-start" name="campaign-start" type="date" value="2026-05-08" />
            ${icon('calendar')}
          </div>
        </div>

        <div class="field">
          <label for="campaign-end">Campaign End</label>
          <div class="input-wrap has-icon">
            <input id="campaign-end" name="campaign-end" type="date" value="2026-11-04" />
            ${icon('calendar')}
          </div>
        </div>

        <div class="field">
          <label for="total-revenue">Total Revenue</label>
          <div class="input-wrap money-input">
            <span aria-hidden="true">$</span>
            <input id="total-revenue" name="total-revenue" type="number" min="0" value="10000" />
          </div>
        </div>

        <div class="field">
          <label for="average-order-value">Avg. Order Value</label>
          <div class="input-wrap money-input">
            <span aria-hidden="true">$</span>
            <input id="average-order-value" name="average-order-value" type="number" min="0" value="1000" />
          </div>
        </div>
      </form>
    </aside>

    <main class="main-content">
      <section class="chart-panel panel" aria-label="Campaign overview">
        <figure class="chart-placeholder" aria-labelledby="chart-title">
          <figcaption class="sr-only" id="chart-title">Prospects, leads, and customers by campaign month</figcaption>
          <div class="chart-plot">
            <canvas
              class="campaign-chart"
              id="campaign-chart"
              role="img"
              aria-label="Horizontal bar chart comparing prospects, leads, and customers across the selected campaign period"
            >
              Monthly campaign results for prospects, leads, and customers.
            </canvas>
          </div>
        </figure>

        <section class="kpi-list" aria-label="Campaign results">
          ${kpis.map(({ key, label, value, percentage, progress, icon: iconName }, index) => `
            <article class="kpi-card kpi-card-${index + 1}">
              <div class="kpi-heading">
                <span class="kpi-icon">${icon(iconName)}</span>
                <h2>${label}</h2>
                <span class="kpi-percentage" data-kpi-percentage="${key}">${percentage}</span>
              </div>
              <p class="kpi-value" data-kpi-value="${key}">${value}</p>
              <div
                class="progress-track"
                data-kpi-progress="${key}"
                role="progressbar"
                aria-label="${label} percentage"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow="${progress}"
              >
                <span style="--progress: ${progress}%"></span>
              </div>
            </article>
          `).join('')}
        </section>

        <div class="monthly-table-wrap">
          <table class="monthly-table">
            <caption>Monthly people by campaign stage</caption>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Prospects</th>
                <th scope="col">Leads</th>
                <th scope="col">Customers</th>
              </tr>
            </thead>
            <tbody>
            </tbody>
          </table>
        </div>
      </section>

      <section class="response-panel panel" aria-label="Response rate settings">
        <div class="range-field">
          <label for="lead-response">Lead Response Rate</label>
          <input id="lead-response" name="lead-response" type="range" min="0" max="100" value="40" />
          <output for="lead-response">40.00%</output>
        </div>
        <div class="range-field">
          <label for="prospect-response">Prospect Response Rate</label>
          <input id="prospect-response" name="prospect-response" type="range" min="0" max="100" value="20" />
          <output for="prospect-response">20.00%</output>
        </div>
      </section>
    </main>
  </div>
`;

document.querySelectorAll('.range-field input').forEach((slider) => {
  const output = document.querySelector(`output[for="${slider.id}"]`);
  const updateOutput = () => {
    output.value = `${Number(Number(slider.value).toFixed(1))}%`;
    slider.style.setProperty('--range-progress', `${slider.value}%`);
  };

  updateOutput();
  slider.addEventListener('input', updateOutput);
});

const formatCount = (count) => (
  count === null ? '—' : String(Math.ceil(count))
);

const formatPercentage = (percentage) => (
  percentage === null ? '—' : `${Number(percentage.toFixed(1))}%`
);

const updateMonthlyTable = (periods, datasets) => {
  const monthlyValues = Object.fromEntries(
    datasets.map((dataset) => [dataset.label.toLowerCase(), dataset.data]),
  );
  const tableBody = document.querySelector('.monthly-table tbody');

  tableBody.innerHTML = periods.map(({ label }, monthIndex) => `
    <tr>
      <th scope="row">${label}</th>
      <td>${monthlyValues.prospects[monthIndex]}</td>
      <td>${monthlyValues.leads[monthIndex]}</td>
      <td>${monthlyValues.customers[monthIndex]}</td>
    </tr>
  `).join('');
};

const updateDashboard = () => {
  const funnel = calculateLeadFunnel({
    totalRevenue: document.querySelector('#total-revenue').value,
    averageOrderValue: document.querySelector('#average-order-value').value,
    leadResponseRate: document.querySelector('#lead-response').value,
    prospectResponseRate: document.querySelector('#prospect-response').value,
  });
  const periods = createCampaignPeriods(
    document.querySelector('#campaign-start').value,
    document.querySelector('#campaign-end').value,
  );
  const monthlyDatasets = updateLeadFunnelChart(funnel, periods);
  updateMonthlyTable(periods, monthlyDatasets);

  const percentages = {
    prospects: funnel.prospects === null ? null : 100,
    leads: funnel.leads === null || funnel.prospects === null
      ? null
      : funnel.leads / funnel.prospects * 100,
    customers: funnel.customers === null || funnel.prospects === null
      ? null
      : funnel.customers / funnel.prospects * 100,
  };

  Object.entries(funnel).forEach(([key, count]) => {
    document.querySelector(`[data-kpi-value="${key}"]`).textContent = formatCount(count);

    const percentage = percentages[key];
    document.querySelector(`[data-kpi-percentage="${key}"]`).textContent =
      formatPercentage(percentage);

    const progress = document.querySelector(`[data-kpi-progress="${key}"]`);
    const progressValue = percentage === null ? 0 : Math.min(100, Math.max(0, percentage));
    if (percentage === null) {
      progress.removeAttribute('aria-valuenow');
      progress.setAttribute('aria-valuetext', 'Unavailable');
    } else {
      progress.setAttribute('aria-valuenow', String(progressValue));
      progress.removeAttribute('aria-valuetext');
    }

    progress.style.setProperty('--progress', `${progressValue}%`);
  });
};

createLeadFunnelChart(document.querySelector('#campaign-chart'), {
  prospects: 0,
  leads: 0,
  customers: 0,
}, createCampaignPeriods(
  document.querySelector('#campaign-start').value,
  document.querySelector('#campaign-end').value,
));

document.querySelectorAll(
  '#total-revenue, #average-order-value, #lead-response, #prospect-response',
).forEach((input) => {
  input.addEventListener('input', updateDashboard);
});

document.querySelectorAll('#campaign-start, #campaign-end').forEach((input) => {
  input.addEventListener('input', updateDashboard);
  input.addEventListener('change', updateDashboard);
});

updateDashboard();

if (import.meta.hot) {
  import.meta.hot.dispose(destroyLeadFunnelChart);
}
