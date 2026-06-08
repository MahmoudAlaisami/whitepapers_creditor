import { Outlet } from 'react-router-dom';
import AppSidebar from '@/components/AppSidebar';
import AppTopBar from '@/components/AppTopBar';
import styles from '@/styles/layouts.homeLayout.module.css';

export default function HomeLayout() {
  return (
    <div className={styles.shell}>
      <AppSidebar />
      <div className={styles.mainColumn}>
        <AppTopBar />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
