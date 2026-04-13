import { useEffect, useState } from "react";
import { db } from "../firebase/config"; // Adjust the import based on your Firebase config file
import { ref, onValue } from "firebase/database";

const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setUser(user);
        setIsAuthenticated(true);
        // Check if the user is an admin
        const userRef = ref(db, `users/${user.uid}`);
        onValue(userRef, (snapshot) => {
          const userData = snapshot.val();
          if (userData && userData.role === "admin") {
            setIsAuthorizedAdmin(true);
          } else {
            setIsAuthorizedAdmin(false);
          }
          setLoading(false);
        });
      } else {
        setUser(null);
        setIsAuthenticated(false);
        setIsAuthorizedAdmin(false);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return { user, loading, isAuthenticated, isAuthorizedAdmin };
};

export default useAuth;