// frontend/src/context/TenantContext.tsx
import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const TenantContext = createContext(null);

export const useTenant = () => useContext(TenantContext);

export const TenantProvider = ({ children }: { children: React.ReactNode }) => {
  // Hardcoded domain value here 👇
  const agentDomain = "nebil-trading.com"; // or "demo-agent", etc.

  const [tenant, setTenant] = useState(null);

  useEffect(() => {
    const fetchTenant = async () => {
      try {
        const cached = localStorage.getItem("tenant");
        if (cached && JSON.parse(cached)?.domain === agentDomain) {
          setTenant(JSON.parse(cached));
        } else {
          const res = await axios.get(`${import.meta.env.VITE_PUBLIC_API_URL}/tenant/by-domain/${agentDomain}`);
          localStorage.setItem("tenant", JSON.stringify(res.data));
          setTenant(res.data);
        }
      } catch (err) {
        console.error("Tenant fetch failed:", err);
      }
    };

    fetchTenant();
  }, [agentDomain]);

  return <TenantContext.Provider value={tenant}>{children}</TenantContext.Provider>;
};