import { createBrowserRouter, Navigate } from "react-router-dom";
import { Login } from "../pages/Login";
import { Layout } from "../layouts/Layout";
import { Dashboard } from "../pages/Dashboard";
import { ProductList } from '../pages/Products/ProductList';
import { ProductForm } from '../pages/Products/ProductForm';
import { useAuthStore } from "../store/auth";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      // 其他路由...
      {
        path: "products",
        element: <ProductList />,
      },
      {
        path: "products/new",
        element: <ProductForm />,
      },
      {
        path: "products/:id/edit",
        element: <ProductForm />,
      },
    ],
  },
]);
