export type PartnerName = 'Maulik Gajera' | 'Hetvi' | 'Deepak' | 'Naina';

export interface Partner {
  id: string;
  name: PartnerName;
  email: string;
  role: 'admin' | 'partner';
  phone?: string;
}

export type ExpensePaidFrom = 'Own Pocket' | 'Company Cash' | 'Company Bank';

export type ExpenseCategory =
  | 'Tea & Food'
  | 'Fabric'
  | 'Printing'
  | 'Transport'
  | 'Stitching'
  | 'Packaging'
  | 'Salary'
  | 'Rent'
  | 'Travel'
  | 'Other';

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  paid_by: PartnerName;
  paid_from: ExpensePaidFrom;
  category: ExpenseCategory;
  amount: number;
  note: string;
  bill_url?: string;
  created_at: string;
  updated_at: string;
  created_by: PartnerName;
}

export type MoneyInType = 'Partner Capital' | 'Other Income';
export type MoneyInMode = 'Cash' | 'Bank';

export interface MoneyIn {
  id: string;
  date: string;
  partner?: PartnerName;
  type: MoneyInType;
  amount: number;
  mode: MoneyInMode;
  note: string;
  created_at: string;
  updated_at: string;
  created_by: PartnerName;
}

export interface FabricPurchase {
  id: string;
  date: string;
  supplier: string;
  fabric_type: string;
  meters: number;
  price_per_meter: number;
  total_fabric_cost: number; // meters * price_per_meter (auto)
  transport_cost: number;
  total_cost: number; // total_fabric_cost + transport_cost
  bill_url?: string;
  meters_used: number; // derived or tracked from production
  created_at: string;
  updated_at: string;
  created_by: PartnerName;
}

export interface ProductionLot {
  id: string;
  lot_number: string; // e.g. "Design 01", "Lot 24-A"
  date: string;
  fabric_id?: string;
  fabric_name: string;
  fabric_meters_used: number;
  printing_cost: number;
  stitching_cost: number;
  packaging_cost: number;
  pieces_made: number;
  total_cost: number; // fabric cost proportion + printing + stitching + packaging
  cost_per_piece: number; // total_cost / pieces_made
  pieces_sold: number;
  created_at: string;
  updated_at: string;
  created_by: PartnerName;
}

export interface Sale {
  id: string;
  date: string;
  lot_id: string;
  lot_name: string;
  pieces_sold: number;
  selling_price_per_piece: number;
  total_revenue: number; // pieces_sold * selling_price_per_piece
  where_sold: string; // Shop, Online, Exhibition, Wholesale, Customer
  cost_per_piece: number;
  total_cost: number; // cost_per_piece * pieces_sold
  profit: number; // total_revenue - total_cost
  margin_percent: number; // (profit / total_revenue) * 100
  note?: string;
  created_at: string;
  updated_at: string;
  created_by: PartnerName;
}

export interface PartnerPayout {
  id: string;
  date: string;
  partner: PartnerName;
  amount: number;
  mode: 'Cash' | 'Bank';
  note: string;
  created_at: string;
  created_by: PartnerName;
}

export interface AuditLog {
  id: string;
  entity_type: 'expense' | 'money_in' | 'fabric' | 'production' | 'sale' | 'payout';
  entity_id: string;
  action: 'create' | 'update' | 'delete';
  changed_by: PartnerName;
  details: string; // Simple plain English text, e.g. "Hetvi edited Expense #12 amount from ₹50 to ₹70"
  previous_data?: Record<string, unknown>;
  new_data?: Record<string, unknown>;
  created_at: string;
}

export type ActiveScreen =
  | 'home'
  | 'expense'
  | 'money_in'
  | 'fabric'
  | 'production'
  | 'sale'
  | 'partners'
  | 'stock'
  | 'reports'
  | 'office_pc';
