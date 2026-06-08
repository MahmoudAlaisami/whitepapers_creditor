export type NavIconId = 'dashboard' | 'debtors' | 'transactions' | 'profile';

export type NavItem = {
  to: string;
  label: string;
  icon: NavIconId;
};

export const mainNav: NavItem[] = [
  { to: '/home', label: 'Dashboard', icon: 'dashboard' },
  { to: '/debtors', label: 'Debtors', icon: 'debtors' },
  { to: '/transactions', label: 'Transactions', icon: 'transactions' },
  { to: '/profile', label: 'Profile', icon: 'profile' },
];
