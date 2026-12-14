import { supabase, isSupabaseConfigured } from './supabase/client';
import {
  Expense,
  MoneyIn,
  FabricPurchase,
  ProductionLot,
  Sale,
  PartnerPayout,
  AuditLog,
  Partner,
  PartnerName,
} from './types';
import { canUserModifyEntry, getTodayDateString } from './constants';

const LOCAL_STORAGE_KEY = 'siv_lehri_store_v1';

interface AppDataStore {
  expenses: Expense[];
  moneyIn: MoneyIn[];
  fabrics: FabricPurchase[];
  productions: ProductionLot[];
  sales: Sale[];
  payouts: PartnerPayout[];
  auditLogs: AuditLog[];
}

// Initial realistic seed data for SIV LEHRI & CO so the user sees real numbers immediately
const INITIAL_STORE: AppDataStore = {
  expenses: [],
  moneyIn: [],
  fabrics: [],
  productions: [],
  sales: [],
  payouts: [],
  auditLogs: [],
};

// Safe access to LocalStorage with fallback
function getLocalStore(): AppDataStore {
  if (typeof window === 'undefined') return INITIAL_STORE;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_STORE));
      return INITIAL_STORE;
    }
    return JSON.parse(raw) as AppDataStore;
  } catch {
    return INITIAL_STORE;
  }
}

function saveLocalStore(store: AppDataStore) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store));
  } catch (e) {
    console.error('Error saving to localStorage', e);
  }
}

