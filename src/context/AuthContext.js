// src/context/AuthContext.js
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { me, getCoins, logout as apiLogout } from "../api";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [coins, setCoins] = useState(0);
  const [profileLoading, setProfileLoading] = useState(true);
  const [coinsLoading, setCoinsLoading] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setProfileLoading(true);
      const u = await me().catch(() => null);
      setUser(u);
      setCoinsLoading(true);
      const data = await getCoins().catch(() => ({ coins: 0 }));
      setCoins(data?.coins ?? 0);
    } finally {
      setCoinsLoading(false);
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  const refreshCoins = useCallback(async () => {
    try {
      setCoinsLoading(true);
      const data = await getCoins();
      setCoins(data?.coins ?? 0);
    } finally {
      setCoinsLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await apiLogout();
    setUser(null);
    setCoins(0);
  }, []);

  const value = { user, coins, profileLoading, coinsLoading, setUser, setCoins, loadProfile, refreshCoins, signOut };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  return useContext(AuthCtx);
}
