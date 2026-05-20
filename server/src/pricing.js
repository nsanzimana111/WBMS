export const pricingRules = {
  Small: {
    Basic: 2000,
    Special: 3500,
    Vip: 9000
  },
  Medium: {
    Basic: 5000,
    Special: 7000,
    Vip: 12000
  },
  'Big/Long': {
    Basic: 8000,
    Special: 12000,
    Vip: 15000
  }
};

const sizeMultipliers = {
  Small: 1,
  Medium: 1.5,
  'Big/Long': 2
};

export function calculateAmount(vehicleSize, packageName, baseFee = 0) {
  const amount = pricingRules[vehicleSize]?.[packageName];

  if (amount) {
    return amount;
  }

  const multiplier = sizeMultipliers[vehicleSize];
  const numericBaseFee = Number(baseFee);

  if (multiplier && numericBaseFee > 0) {
    return Math.round(numericBaseFee * multiplier);
  }

  if (!multiplier) {
    const error = new Error('Invalid vehicle size or package.');
    error.status = 400;
    throw error;
  }

  const error = new Error('Package fee must be greater than zero.');
  error.status = 400;
  throw error;
}
