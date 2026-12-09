export type ProductKind = 'motor' | 'health' | 'travel' | 'home';

export interface Product {
  name: string;
  kind: ProductKind;
  desc: string;
  price: string;
  tag?: string;
}

export interface Policy {
  id: string;
  name: string;
  type: 'Motor' | 'Health' | 'Travel' | 'Home';
  kind: ProductKind;
  insuredItem: string;
  holderName: string;
  provider: string;
  startDate: string;
  expiry: string;
  status: 'Active' | 'Expiring soon' | 'Renewed' | 'Demo only';
  premium: string;
  premiumAmount: number;
  coverage: string;
  deductible: string;
  emirate: string;
  addons?: string[];
}

export interface ClaimTimelineItem {
  date: string;
  title: string;
  description: string;
  done: boolean;
}

export interface ClaimNote {
  author: string;
  date: string;
  text: string;
}

export interface Claim {
  id: string;
  policyId?: string;
  type: string;
  date: string;
  emirate: string;
  referenceNo?: string;
  description: string;
  status: 'Submitted' | 'Under review' | 'Assessment' | 'Settled';
  step: number;
  amount: string;
  files: string[];
  notes?: ClaimNote[];
  timeline: ClaimTimelineItem[];
}

export interface DocumentItem {
  id: string;
  name: string;
  category: string;
  size: string;
  date: string;
  status: 'Verified' | 'Pending';
  contentSummary?: string;
  dataUrl?: string;
  mimeType?: string;
}

export interface PaymentItem {
  id: string;
  policyId: string;
  title: string;
  date: string;
  amount: string;
  amountNum: number;
  method: string;
  status: 'Paid' | 'Demo payment';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export interface UserProfile {
  name: string;
  mobile: string;
  email: string;
  emirate: string;
  verified: boolean;
}

export interface QuoteFormState {
  // Motor
  make: string;
  model: string;
  year: string;
  // Health
  members: string;
  ageGroup: string;
  // Travel
  destination: string;
  tripType: string;
  travelers: string;
  // Home
  homeType: string;
  occupancy: string;
  contentsValue: string;
  // Common
  emirate: string;
  cover: string;
  addons: string[];
}
