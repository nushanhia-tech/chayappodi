import { getSupabaseClient } from "./supabase";
import type {
  AppSettings,
  CareOfRank,
  ContributorRank,
  ImpactStats,
  Order,
  OrderStatus,
  PaymentStatus,
  StockLog,
} from "@/types/database";

const DEFAULT_SETTINGS: AppSettings = {
  id: 1,
  price_1kg: 500,
  price_half_kg: 260,
  upi_id: "chayappodi@upi",
  merchant_name: "Chayappodi Donation Programme",
  carousel_images: [
    "/images/tea-1.svg",
    "/images/tea-2.svg",
    "/images/tea-3.svg",
  ],
  admin_pin: process.env.NEXT_PUBLIC_ADMIN_PIN || "2026",
  updated_at: new Date().toISOString(),
};

const DEMO_ORDERS: Order[] = [
  {
    id: "demo-1",
    order_code: "CHY-2026-1042",
    name: "Muhammed Riyas",
    address: "Kalladipatta House, Pattambi",
    phone: "9847011223",
    place: "Pattambi",
    latitude: 10.8056,
    longitude: 76.1916,
    is_care_of: true,
    care_of_name: "Haneefa Master",
    qty_1kg: 5,
    qty_half_kg: 2,
    total_kg: 6,
    total_amount: 3020,
    utr_number: "412899012345",
    screenshot_url: null,
    payment_status: "verified",
    order_status: "delivered",
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "demo-2",
    order_code: "CHY-2026-1087",
    name: "Fathima Suhra",
    address: "Green Valley Villa, Perinthalmanna",
    phone: "9895123456",
    place: "Perinthalmanna",
    latitude: 10.9768,
    longitude: 76.2224,
    is_care_of: true,
    care_of_name: "Haneefa Master",
    qty_1kg: 4,
    qty_half_kg: 0,
    total_kg: 4,
    total_amount: 2000,
    utr_number: "412900445566",
    screenshot_url: null,
    payment_status: "verified",
    order_status: "shipped",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "demo-3",
    order_code: "CHY-2026-1103",
    name: "Abdul Latheef",
    address: "Main Road, Shoranur",
    phone: "9447223344",
    place: "Shoranur",
    latitude: 10.7618,
    longitude: 76.2711,
    is_care_of: false,
    care_of_name: null,
    qty_1kg: 3,
    qty_half_kg: 2,
    total_kg: 4,
    total_amount: 2020,
    utr_number: "413011223344",
    screenshot_url: null,
    payment_status: "verified",
    order_status: "packed",
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "demo-4",
    order_code: "CHY-2026-1129",
    name: "Ayisha Beevi",
    address: "Near Juma Masjid, Thrithala",
    phone: "9745009988",
    place: "Thrithala",
    latitude: 10.808,
    longitude: 76.128,
    is_care_of: true,
    care_of_name: "Shameer Ali",
    qty_1kg: 2,
    qty_half_kg: 2,
    total_kg: 3,
    total_amount: 1520,
    utr_number: "413155667788",
    screenshot_url: null,
    payment_status: "pending",
    order_status: "received",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "demo-5",
    order_code: "CHY-2026-1154",
    name: "Suhail Rahman",
    address: "Palakkad Town",
    phone: "9946112299",
    place: "Palakkad",
    latitude: 10.7867,
    longitude: 76.6548,
    is_care_of: false,
    care_of_name: null,
    qty_1kg: 2,
    qty_half_kg: 0,
    total_kg: 2,
    total_amount: 1000,
    utr_number: "413288990011",
    screenshot_url: null,
    payment_status: "verified",
    order_status: "delivered",
    created_at: new Date(Date.now() - 3600000 * 10).toISOString(),
  },
];

