import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { MAX_CARS } from "../utils/limits";

const AuthContext = createContext();
const ADMIN_EMAILS = [
  "bizzinecarsmohammed@gmail.com",
  "oussamah2k@gmail.com",
].map((email) => String(email || "").trim().toLowerCase());

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isAdminEmail(email) {
  return ADMIN_EMAILS.includes(normalizeEmail(email));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userPlan, setUserPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          const currentEmail = normalizeEmail(currentUser.email);
          if (!isAdminEmail(currentEmail)) {
            await signOut(auth);
            setUser(null);
            setUserPlan(null);
            setError("This account is not authorized for admin access.");
            setLoading(false);
            return;
          }

          setUser(currentUser);
          
          // Fetch user plan info
          const userRef = doc(db, "users", currentUser.uid);
          const userSnap = await getDoc(userRef);
          
          if (userSnap.exists() && userSnap.data()?.plan) {
            setUserPlan(userSnap.data().plan);
          } else {
            // Default plan for new users
            setUserPlan({ type: "Free", productsLimit: MAX_CARS, createdAt: Date.now() });
          }
        } else {
          setUser(null);
          setUserPlan(null);
        }
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      setLoading(true);
      await signOut(auth);
      setUser(null);
      setUserPlan(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    userPlan,
    loading,
    error,
    logout,
    isAuthenticated: !!user,
    isAdmin: !!user && isAdminEmail(user.email),
    isAuthorizedAdmin: !!user && isAdminEmail(user.email),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
