import { Navigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

export default function ProtectedRoute({
  children,
}: {
  children: ReactNode;
}) {

  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);


  useEffect(() => {
    const token = localStorage.getItem("token");

    setAuthenticated(!!token);
    setChecked(true);

  }, []);


  if (!checked) {
    return null;
  }


  if (!authenticated) {
    return <Navigate to="/login" />;
  }


  return children;
}