export const DataService = {
  // ----------------------------------------------------
  // GET ALL STORE DATA
  // ----------------------------------------------------
  async getAll(): Promise<AppDataStore> {
    if (isSupabaseConfigured && supabase) {
      try {
        const [
          { data: exp },
          { data: min },
          { data: fab },
          { data: prod },
          { data: sal },
          { data: pay },
          { data: log },
        ] = await Promise.all([
          supabase.from('expenses').select('*').order('date', { ascending: false }),
          supabase.from('money_in').select('*').order('date', { ascending: false }),
          supabase.from('fabric_purchases').select('*').order('date', { ascending: false }),
          supabase.from('production_lots').select('*').order('date', { ascending: false }),
          supabase.from('sales').select('*').order('date', { ascending: false }),
          supabase.from('partner_payouts').select('*').order('date', { ascending: false }),
          supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(100),
        ]);

        return {
          expenses: (exp as Expense[]) || [],
          moneyIn: (min as MoneyIn[]) || [],
          fabrics: (fab as FabricPurchase[]) || [],
          productions: (prod as ProductionLot[]) || [],
          sales: (sal as Sale[]) || [],
          payouts: (pay as PartnerPayout[]) || [],
          auditLogs: (log as AuditLog[]) || [],
        };
      } catch (err) {
        console.warn('Supabase fetch failed, falling back to local data', err);
      }
    }
    return getLocalStore();
  },

  // ----------------------------------------------------
  // AUDIT LOGGING HELPER
  // ----------------------------------------------------
  async logAudit(
    entity_type: AuditLog['entity_type'],
    entity_id: string,
    action: AuditLog['action'],
    changed_by: PartnerName,
    details: string,
    previous_data?: Record<string, unknown>,
    new_data?: Record<string, unknown>
  ) {
    const logItem: AuditLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      entity_type,
      entity_id,
      action,
      changed_by,
      details,
      previous_data,
      new_data,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('audit_logs').insert(logItem);
      } catch (e) {
        console.error('Failed to log audit to Supabase', e);
      }
    }

    const store = getLocalStore();
    store.auditLogs.unshift(logItem);
    if (store.auditLogs.length > 200) store.auditLogs.pop();
    saveLocalStore(store);
  },

  // ----------------------------------------------------
  // 1. EXPENSES
  // ----------------------------------------------------
  async addExpense(
    data: Omit<Expense, 'id' | 'created_at' | 'updated_at' | 'created_by'>,
    currentUser: Partner
  ): Promise<Expense> {
    const now = new Date().toISOString();
    const item: Expense = {
      ...data,
      id: 'exp-' + Date.now(),
      created_at: now,
      updated_at: now,
      created_by: currentUser.name,
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('expenses').insert(item);
      if (error) console.error('Supabase expense insert error', error);
    }

    const store = getLocalStore();
    store.expenses.unshift(item);
    saveLocalStore(store);

    await this.logAudit(
      'expense',
      item.id,
      'create',
      currentUser.name,
      `${currentUser.name} spent ₹${item.amount} on ${item.category} (${item.paid_from})`,
      undefined,
      item as unknown as Record<string, unknown>
    );

    return item;
  },

  async updateExpense(
    id: string,
    updates: Partial<Expense>,
    currentUser: Partner
  ): Promise<{ success: boolean; error?: string }> {
    const store = getLocalStore();
    const existingIndex = store.expenses.findIndex((e) => e.id === id);
    if (existingIndex === -1) return { success: false, error: 'Expense not found' };

    const oldExpense = store.expenses[existingIndex];
    const check = canUserModifyEntry(oldExpense.created_at, oldExpense.created_by, currentUser);
    if (!check.allowed) return { success: false, error: check.reason };

    const updated: Expense = {
      ...oldExpense,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('expenses').update(updated).eq('id', id);
    }

    store.expenses[existingIndex] = updated;
    saveLocalStore(store);

    await this.logAudit(
      'expense',
      id,
      'update',
      currentUser.name,
      `${currentUser.name} updated expense #${id.slice(-4)} (${oldExpense.amount} → ${updated.amount})`,
      oldExpense as unknown as Record<string, unknown>,
      updated as unknown as Record<string, unknown>
    );

    return { success: true };
  },

  async deleteExpense(id: string, currentUser: Partner): Promise<{ success: boolean; error?: string }> {
    const store = getLocalStore();
    const existing = store.expenses.find((e) => e.id === id);
    if (!existing) return { success: false, error: 'Expense not found' };

    const check = canUserModifyEntry(existing.created_at, existing.created_by, currentUser);
    if (!check.allowed) return { success: false, error: check.reason };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('expenses').delete().eq('id', id);
    }

    store.expenses = store.expenses.filter((e) => e.id !== id);
    saveLocalStore(store);

    await this.logAudit(
      'expense',
      id,
      'delete',
      currentUser.name,
      `${currentUser.name} deleted expense: ₹${existing.amount} for ${existing.category}`,
      existing as unknown as Record<string, unknown>
    );

    return { success: true };
  },

  // ----------------------------------------------------
  // 2. MONEY IN (CAPITAL & OTHER INCOME)
  // ----------------------------------------------------
  async addMoneyIn(
    data: Omit<MoneyIn, 'id' | 'created_at' | 'updated_at' | 'created_by'>,
    currentUser: Partner
  ): Promise<MoneyIn> {
    const now = new Date().toISOString();
    const item: MoneyIn = {
      ...data,
      id: 'min-' + Date.now(),
      created_at: now,
      updated_at: now,
      created_by: currentUser.name,
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('money_in').insert(item);
    }

    const store = getLocalStore();
    store.moneyIn.unshift(item);
    saveLocalStore(store);

    const desc = item.type === 'Partner Capital'
      ? `${item.partner || currentUser.name} put ₹${item.amount} Capital (${item.mode})`
      : `Received ₹${item.amount} other income (${item.note || 'No note'})`;

    await this.logAudit('money_in', item.id, 'create', currentUser.name, desc, undefined, item as unknown as Record<string, unknown>);
    return item;
  },

  async deleteMoneyIn(id: string, currentUser: Partner): Promise<{ success: boolean; error?: string }> {
    const store = getLocalStore();
    const existing = store.moneyIn.find((m) => m.id === id);
    if (!existing) return { success: false, error: 'Entry not found' };

    const check = canUserModifyEntry(existing.created_at, existing.created_by, currentUser);
    if (!check.allowed) return { success: false, error: check.reason };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('money_in').delete().eq('id', id);
    }

    store.moneyIn = store.moneyIn.filter((m) => m.id !== id);
    saveLocalStore(store);

    await this.logAudit(
      'money_in',
      id,
      'delete',
      currentUser.name,
      `${currentUser.name} deleted Money In entry: ₹${existing.amount}`,
      existing as unknown as Record<string, unknown>
    );

    return { success: true };
  },

  // ----------------------------------------------------
  // 3. FABRIC PURCHASES
  // ----------------------------------------------------
  async addFabric(
    data: Omit<FabricPurchase, 'id' | 'created_at' | 'updated_at' | 'created_by' | 'total_fabric_cost' | 'total_cost' | 'meters_used'>,
    currentUser: Partner
  ): Promise<FabricPurchase> {
    const now = new Date().toISOString();
    const total_fabric_cost = Number(data.meters) * Number(data.price_per_meter);
    const transport = Number(data.transport_cost) || 0;
    const total_cost = total_fabric_cost + transport;

    const item: FabricPurchase = {
      ...data,
      meters: Number(data.meters),
      price_per_meter: Number(data.price_per_meter),
      transport_cost: transport,
      total_fabric_cost,
      total_cost,
      meters_used: 0,
      id: 'fab-' + Date.now(),
      created_at: now,
      updated_at: now,
      created_by: currentUser.name,
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('fabric_purchases').insert(item);
    }

    const store = getLocalStore();
    store.fabrics.unshift(item);
    saveLocalStore(store);

    await this.logAudit(
      'fabric',
      item.id,
      'create',
      currentUser.name,
      `${currentUser.name} bought ${item.meters}m ${item.fabric_type} from ${item.supplier} for ₹${item.total_cost}`,
      undefined,
      item as unknown as Record<string, unknown>
    );

    return item;
  },

  async deleteFabric(id: string, currentUser: Partner): Promise<{ success: boolean; error?: string }> {
    const store = getLocalStore();
    const existing = store.fabrics.find((f) => f.id === id);
    if (!existing) return { success: false, error: 'Fabric entry not found' };

    const check = canUserModifyEntry(existing.created_at, existing.created_by, currentUser);
    if (!check.allowed) return { success: false, error: check.reason };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('fabric_purchases').delete().eq('id', id);
    }

    store.fabrics = store.fabrics.filter((f) => f.id !== id);
    saveLocalStore(store);

    await this.logAudit(
      'fabric',
      id,
      'delete',
      currentUser.name,
      `${currentUser.name} deleted fabric entry: ${existing.meters}m of ${existing.fabric_type}`,
      existing as unknown as Record<string, unknown>
    );

    return { success: true };
  },

  // ----------------------------------------------------
  // 4. PRODUCTION (LOTS)
  // ----------------------------------------------------
  async addProduction(
    data: {
      lot_number: string;
      date: string;
      fabric_id?: string;
      fabric_name: string;
      fabric_meters_used: number;
      printing_cost: number;
      stitching_cost: number;
      packaging_cost: number;
      pieces_made: number;
    },
    currentUser: Partner
  ): Promise<ProductionLot> {
    const now = new Date().toISOString();
    const store = getLocalStore();

    // Calculate fabric cost based on selected fabric or default
    let fabricUnitCost = 80;
    if (data.fabric_id) {
      const matchedFabric = store.fabrics.find((f) => f.id === data.fabric_id);
      if (matchedFabric) {
        fabricUnitCost = matchedFabric.price_per_meter;
        matchedFabric.meters_used = (matchedFabric.meters_used || 0) + Number(data.fabric_meters_used);
      }
    }

    const fabricUsedCost = Number(data.fabric_meters_used) * fabricUnitCost;
    const printing = Number(data.printing_cost) || 0;
    const stitching = Number(data.stitching_cost) || 0;
    const packaging = Number(data.packaging_cost) || 0;
    const piecesMade = Math.max(1, Number(data.pieces_made) || 1);

    const total_cost = fabricUsedCost + printing + stitching + packaging;
    const cost_per_piece = Math.round((total_cost / piecesMade) * 100) / 100;

    const item: ProductionLot = {
      ...data,
      id: 'prod-' + Date.now(),
      fabric_meters_used: Number(data.fabric_meters_used),
      printing_cost: printing,
      stitching_cost: stitching,
      packaging_cost: packaging,
      pieces_made: piecesMade,
      total_cost,
      cost_per_piece,
      pieces_sold: 0,
      created_at: now,
      updated_at: now,
      created_by: currentUser.name,
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('production_lots').insert(item);
      if (data.fabric_id) {
        const fab = store.fabrics.find((f) => f.id === data.fabric_id);
        if (fab) {
          await supabase
            .from('fabric_purchases')
            .update({ meters_used: fab.meters_used })
            .eq('id', data.fabric_id);
        }
      }
    }

    store.productions.unshift(item);
    saveLocalStore(store);

    await this.logAudit(
      'production',
      item.id,
      'create',
      currentUser.name,
      `${currentUser.name} produced ${item.pieces_made} pcs of ${item.lot_number} (Cost ₹${item.cost_per_piece}/pc)`,
      undefined,
      item as unknown as Record<string, unknown>
    );

    return item;
  },

  async deleteProduction(id: string, currentUser: Partner): Promise<{ success: boolean; error?: string }> {
    const store = getLocalStore();
    const existing = store.productions.find((p) => p.id === id);
    if (!existing) return { success: false, error: 'Production lot not found' };

    const check = canUserModifyEntry(existing.created_at, existing.created_by, currentUser);
    if (!check.allowed) return { success: false, error: check.reason };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('production_lots').delete().eq('id', id);
    }

    // Revert fabric meters used if fabric linked
    if (existing.fabric_id) {
      const fab = store.fabrics.find((f) => f.id === existing.fabric_id);
      if (fab) {
        fab.meters_used = Math.max(0, (fab.meters_used || 0) - existing.fabric_meters_used);
      }
    }

    store.productions = store.productions.filter((p) => p.id !== id);
    saveLocalStore(store);

    await this.logAudit(
      'production',
      id,
      'delete',
      currentUser.name,
      `${currentUser.name} deleted production lot: ${existing.lot_number}`,
      existing as unknown as Record<string, unknown>
    );

    return { success: true };
  },

  // ----------------------------------------------------
  // 5. SALES
  // ----------------------------------------------------
  async addSale(
    data: {
      date: string;
      lot_id: string;
      lot_name: string;
      pieces_sold: number;
      selling_price_per_piece: number;
      where_sold: string;
      note?: string;
    },
    currentUser: Partner
  ): Promise<Sale> {
    const now = new Date().toISOString();
    const store = getLocalStore();

    // Look up production lot cost
    let lotCostPerPiece = 0;
    const matchedLot = store.productions.find((p) => p.id === data.lot_id);
    if (matchedLot) {
      lotCostPerPiece = matchedLot.cost_per_piece || 0;
      matchedLot.pieces_sold = (matchedLot.pieces_sold || 0) + Number(data.pieces_sold);
    }

    const piecesSold = Number(data.pieces_sold);
    const sellingPrice = Number(data.selling_price_per_piece);
    const total_revenue = piecesSold * sellingPrice;
    const total_cost = piecesSold * lotCostPerPiece;
    const profit = total_revenue - total_cost;
    const margin_percent = total_revenue > 0 ? Math.round((profit / total_revenue) * 1000) / 10 : 0;

    const item: Sale = {
      ...data,
      id: 'sale-' + Date.now(),
      pieces_sold: piecesSold,
      selling_price_per_piece: sellingPrice,
      total_revenue,
      cost_per_piece: lotCostPerPiece,
      total_cost,
      profit,
      margin_percent,
      created_at: now,
      updated_at: now,
      created_by: currentUser.name,
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('sales').insert(item);
      if (data.lot_id && matchedLot) {
        await supabase
          .from('production_lots')
          .update({ pieces_sold: matchedLot.pieces_sold })
          .eq('id', data.lot_id);
      }
    }

    store.sales.unshift(item);
    saveLocalStore(store);

    await this.logAudit(
      'sale',
      item.id,
      'create',
      currentUser.name,
      `${currentUser.name} recorded sale: ${item.pieces_sold} pcs of ${item.lot_name} for ₹${item.total_revenue} (Profit ₹${item.profit})`,
      undefined,
      item as unknown as Record<string, unknown>
    );

    return item;
  },

  async deleteSale(id: string, currentUser: Partner): Promise<{ success: boolean; error?: string }> {
    const store = getLocalStore();
    const existing = store.sales.find((s) => s.id === id);
    if (!existing) return { success: false, error: 'Sale not found' };

    const check = canUserModifyEntry(existing.created_at, existing.created_by, currentUser);
    if (!check.allowed) return { success: false, error: check.reason };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('sales').delete().eq('id', id);
    }

    // Restore pieces in production lot
    if (existing.lot_id) {
      const lot = store.productions.find((p) => p.id === existing.lot_id);
      if (lot) {
        lot.pieces_sold = Math.max(0, (lot.pieces_sold || 0) - existing.pieces_sold);
      }
    }

    store.sales = store.sales.filter((s) => s.id !== id);
    saveLocalStore(store);

    await this.logAudit(
      'sale',
      id,
      'delete',
      currentUser.name,
      `${currentUser.name} deleted sale: ${existing.pieces_sold} pcs of ${existing.lot_name}`,
      existing as unknown as Record<string, unknown>
    );

    return { success: true };
  },

  // ----------------------------------------------------
  // 6. PARTNER PAYOUTS (Drawings / Reimbursements)
  // ----------------------------------------------------
  async addPartnerPayout(
    data: {
      date: string;
      partner: PartnerName;
      amount: number;
      mode: 'Cash' | 'Bank';
      note: string;
    },
    currentUser: Partner
  ): Promise<PartnerPayout> {
    const now = new Date().toISOString();
    const item: PartnerPayout = {
      ...data,
      id: 'pay-' + Date.now(),
      created_at: now,
      created_by: currentUser.name,
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('partner_payouts').insert(item);
    }

    const store = getLocalStore();
    store.payouts.unshift(item);
    saveLocalStore(store);

    await this.logAudit(
      'payout',
      item.id,
      'create',
      currentUser.name,
      `${item.partner} received payout/reimbursement of ₹${item.amount} (${item.mode})`,
      undefined,
      item as unknown as Record<string, unknown>
    );

    return item;
  },

  // ----------------------------------------------------
  // BILL PHOTO UPLOAD HELPER
  // ----------------------------------------------------
  async uploadBillPhoto(file: File): Promise<string> {
    if (isSupabaseConfigured && supabase) {
      try {
        const fileExt = file.name.split('.').pop() || 'jpg';
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
        const filePath = `bills/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('bills')
          .upload(filePath, file);

        if (uploadError) {
          console.warn('Supabase storage upload error:', uploadError);
        } else {
          const { data } = supabase.storage.from('bills').getPublicUrl(filePath);
          return data.publicUrl;
        }
      } catch (err) {
        console.error('Storage upload exception', err);
      }
    }

    // Local fallback: convert file to compressed base64 data URL
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  },
};
