import React from "react";
import { fetchAdminMe } from "../../lib/api";
import { AdminUser } from "../../types";
import { AdminAuthSkeleton } from "../Skeletons";
import AdminDashboard from "./AdminDashboard";
import AdminLogin from "./AdminLogin";

interface AdminRouteProps {
  onBackToStore: () => void;
}

export default function AdminRoute({ onBackToStore }: AdminRouteProps) {
  const [admin, setAdmin] = React.useState<AdminUser | null>(null);
  const [checking, setChecking] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    fetchAdminMe().then((me) => {
      if (active) {
        setAdmin(me);
        setChecking(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (checking) {
    return <AdminAuthSkeleton />;
  }

  if (!admin) {
    return (
      <AdminLogin
        onSuccess={(loggedInAdmin) => setAdmin(loggedInAdmin)}
        onBackToStore={onBackToStore}
      />
    );
  }

  return (
    <AdminDashboard
      admin={admin}
      onLogout={() => setAdmin(null)}
      onBackToStore={onBackToStore}
    />
  );
}
