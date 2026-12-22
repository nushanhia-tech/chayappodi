export type PaymentStatus = "pending" | "verified" | "rejected";
export type OrderStatus = "received" | "packed" | "shipped" | "delivered";
export type StockLogType = "restock" | "order_deduction" | "adjustment";

export interface Order {
  id: string;
  order_code: string;
  name: string;
  address: string;
  phone: string;
  place: string;
  latitude: number | null;
  longitude: number | null;
  is_care_of: boolean;
  care_of_name: string | null;
  qty_1kg: number;
  qty_half_kg: number;
  total_kg: number;
  extra_donation?: number;
  total_amount: number;
  utr_number: string | null;
  screenshot_url: string | null;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  created_at: string;
}

export interface StockLog {
  id: string;
  change_kg: number;
  type: StockLogType;
  note: string | null;
  created_at: string;
}

export interface AppSettings {
  id: number;
  price_1kg: number;
  price_half_kg: number;
  upi_id: string;
  merchant_name: string;
  carousel_images: string[];
  admin_pin?: string;
  updated_at: string;
}

export interface ImpactStats {
  totalKgDonated: number;
  totalContributors: number;
  currentStockKg: number;
  totalOrders: number;
  totalCollectedAmount: number;
  pendingAmount: number;
}

export interface ContributorRank {
  name: string;
  place: string;
  totalKg: number;
  totalAmount: number;
  ordersCount: number;
}

export interface CareOfRank {
  careOfName: string;
  ordersCount: number;
  totalKg: number;
  totalAmount: number;
  verifiedAmount: number;
  pendingAmount: number;
}
