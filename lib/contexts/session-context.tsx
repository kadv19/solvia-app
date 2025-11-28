"use client";

import React, { createContext, useContext } from "react";
import { useSession as useNextAuthSession, signOut } from "next-auth/react";

interface User {
  _id: string;
  name: string;
  email: string;
}

interface SessionContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status, update } = useNextAuthSession();

  const loading = status === "loading";
  const user = session?.user
    ? ({
      _id: session.user.id,
      name: session.user.name,
      email: session.user.email,
    } as User)
    : null;

  const logout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const checkSession = async () => {
    await update();
  };

  return (
    <SessionContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        logout,
        checkSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
}
