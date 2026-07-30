import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  console.log("ProtectedRoute user:", user);
  console.log("ProtectedRoute loading:", loading);
  console.log(
    "Stored token:",
    localStorage.getItem("token")
  );

  if (loading) {
    return (
      <div className="page-message">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;