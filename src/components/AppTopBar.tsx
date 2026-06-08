import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useAuth } from '@/hooks/useAuth';
import { reduxLogout } from '@/store/authSlice';
import type { AppDispatch } from '@/store';
import { logoutCreditor } from '@/api/creditorClient';
import ThemeToggle from '@/components/ThemeToggle';
import styles from '@/styles/components.appTopBar.module.css';

function displayName(user: ReturnType<typeof useAuth>['user']) {
  if (!user) return 'Guest';
  if (user.businessName) return user.businessName;
  const parts = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  if (parts) return parts;
  if (user.email) return user.email;
  return 'Creditor';
}

function userMeta(user: ReturnType<typeof useAuth>['user']) {
  if (!user) return 'Not signed in';
  if (user.email) return user.email;
  if (user.phone) return user.phone;
  return user._id ? `ID · ${user._id}` : 'Account';
}

function initials(user: ReturnType<typeof useAuth>['user']) {
  const name = displayName(user);
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase().slice(0, 2);
  return name.slice(0, 2).toUpperCase() || '?';
}

export default function AppTopBar() {
  const { user } = useAuth();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const id = user?._id;
    try {
      if (id) await logoutCreditor(id);
    } catch {
      /* still clear local session */
    }
    dispatch(reduxLogout());
    navigate('/login', { replace: true });
  };

  return (
    <header className={styles.topbar}>
      <div className={styles.user}>
        <div className={styles.avatar} aria-hidden>
          {initials(user)}
        </div>
        <div className={styles.userText}>
          <span className={styles.userName}>{displayName(user)}</span>
          <span className={styles.userMeta}>{userMeta(user)}</span>
        </div>
      </div>

      <div className={styles.actions}>
        <ThemeToggle />
        <button type="button" className={styles.logout} onClick={handleLogout}>
          Log out
        </button>
      </div>
    </header>
  );
}
