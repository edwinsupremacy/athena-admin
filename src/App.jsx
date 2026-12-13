import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AdminAuthProvider } from "./context/AdminAuthContext";
import RequireAdminAuth from "./routes/RequireAdminAuth";
import AdminLayout from "./layout/AdminLayout";
import AdminLogin from "./pages/Login/AdminLogin";
import AdminRegister from "./pages/Register/AdminRegister";
import AdminOverview from "./pages/Overview/AdminOverview";
import AdminAnalytics from "./pages/Analytics/AdminAnalytics";
import AdminProducts from "./pages/Products/AdminProducts";
import ProductForm from "./pages/Products/ProductForm";
import AdminOrders from "./pages/Orders/AdminOrders";
import OrderDetail from "./pages/Orders/OrderDetail";
import AdminAccount from "./pages/Account/AdminAccount";
import ConfirmEmail from "./pages/ConfirmEmail/ConfirmEmail";

const App = () => {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AdminLogin />} />
          <Route path="/register" element={<AdminRegister />} />
          <Route path="/confirm-email" element={<ConfirmEmail />} />

          <Route
            element={
              <RequireAdminAuth>
                <AdminLayout />
              </RequireAdminAuth>
            }
          >
            <Route path="/" element={<AdminOverview />} />
            <Route path="/analytics" element={<AdminAnalytics />} />
            <Route path="/products" element={<AdminProducts />} />
            <Route path="/products/new" element={<ProductForm />} />
            <Route path="/products/:id/edit" element={<ProductForm />} />
            <Route path="/orders" element={<AdminOrders />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
            <Route path="/account" element={<AdminAccount />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
  );
};

export default App;