import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateCustomers,
  calculateLeadFunnel,
  calculateLeads,
  calculateProspects,
} from '../src/calculator.js';
import {
  createCampaignPeriods,
  createMonthlyFunnelDatasets,
  distributeMonthlyTotal,
} from '../src/chart.js';

test('calculator formulas preserve full precision between stages', () => {
  assert.equal(calculateCustomers(10000, 1000), 10);
  assert.equal(calculateLeads(10, 40), 25);
  assert.equal(calculateProspects(25, 20), 125);
  assert.deepEqual(
    calculateLeadFunnel({
      totalRevenue: 10000,
      averageOrderValue: 1000,
      leadResponseRate: 40,
      prospectResponseRate: 20,
    }),
    { customers: 10, leads: 25, prospects: 125 },
  );

  const customers = calculateCustomers(1, 3);
  assert.equal(calculateLeads(customers, 40), (1 / 3) * 100 / 40);
});

test('calculator rejects empty, nonpositive, nonnumeric, and out-of-range values', () => {
  for (const value of ['', ' ', 0, -1, 'invalid', NaN, Infinity, null]) {
    assert.equal(calculateCustomers(value, 1000), null);
    assert.equal(calculateCustomers(10000, value), null);
  }

  for (const rate of ['', 0, -1, 100.01, 'invalid', NaN, Infinity, null]) {
    assert.equal(calculateLeads(10, rate), null);
    assert.equal(calculateProspects(10, rate), null);
  }

  assert.equal(calculateLeads(10, 100), 10);
  assert.equal(calculateProspects(10, 100), 10);
});

test('campaign periods include every overlapped month and prorate partial months', () => {
  assert.deepEqual(
    createCampaignPeriods('2026-05-15', '2026-07-05'),
    [
      { label: 'May 2026', days: 17 },
      { label: 'Jun 2026', days: 30 },
      { label: 'Jul 2026', days: 5 },
    ],
  );

  assert.deepEqual(
    createCampaignPeriods('2024-02-01', '2024-02-29'),
    [{ label: 'Feb 2024', days: 29 }],
  );
  assert.deepEqual(
    createCampaignPeriods('2026-05-31', '2026-06-01'),
    [
      { label: 'May 2026', days: 1 },
      { label: 'Jun 2026', days: 1 },
    ],
  );
});

test('invalid or reversed campaign dates produce no periods', () => {
  assert.deepEqual(createCampaignPeriods('', '2026-07-01'), []);
  assert.deepEqual(createCampaignPeriods('2026-02-30', '2026-03-01'), []);
  assert.deepEqual(createCampaignPeriods('2026-07-01', '2026-06-30'), []);
});

test('monthly allocation returns integers whose sum equals the displayed KPI', () => {
  const periods = createCampaignPeriods('2026-05-15', '2026-07-05');
  const allocated = distributeMonthlyTotal(125, periods.map(({ days }) => days));

  assert.deepEqual(allocated, [41, 72, 12]);
  assert.equal(allocated.reduce((sum, value) => sum + value, 0), 125);

  for (const total of [0, 1, 2, 10, 25, 125, 0.1, 1.5, 999.99]) {
    const values = distributeMonthlyTotal(total, periods.map(({ days }) => days));
    assert.ok(values.every(Number.isInteger));
    assert.equal(values.reduce((sum, value) => sum + value, 0), Math.ceil(total));
  }
});

test('all funnel datasets use the campaign period count and sum to their KPI totals', () => {
  const periods = createCampaignPeriods('2026-05-15', '2026-07-05');
  const datasets = createMonthlyFunnelDatasets({
    prospects: 125,
    leads: 25,
    customers: 10,
  }, periods);

  assert.deepEqual(datasets.map(({ data }) => data), [
    [41, 72, 12],
    [8, 15, 2],
    [3, 6, 1],
  ]);
  assert.ok(datasets.every(({ data }) => data.length === periods.length));
  assert.deepEqual(
    datasets.map(({ data }) => data.reduce((sum, value) => sum + value, 0)),
    [125, 25, 10],
  );
});
