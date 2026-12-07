import { Navigate, Outlet } from "react-router-dom";

import { useIsAuthenticated } from "../../hooks/useIsAuthenticated";

/** 로그인하지 않았거나 로그인이 만료되면 로그인 화면으로 보낸다. */
const ProtectedRoute = () => {
  const isLoggedIn = useIsAuthenticated();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
