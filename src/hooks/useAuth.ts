import { useSelector } from 'react-redux';
import type { RootState } from '@/store';

export const useAuth = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  return { user, isAuthenticated };
};
