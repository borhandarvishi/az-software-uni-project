import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import OrderList from '../components/OrderList';
import '../pages/OrderTrackingPage.css';

const API_URL = 'http://localhost:8000';

function OrderTrackingPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!phoneNumber.trim()) {
      alert('لطفا شماره تماس را وارد کنید');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/orders/${phoneNumber}`);
      setOrders(response.data);
      setSearched(true);
    } catch (error) {
      console.error('خطا در دریافت سفارش‌ها:', error);
      alert('خطا در دریافت سفارش‌ها. لطفا دوباره تلاش کنید.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tracking-page">
      <div className="header">
        <div className="logo-container">
          <img src="/menu-picture/logo.jpeg" alt="لوگو" className="header-logo" />
        </div>
        <h1>رستوران دانشگاه شهرقدس</h1>
        <p>برای مشاهده سفارش‌های خود شماره تماس را وارد کنید</p>
      </div>

      <div className="tabs">
        <button 
          className="tab-button" 
          onClick={() => navigate('/')}
        >
          منو
        </button>
        <button className="tab-button active">پیگیری سفارش</button>
      </div>

      <div className="container">
        <div className="search-section">
          <div className="search-box">
            <input
              type="tel"
              placeholder="شماره تماس خود را وارد کنید"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="phone-input"
            />
            <button 
              onClick={handleSearch}
              className="search-button"
              disabled={loading}
            >
              {loading ? 'در حال جستجو...' : 'جستجو'}
            </button>
          </div>
        </div>

        {searched && (
          <div className="orders-section">
            {orders.length === 0 ? (
              <div className="no-orders">
                <p>هیچ سفارشی با این شماره تماس یافت نشد.</p>
              </div>
            ) : (
              <OrderList orders={orders} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderTrackingPage;

