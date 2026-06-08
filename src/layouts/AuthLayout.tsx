import { Outlet } from 'react-router-dom';
import ThemeToggle from '@/components/ThemeToggle';
import styles from '@/styles/layouts.authLayout.module.css';

export default function AuthLayout() {
  return (
    <div className={styles.shell}>
      <div className={styles.themeBar}>
        <ThemeToggle />
      </div>
      <div className={styles.card}>
        <div className={styles.cardInner}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
