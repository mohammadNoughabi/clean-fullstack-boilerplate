export interface NavItem {
  readonly label: string;
  readonly href: string;
  /** When true, the item is shown only to authenticated users. */
  readonly requiresAuth?: boolean;
}

export const PRIMARY_NAV: readonly NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Users', href: '/users' },
  { label: 'Profile', href: '/profile', requiresAuth: true },
];
