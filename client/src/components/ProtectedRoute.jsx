import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function ProtectedRoute({ currentUser, allowedRoles }) {
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <Navigate
        to={currentUser.role === "guru" ? "/" : "/dashboard"}
        replace
      />
    );
  }

  return <Outlet />;
}
