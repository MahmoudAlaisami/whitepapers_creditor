import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { getAccessToken, getStoredUser } from "@/utils/api";
import type { User } from "@/types";

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
};

const userFromStorage = getStoredUser();
const tokenPresent = Boolean(getAccessToken());

const initialState: AuthState = {
  user: tokenPresent ? userFromStorage : null,
  isAuthenticated: Boolean(tokenPresent && userFromStorage),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    reduxLogin(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    reduxSetUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    reduxLogout(state) {
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem("Cuser");
      localStorage.removeItem("access-token");
      localStorage.removeItem("client");
      localStorage.removeItem("uid");
      localStorage.removeItem("expiry");
      localStorage.removeItem("token");
      localStorage.removeItem("payment_method_id");
      localStorage.removeItem("selectedRoute");
      localStorage.removeItem("sidebarCollapsed");
      localStorage.removeItem("i18nextLng");
      localStorage.removeItem("branding");
    },
  },
});

export const { reduxLogin, reduxSetUser, reduxLogout } = authSlice.actions;
export default authSlice.reducer;
