import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether an admin session already exists.
  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch("/api/admin/session", {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        });

        const data = await response.json();

        if (active && response.ok && data.authenticated) {
          setUser(data.user || { username: "Admin" });
        }
      } catch {
        // Flask is not connected yet.
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  // Send login credentials to the future Flask backend.
  const login = useCallback(async (username, password) => {
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.authenticated) {
        return {
          success: false,
          message:
            data.message ||
            "Login service is not connected or the credentials are invalid.",
        };
      }

      setUser(data.user || { username });
      return { success: true };
    } catch {
      return {
        success: false,
        message:
          "Cannot reach the authentication server. Flask login will be connected in the backend step.",
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Clear the frontend state even if the server is unavailable.
    }

    setUser(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{ user, loading, login, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error(
      "useAdminAuth must be used inside AdminAuthProvider"
    );
  }

  return context;
}
