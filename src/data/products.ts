import { Product, ProductKind, QuoteFormState } from '../types';

export const PRODUCTS: Product[] = [
  {
    name: 'Motor insurance',
    kind: 'motor',
    desc: 'Cover for your car, wherever the road takes you.',
    price: 'Build an estimate',
    tag: 'Popular',
  },
  {
    name: 'Health insurance',
    kind: 'health',
    desc: 'Healthcare cover that keeps you and your family well.',
    price: 'Build an estimate',
  },
  {
    name: 'Travel insurance',
    kind: 'travel',
    desc: 'Travel with confidence, from take-off to landing.',
    price: 'Build an estimate',
  },
  {
    name: 'Home insurance',
    kind: 'home',
    desc: 'Protect your home and the things that matter.',
    price: 'Build an estimate',
  },
];

export interface AddOnOption {
  id: string;
  label: string;
  price: number;
}

export const ADDONS_BY_KIND: Record<ProductKind, AddOnOption[]> = {
  motor: [
    { id: 'roadside', label: '24/7 Roadside Assistance', price: 180 },
    { id: 'gcc', label: 'GCC Cover Extension', price: 250 },
    { id: 'agency', label: 'Agency Repair Guarantee', price: 420 },
  ],
  health: [
    { id: 'dental', label: 'Dental & Optical Care', price: 380 },
    { id: 'maternity', label: 'Enhanced Maternity', price: 650 },
  ],
  travel: [
    { id: 'winter', label: 'Adventure & Winter Sports', price: 95 },
    { id: 'baggage', label: 'Extra Baggage & Delay', price: 65 },
  ],
  home: [
    { id: 'accidental', label: 'Accidental Damage Cover', price: 150 },
    { id: 'valuables', label: 'High-Value Jewellery & Tech', price: 220 },
  ],
};

export interface CalculatedPlan {
  tier: 'Essential' | 'Enhanced' | 'Premium';
  tag: string;
  desc: string;
  priceNum: number;
  price: string;
  period: string;
  deductible: string;
  highlights: string[];
}

export function calculatePlans(kind: ProductKind, q: QuoteFormState): CalculatedPlan[] {
  let base = 1800;
  let period = '/ year';

  if (kind === 'motor') {
    const isLuxury = ['BMW', 'Mercedes-Benz', 'Land Rover'].includes(q.make);
    const yearNum = parseInt(q.year, 10) || 2022;
    const ageFactor = Math.max(0.85, 1 - (2026 - yearNum) * 0.04);
    const coverFactor = q.cover === 'Third-party liability' ? 0.42 : 1;
    base = Math.round((isLuxury ? 3200 : 2100) * ageFactor * coverFactor);
  } else if (kind === 'health') {
    const membersFactor = q.members === 'Family (4+)' ? 3.2 : q.members === 'Couple' ? 1.9 : 1;
    const ageFactor = q.ageGroup === '46–60' ? 1.45 : q.ageGroup === '31–45' ? 1.15 : 1;
    base = Math.round(1450 * membersFactor * ageFactor);
  } else if (kind === 'travel') {
    period = q.tripType === 'Annual Multi-Trip' ? '/ year' : '/ trip';
    const destFactor = q.destination === 'Worldwide (incl. USA/Canada)' ? 1.8 : q.destination === 'Europe (Schengen)' ? 1.25 : 1;
    const tripFactor = q.tripType === 'Annual Multi-Trip' ? 4.2 : 1;
    const travCount = parseInt(q.travelers, 10) || 1;
    base = Math.round(65 * destFactor * tripFactor * travCount);
  } else if (kind === 'home') {
    const typeFactor = q.homeType === 'Villa' ? 1.6 : 1;
    const valFactor = q.contentsValue === 'AED 250,000+' ? 1.5 : q.contentsValue === 'AED 100,000 – 250,000' ? 1.2 : 1;
    base = Math.round(420 * typeFactor * valFactor);
  }

  const addonsTotal = (q.addons || []).reduce((sum, id) => {
    const found = (ADDONS_BY_KIND[kind] || []).find((a) => a.id === id);
    return sum + (found ? found.price : 0);
  }, 0);

  const essential = base + addonsTotal;
  const enhanced = Math.round(base * 1.3) + addonsTotal;
  const premium = Math.round(base * 1.72) + addonsTotal;

  return [
    {
      tier: 'Essential',
      tag: 'Value choice',
      desc: 'Core protection with essential benefits.',
      priceNum: essential,
      price: `AED ${essential.toLocaleString()}`,
      period,
      deductible: kind === 'motor' ? 'AED 1,000' : kind === 'health' ? '20% co-pay' : 'AED 250',
      highlights: ['Standard network access', '24/7 emergency helpline', 'Instant digital policy'],
    },
    {
      tier: 'Enhanced',
      tag: 'Recommended',
      desc: 'Additional benefits and higher limits.',
      priceNum: enhanced,
      price: `AED ${enhanced.toLocaleString()}`,
      period,
      deductible: kind === 'motor' ? 'AED 500' : kind === 'health' ? '10% co-pay' : 'AED 100',
      highlights: ['Expanded network & agency repair', 'Zero-paperwork claims', 'Priority support'],
    },
    {
      tier: 'Premium',
      tag: 'More cover',
      desc: 'Broader protection and added services.',
      priceNum: premium,
      price: `AED ${premium.toLocaleString()}`,
      period,
      deductible: 'AED 0',
      highlights: ['Full VIP network & zero deductible', 'Roadside & concierge included', 'Dedicated claims manager'],
    },
  ];
}

export function getInsuredItemLabel(kind: ProductKind, q: QuoteFormState): string {
  if (kind === 'motor') return `${q.make} ${q.model} · ${q.year}`;
  if (kind === 'health') return `${q.members} · ${q.ageGroup}`;
  if (kind === 'travel') return `${q.destination} · ${q.tripType}`;
  return `${q.homeType} (${q.occupancy})`;
}
