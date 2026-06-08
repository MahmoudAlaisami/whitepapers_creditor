import { NavLink } from 'react-router-dom';
import { mainNav, type NavIconId } from '@/config/nav';
import styles from '@/styles/components.appSidebar.module.css';

function NavIcon({ id }: { id: NavIconId }) {
  const common = { className: styles.svg, viewBox: '0 0 24 24', fill: 'none' as const, 'aria-hidden': true };
  switch (id) {
    case 'dashboard':
      return (
        <svg {...common}>
          <path
            d="M4 5a1 1 0 011-1h5a1 1 0 011v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM13 5a1 1 0 011-1h5a1 1 0 011v5a1 1 0 01-1 1h-5a1 1 0 01-1-1V5zM4 14a1 1 0 011-1h5a1 1 0 011v5a1 1 0 01-1 1H5a1 1 0 01-1-1v-5zM13 14a1 1 0 011-1h5a1 1 0 011v5a1 1 0 01-1 1h-5a1 1 0 01-1-1v-5z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'debtors':
      return (
        <svg {...common}>
          <path
            d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'transactions':
      return (
        <svg {...common}>
          <path
            d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'profile':
      return (
        <svg {...common}>
          <path
            d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

export default function AppSidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <div className={styles.brandMark} aria-hidden>
          <span className={styles.brandMarkInner}>WP</span>
        </div>
        <div className={styles.brandText}>
          <span className={styles.brandTitle}>Creditor</span>
          <span className={styles.brandTagline}>White Papers</span>
        </div>
      </div>

      <div className={styles.navBlock}>
        <p className={styles.navHeading}>Navigation</p>
        <nav className={styles.nav} aria-label="Main navigation">
          {mainNav.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `${styles.link} ${isActive ? styles.linkActive : ''}`
              }
              end={to === '/home'}
            >
              <span className={styles.linkAccent} aria-hidden />
              <span className={styles.linkInner}>
                <span className={styles.linkIcon}>
                  <NavIcon id={icon} />
                </span>
                <span className={styles.linkLabel}>{label}</span>
              </span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className={styles.footer}>
        <span className={styles.footerBadge}>v0.1</span>
        <span className={styles.footerText}>Creditor portal</span>
      </div>
    </aside>
  );
}