const DEMO_STOCK_LOGS: StockLog[] = [
  {
    id: "stock-1",
    change_kg: 250,
    type: "restock",
    note: "Initial Programme Opening Stock",
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: "stock-2",
    change_kg: -19,
    type: "order_deduction",
    note: "Orders dispatched & confirmed",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

const LS_KEYS = {
  orders: "chayappodi_demo_orders",
  stock: "chayappodi_demo_stock",
  settings: "chayappodi_demo_settings",
};

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function generateOrderCode(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CHY-${year}-${rand}`;
}

export async function fetchSettings(): Promise<AppSettings> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return readLocal<AppSettings>(LS_KEYS.settings, DEFAULT_SETTINGS);
  }
  const { data, error } = await supabase
    .from("app_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return DEFAULT_SETTINGS;
  }
  return {
    ...data,
    price_1kg: Number(data.price_1kg),
    price_half_kg: Number(data.price_half_kg),
    carousel_images: Array.isArray(data.carousel_images)
      ? data.carousel_images
      : DEFAULT_SETTINGS.carousel_images,
  };
}

export async function updateSettings(
  updates: Partial<Omit<AppSettings, "id" | "updated_at">>
): Promise<AppSettings> {
  const current = await fetchSettings();
  const next: AppSettings = {
    ...current,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  const supabase = getSupabaseClient();
  if (!supabase) {
    writeLocal(LS_KEYS.settings, next);
    return next;
  }

  const basePayload = {
    id: 1,
    price_1kg: next.price_1kg,
    price_half_kg: next.price_half_kg,
    upi_id: next.upi_id,
    merchant_name: next.merchant_name,
    carousel_images: next.carousel_images,
    updated_at: next.updated_at,
  };

  const payload =
    updates.admin_pin !== undefined
      ? { ...basePayload, admin_pin: updates.admin_pin }
      : basePayload;

  let { data, error } = await supabase
    .from("app_settings")
    .upsert(payload, { onConflict: "id" })
    .select()
    .single();

  if (error && updates.admin_pin !== undefined && error.message.includes("admin_pin")) {
    const retry = await supabase
      .from("app_settings")
      .upsert(basePayload, { onConflict: "id" })
      .select()
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    throw new Error(
      `Failed to save settings (${error.message}). If using Supabase, please re-run supabase/schema.sql in your SQL Editor to update RLS policies.`
    );
  }

  return {
    ...data,
    price_1kg: Number(data.price_1kg),
    price_half_kg: Number(data.price_half_kg),
    carousel_images: Array.isArray(data.carousel_images)
      ? data.carousel_images
      : next.carousel_images,
  };
}

export async function fetchOrders(): Promise<Order[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return readLocal<Order[]>(LS_KEYS.orders, DEMO_ORDERS);
  }

  const pageSize = 1000;
  const first = await supabase
    .from("orders")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, pageSize - 1);

  if (first.error || !first.data) return [];
  const allRows: Record<string, unknown>[] = [...first.data];
  const total = first.count ?? allRows.length;

  if (total > pageSize) {
    const promises = [];
    for (let from = pageSize; from < total; from += pageSize) {
      promises.push(
        supabase
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false })
          .range(from, from + pageSize - 1)
      );
    }
    const results = await Promise.all(promises);
    for (const res of results) {
      if (res.data) allRows.push(...res.data);
    }
  }

  return allRows.map((row) => ({
    ...(row as unknown as Order),
    qty_1kg: Number(row.qty_1kg),
    qty_half_kg: Number(row.qty_half_kg),
    total_kg: Number(row.total_kg),
    total_amount: Number(row.total_amount),
  }));
}

export async function fetchPublicImpactAndLeaderboard(): Promise<{
  totalKgDonated: number;
  totalContributors: number;
  leaderboard: ContributorRank[];
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const orders = readLocal<Order[]>(LS_KEYS.orders, DEMO_ORDERS);
    const stats = computeImpactStats(orders, []);
    return {
      totalKgDonated: stats.totalKgDonated,
      totalContributors: stats.totalContributors,
      leaderboard: computeContributorLeaderboard(orders),
    };
  }

  const pageSize = 1000;
  const cols = "name, place, phone, total_kg, total_amount, payment_status";
  const first = await supabase
    .from("orders")
    .select(cols, { count: "exact" })
    .neq("payment_status", "rejected")
    .range(0, pageSize - 1);

  if (first.error || !first.data) {
    return { totalKgDonated: 0, totalContributors: 0, leaderboard: [] };
  }

  const rows: {
    name: string;
    place: string;
    phone: string;
    total_kg: number;
    total_amount: number;
  }[] = first.data.map((r) => ({
    name: String(r.name),
    place: String(r.place),
    phone: String(r.phone),
    total_kg: Number(r.total_kg),
    total_amount: Number(r.total_amount),
  }));

  const total = first.count ?? rows.length;
  if (total > pageSize) {
    const promises = [];
    for (let from = pageSize; from < total; from += pageSize) {
      promises.push(
        supabase
          .from("orders")
          .select(cols)
          .neq("payment_status", "rejected")
          .range(from, from + pageSize - 1)
      );
    }
    const results = await Promise.all(promises);
    for (const res of results) {
      if (res.data) {
        for (const r of res.data) {
          rows.push({
            name: String(r.name),
            place: String(r.place),
            phone: String(r.phone),
            total_kg: Number(r.total_kg),
            total_amount: Number(r.total_amount),
          });
        }
      }
    }
  }

  let totalKgDonated = 0;
  const uniquePhones = new Set<string>();
  const map = new Map<string, ContributorRank>();

  for (const r of rows) {
    totalKgDonated += r.total_kg;
    uniquePhones.add(r.phone.replace(/\D/g, "") || r.name.toLowerCase());
    const key = `${r.name.trim().toLowerCase()}__${r.phone.trim()}`;
    const existing = map.get(key);
    if (existing) {
      existing.totalKg += r.total_kg;
      existing.totalAmount += r.total_amount;
      existing.ordersCount += 1;
    } else {
      map.set(key, {
        name: r.name.trim(),
        place: r.place.trim(),
        totalKg: r.total_kg,
        totalAmount: r.total_amount,
        ordersCount: 1,
      });
    }
  }

  return {
    totalKgDonated: Number(totalKgDonated.toFixed(2)),
    totalContributors: uniquePhones.size,
    leaderboard: Array.from(map.values()).sort(
      (a, b) => b.totalKg - a.totalKg || b.totalAmount - a.totalAmount
    ),
  };
}

export async function fetchCareOfSuggestionsList(): Promise<string[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const orders = readLocal<Order[]>(LS_KEYS.orders, DEMO_ORDERS);
    return getCareOfSuggestions(orders);
  }
  const set = new Set<string>();
  const pageSize = 1000;
  let from = 0;
  while (true) {
    const { data, error } = await supabase
      .from("orders")
      .select("care_of_name")
      .eq("is_care_of", true)
      .not("care_of_name", "is", null)
      .range(from, from + pageSize - 1);
    if (error || !data || data.length === 0) break;
    for (const r of data) {
      if (r.care_of_name && String(r.care_of_name).trim()) {
        set.add(String(r.care_of_name).trim());
      }
    }
    if (data.length < pageSize) break;
    from += pageSize;
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export async function fetchStockLogs(): Promise<StockLog[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return readLocal<StockLog[]>(LS_KEYS.stock, DEMO_STOCK_LOGS);
  }

  const allRows: Record<string, unknown>[] = [];
  const pageSize = 1000;
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("stock_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .range(from, from + pageSize - 1);

    if (error || !data || data.length === 0) break;
    allRows.push(...data);
    if (data.length < pageSize) break;
    from += pageSize;
  }

  return allRows.map((row) => ({
    ...(row as unknown as StockLog),
    change_kg: Number(row.change_kg),
  }));
}

export async function addStockLog(
  changeKg: number,
  type: StockLog["type"],
  note: string
): Promise<StockLog> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const logs = readLocal<StockLog[]>(LS_KEYS.stock, DEMO_STOCK_LOGS);
    const created: StockLog = {
      id: `stock-${Date.now()}`,
      change_kg: changeKg,
      type,
      note,
      created_at: new Date().toISOString(),
    };
    writeLocal(LS_KEYS.stock, [created, ...logs]);
    return created;
  }

  const { data, error } = await supabase
    .from("stock_logs")
    .insert({ change_kg: changeKg, type, note })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return { ...data, change_kg: Number(data.change_kg) };
}

export async function uploadMediaFile(
  file: File,
  folder: "screenshots" | "carousel"
): Promise<string> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    // Convert to data URL for demo mode
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  }

  const ext = file.name.split(".").pop() || "png";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("chayappodi-media")
    .upload(path, file, { upsert: false });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage
    .from("chayappodi-media")
    .getPublicUrl(path);
  return data.publicUrl;
}

export interface CreateOrderInput {
  order_code?: string;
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
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const orderCode = input.order_code || generateOrderCode();
  const supabase = getSupabaseClient();

  if (!supabase) {
    const orders = readLocal<Order[]>(LS_KEYS.orders, DEMO_ORDERS);
    const created: Order = {
      id: `ord-${Date.now()}`,
      order_code: orderCode,
      name: input.name.trim(),
      address: input.address.trim(),
      phone: input.phone.trim(),
      place: input.place.trim(),
      latitude: input.latitude,
      longitude: input.longitude,
      is_care_of: input.is_care_of,
      care_of_name: input.is_care_of ? input.care_of_name?.trim() || null : null,
      qty_1kg: input.qty_1kg,
      qty_half_kg: input.qty_half_kg,
      total_kg: input.total_kg,
      extra_donation: input.extra_donation ?? 0,
      total_amount: input.total_amount,
      utr_number: input.utr_number?.trim() || null,
      screenshot_url: input.screenshot_url,
      payment_status: "pending",
      order_status: "received",
      created_at: new Date().toISOString(),
    };
    writeLocal(LS_KEYS.orders, [created, ...orders]);
    if (input.total_kg > 0) {
      await addStockLog(
        -input.total_kg,
        "order_deduction",
        `Order ${orderCode} (${input.total_kg} kg)`
      );
    }
    return created;
  }

  const baseInsert = {
    order_code: orderCode,
    name: input.name.trim(),
    address: input.address.trim(),
    phone: input.phone.trim(),
    place: input.place.trim(),
    latitude: input.latitude,
    longitude: input.longitude,
    is_care_of: input.is_care_of,
    care_of_name: input.is_care_of ? input.care_of_name?.trim() || null : null,
    qty_1kg: input.qty_1kg,
    qty_half_kg: input.qty_half_kg,
    total_kg: input.total_kg,
    total_amount: input.total_amount,
    utr_number: input.utr_number?.trim() || null,
    screenshot_url: input.screenshot_url,
    payment_status: "pending",
    order_status: "received",
  };

  let { data, error } = await supabase
    .from("orders")
    .insert({ ...baseInsert, extra_donation: input.extra_donation ?? 0 })
    .select()
    .single();

  if (error && error.message.includes("extra_donation")) {
    const retry = await supabase
      .from("orders")
      .insert(baseInsert)
      .select()
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) throw new Error(error.message);

  // Deduct stock on order creation
  if (input.total_kg > 0) {
    await supabase.from("stock_logs").insert({
      change_kg: -input.total_kg,
      type: "order_deduction",
      note: `Order ${orderCode} (${input.total_kg} kg)`,
    });
  }

  return {
    ...data,
    qty_1kg: Number(data.qty_1kg),
    qty_half_kg: Number(data.qty_half_kg),
    total_kg: Number(data.total_kg),
    extra_donation: Number(data.extra_donation ?? 0),
    total_amount: Number(data.total_amount),
  };
}

export async function deleteOrder(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const orders = readLocal<Order[]>(LS_KEYS.orders, DEMO_ORDERS);
    writeLocal(
      LS_KEYS.orders,
      orders.filter((o) => o.id !== id)
    );
    return;
  }

  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function removeAllData(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    writeLocal(LS_KEYS.orders, []);
    writeLocal(LS_KEYS.stock, []);
    return;
  }

  const { error: ordersErr } = await supabase
    .from("orders")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (ordersErr) throw new Error(ordersErr.message);

  const { error: stockErr } = await supabase
    .from("stock_logs")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (stockErr) throw new Error(stockErr.message);
}

export async function updateOrderStatus(
  id: string,
  updates: { payment_status?: PaymentStatus; order_status?: OrderStatus }
): Promise<Order> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const orders = readLocal<Order[]>(LS_KEYS.orders, DEMO_ORDERS);
    const updatedList = orders.map((o) =>
      o.id === id ? { ...o, ...updates } : o
    );
    writeLocal(LS_KEYS.orders, updatedList);
    const found = updatedList.find((o) => o.id === id);
    if (!found) throw new Error("Order not found");
    return found;
  }

  const { data, error } = await supabase
    .from("orders")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return {
    ...data,
    qty_1kg: Number(data.qty_1kg),
    qty_half_kg: Number(data.qty_half_kg),
    total_kg: Number(data.total_kg),
    total_amount: Number(data.total_amount),
  };
}

export async function trackOrders(query: string): Promise<Order[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const digits = trimmed.replace(/\D/g, "");

  const supabase = getSupabaseClient();
  if (!supabase) {
    const orders = await fetchOrders();
    const normalized = trimmed.toLowerCase();
    return orders.filter(
      (o) =>
        o.order_code.toLowerCase() === normalized ||
        (digits.length >= 6 && o.phone.replace(/\D/g, "").includes(digits))
    );
  }

  const filters = [`order_code.ilike.${trimmed}`];
  if (digits.length >= 6) {
    filters.push(`phone.ilike.%${digits}%`);
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .or(filters.join(","))
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) return [];
  return data.map((row) => ({
    ...row,
    qty_1kg: Number(row.qty_1kg),
    qty_half_kg: Number(row.qty_half_kg),
    total_kg: Number(row.total_kg),
    total_amount: Number(row.total_amount),
  }));
}

export function computeImpactStats(
  orders: Order[],
  stockLogs: StockLog[]
): ImpactStats {
  const activeOrders = orders.filter((o) => o.payment_status !== "rejected");
  const totalKgDonated = activeOrders.reduce((sum, o) => sum + o.total_kg, 0);
  const uniqueContributors = new Set(
    activeOrders.map((o) => o.phone.replace(/\D/g, "") || o.name.toLowerCase())
  ).size;
  const totalCollectedAmount = activeOrders
    .filter((o) => o.payment_status === "verified")
    .reduce((sum, o) => sum + o.total_amount, 0);
  const pendingAmount = activeOrders
    .filter((o) => o.payment_status === "pending")
    .reduce((sum, o) => sum + o.total_amount, 0);
  const currentStockKg = Math.max(
    0,
    stockLogs.reduce((sum, l) => sum + l.change_kg, 0)
  );

  return {
    totalKgDonated: Number(totalKgDonated.toFixed(2)),
    totalContributors: uniqueContributors,
    currentStockKg: Number(currentStockKg.toFixed(2)),
    totalOrders: orders.length,
    totalCollectedAmount,
    pendingAmount,
  };
}

export function computeContributorLeaderboard(
  orders: Order[]
): ContributorRank[] {
  const map = new Map<string, ContributorRank>();
  for (const o of orders) {
    if (o.payment_status === "rejected") continue;
    const key = `${o.name.trim().toLowerCase()}__${o.phone.trim()}`;
    const existing = map.get(key);
    if (existing) {
      existing.totalKg += o.total_kg;
      existing.totalAmount += o.total_amount;
      existing.ordersCount += 1;
    } else {
      map.set(key, {
        name: o.name.trim(),
        place: o.place.trim(),
        totalKg: o.total_kg,
        totalAmount: o.total_amount,
        ordersCount: 1,
      });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => b.totalKg - a.totalKg || b.totalAmount - a.totalAmount
  );
}

export function computeCareOfLeaderboard(orders: Order[]): CareOfRank[] {
  const map = new Map<string, CareOfRank>();
  for (const o of orders) {
    if (!o.is_care_of || !o.care_of_name?.trim()) continue;
    if (o.payment_status === "rejected") continue;
    const display = o.care_of_name.trim();
    const key = display.toLowerCase();
    const existing = map.get(key);
    const verified = o.payment_status === "verified" ? o.total_amount : 0;
    const pending = o.payment_status === "pending" ? o.total_amount : 0;
    if (existing) {
      existing.ordersCount += 1;
      existing.totalKg += o.total_kg;
      existing.totalAmount += o.total_amount;
      existing.verifiedAmount += verified;
      existing.pendingAmount += pending;
    } else {
      map.set(key, {
        careOfName: display,
        ordersCount: 1,
        totalKg: o.total_kg,
        totalAmount: o.total_amount,
        verifiedAmount: verified,
        pendingAmount: pending,
      });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => b.totalKg - a.totalKg || b.totalAmount - a.totalAmount
  );
}

export function getCareOfSuggestions(orders: Order[]): string[] {
  const set = new Set<string>();
  for (const o of orders) {
    if (o.is_care_of && o.care_of_name?.trim()) {
      set.add(o.care_of_name.trim());
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}
