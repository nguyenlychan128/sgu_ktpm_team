import { createContext, useState, useEffect, useContext } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(() => {
    const token = localStorage.getItem("customer_token");
    return token ? { token } : null;
  });
  const [admin, setAdmin] = useState(() => {
    const token = localStorage.getItem("admin_token");
    return token ? { token } : null;
  });

  useEffect(() => {
    const customerToken = localStorage.getItem("customer_token");
    const adminToken = localStorage.getItem("admin_token");

    if (customerToken) setCustomer({ token: customerToken });
    if (adminToken) setAdmin({ token: adminToken });
  }, []);

  // --- Customer login/logout ---
  const loginCustomer = (userData) => {
    localStorage.setItem("customer_token", userData.token);
    setCustomer(userData);
  };

  const logoutCustomer = () => {
    localStorage.removeItem("customer_token");
    setCustomer(null);
  };

  // --- Admin login/logout ---
  const loginAdmin = (adminData) => {
    localStorage.setItem("admin_token", adminData.token);
    setAdmin(adminData);
  };

  const logoutAdmin = () => {
    localStorage.removeItem("admin_token");
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ customer, admin, loginCustomer, logoutCustomer, loginAdmin, logoutAdmin, }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
