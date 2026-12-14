import { Partner, PartnerName, ExpenseCategory, ExpensePaidFrom, MoneyInType, MoneyInMode } from './types';

export const PARTNERS: Partner[] = [
  {
    id: 'partner-maulik',
    name: 'Maulik Gajera',
    email: 'maulik@sivlehri.com',
    role: 'admin',
    phone: '+91 98765 43210',
  },
  {
    id: 'partner-hetvi',
    name: 'Hetvi',
    email: 'hetvi@sivlehri.com',
    role: 'partner',
    phone: '+91 98765 43211',
  },
  {
    id: 'partner-deepak',
    name: 'Deepak',
    email: 'deepak@sivlehri.com',
    role: 'partner',
    phone: '+91 98765 43212',
  },
  {
    id: 'partner-naina',
    name: 'Naina',
    email: 'naina@sivlehri.com',
    role: 'partner',
    phone: '+91 98765 43213',
  },
];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Tea & Food',
  'Fabric',
  'Printing',
  'Transport',
  'Stitching',
  'Packaging',
  'Salary',
  'Rent',
  'Travel',
  'Other',
];

export const EXPENSE_PAID_FROM: ExpensePaidFrom[] = [
  'Own Pocket',
  'Company Cash',
  'Company Bank',
];

export const MONEY_IN_TYPES: MoneyInType[] = [
  'Partner Capital',
  'Other Income',
];

export const MONEY_IN_MODES: MoneyInMode[] = ['Cash', 'Bank'];

export const SALE_CHANNELS = [
  'Shop (Retail)',
  'Wholesale',
  'Online Store',
  'Exhibition',
  'WhatsApp / Direct',
  'Other',
];

export const FABRIC_TYPES = [
  'Cotton',
  'Rayon',
  'Georgette',
  'Chiffon',
  'Silk / Chanderi',
  'Linen',
  'Muslin',
  'Crepe',
  'Other Fabric',
];

// Currency formatter for Indian Rupee
export function formatRupee(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format short date (e.g. "14 Oct 2026")
export function formatDate(dateString: string): string {
  if (!dateString) return '';
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

// Today as YYYY-MM-DD
export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Check if the current user can edit or delete this entry:
 * - Maulik Gajera (admin) can edit/delete anything at any time.
 * - Other partners can edit only their OWN entries within 24 hours of creation.
 */
export function canUserModifyEntry(
  entryCreatedAt: string,
  entryCreatedBy: PartnerName,
  currentUser: Partner | null
): { allowed: boolean; reason?: string } {
  if (!currentUser) return { allowed: false, reason: 'You must be logged in.' };

  // Maulik can edit or delete anything at any time
  if (currentUser.name === 'Maulik Gajera' || currentUser.role === 'admin') {
    return { allowed: true };
  }

  // Not their entry
  if (entryCreatedBy !== currentUser.name) {
    return {
      allowed: false,
      reason: `Only ${entryCreatedBy} or Maulik Gajera can edit this entry.`,
    };
  }

  // Check 24-hour limit
  const createdTime = new Date(entryCreatedAt).getTime();
  const now = Date.now();
  const diffHours = (now - createdTime) / (1000 * 60 * 60);

  if (diffHours > 24) {
    return {
      allowed: false,
      reason: '24 hours have passed. Only Maulik Gajera can edit or delete this now.',
    };
  }

  return { allowed: true };
}
