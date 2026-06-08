/** Creditor profile (from login / profile API; token kept only in `access-token`). */
export interface User {
  _id?: string;
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  businessName?: string;
  address?: string;
  status?: string;
  salesman_id?: string;
  token?: string;
  loggedInAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type Debtor = {
  _id: string;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  birthDate?: string;
  gender?: string;
  address?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type TransactionRow = {
  _id?: string;
  local_id?: string;
  type?: string;
  value?: number;
  currency?: string;
  text?: string;
  description?: string;
  createdAt?: string;
};

export type PaperWithDebtor = {
  _id: string;
  debtor: Debtor;
  transactions: TransactionRow[];
};

export const TRANSACTION_CURRENCIES = ['$', 'dollar', 'LL', 'LBP'] as const;
export type TransactionCurrency = (typeof TRANSACTION_CURRENCIES)[number];
