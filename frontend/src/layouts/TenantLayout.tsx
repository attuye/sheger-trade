// frontend/src/layouts/TenantLayout.tsx
import { useParams } from "react-router-dom";
import { TenantProvider } from "@/context/TenantContext";

const TenantLayout = ({ children }: { children: React.ReactNode }) => {
  const { agentDomain } = useParams();

  return (
    <TenantProvider agentDomain={agentDomain!}>
      {children}
    </TenantProvider>
  );
};

export default TenantLayout;