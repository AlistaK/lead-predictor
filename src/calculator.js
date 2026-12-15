const toPositiveNumber = (value) => {
  if (typeof value !== 'number' && typeof value !== 'string') {
    return null;
  }

  if (typeof value === 'string' && value.trim() === '') {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
};

const toResponseRate = (value) => {
  const rate = toPositiveNumber(value);
  return rate !== null && rate <= 100 ? rate : null;
};

// Customers are campaign revenue divided by the average value of one order.
export function calculateCustomers(totalRevenue, averageOrderValue) {
  const revenue = toPositiveNumber(totalRevenue);
  const orderValue = toPositiveNumber(averageOrderValue);

  if (revenue === null || orderValue === null) {
    return null;
  }

  const customers = revenue / orderValue;
  return Number.isFinite(customers) && customers > 0 ? customers : null;
}

// Leads are estimated by reversing the lead response-rate percentage.
export function calculateLeads(customers, leadResponseRate) {
  const customerCount = toPositiveNumber(customers);
  const responseRate = toResponseRate(leadResponseRate);

  if (customerCount === null || responseRate === null) {
    return null;
  }

  const leads = customerCount * 100 / responseRate;
  return Number.isFinite(leads) && leads > 0 ? leads : null;
}

// Prospects are estimated by reversing the prospect response-rate percentage.
export function calculateProspects(leads, prospectResponseRate) {
  const leadCount = toPositiveNumber(leads);
  const responseRate = toResponseRate(prospectResponseRate);

  if (leadCount === null || responseRate === null) {
    return null;
  }

  const prospects = leadCount * 100 / responseRate;
  return Number.isFinite(prospects) && prospects > 0 ? prospects : null;
}

// Keep unrounded intermediate counts so the next formula uses full precision.
export function calculateLeadFunnel(inputs = {}) {
  const {
    totalRevenue,
    averageOrderValue,
    leadResponseRate,
    prospectResponseRate,
  } = inputs && typeof inputs === 'object' ? inputs : {};

  const customers = calculateCustomers(totalRevenue, averageOrderValue);
  const leads = customers === null
    ? null
    : calculateLeads(customers, leadResponseRate);
  const prospects = leads === null
    ? null
    : calculateProspects(leads, prospectResponseRate);

  return { customers, leads, prospects };
}
