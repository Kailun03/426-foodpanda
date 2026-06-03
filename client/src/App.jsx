import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import RestaurantPage from './pages/RestaurantPage';
import PublicGroupOrders from './pages/PublicGroupOrders';
import GroupOrderSession from './pages/GroupOrderSession';
import AccountPage from './pages/AccountPage';

export default function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/restaurant/:slug" element={<RestaurantPage />} />
        <Route path="/public-group-orders" element={<PublicGroupOrders />} />
        <Route path="/group-order/:orderId" element={<GroupOrderSession />} />
        <Route path="/account" element={<AccountPage />} />
      </Routes>
    </div>
  );
}
