import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import MenuList from '../components/MenuList';
import OrderForm from '../components/OrderForm';
import '../pages/MenuPage.css';

const API_URL = 'http://localhost:8000';

function MenuPage() {
  const [menuItems, setMenuItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/menu`);
      setMenuItems(response.data);
      setLoading(false);
    } catch (error) {
      console.error('خطا در دریافت منو:', error);
      setLoading(false);
    }
  };

  const handleQuantityChange = (itemId, quantity) => {
    if (quantity === 0) {
      const newSelected = { ...selectedItems };
      delete newSelected[itemId];
      setSelectedItems(newSelected);
    } else {
      setSelectedItems({
        ...selectedItems,
        [itemId]: quantity
      });
    }
  };

  const getTotalPrice = () => {
    return Object.keys(selectedItems).reduce((total, itemId) => {
      const item = menuItems.find(m => m.id === parseInt(itemId));
      return total + (item ? item.price * selectedItems[itemId] : 0);
    }, 0);
  };

  const handleOrderSubmit = async (customerData) => {
    try {
      const orderData = {
        customer_name: customerData.name,
        customer_last_name: customerData.lastName,
        phone_number: customerData.phone,
        items: Object.keys(selectedItems).map(itemId => ({
          menu_item_id: parseInt(itemId),
          quantity: selectedItems[itemId]
        }))
      };

      await axios.post(`${API_URL}/api/orders`, orderData);
      alert('سفارش شما با موفقیت ثبت شد!');
      setSelectedItems({});
      setShowForm(false);
    } catch (error) {
      console.error('خطا در ثبت سفارش:', error);
      alert('خطا در ثبت سفارش. لطفا دوباره تلاش کنید.');
    }
  };

  const selectedCount = Object.keys(selectedItems).length;

  if (loading) {
    return (
      <div className="menu-page">
        <div className="header">
          <div className="logo-container">
            <img src="/menu-picture/logo.jpeg" alt="لوگو" className="header-logo" />
          </div>
          <h1>رستوران دانشگاه شهرقدس</h1>
          <p>در حال بارگذاری منو...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="menu-page">
      <div className="header">
        <div className="logo-container">
          <img src="/menu-picture/logo.jpeg" alt="لوگو" className="header-logo" />
        </div>
        <h1>رستوران دانشگاه شهرقدس</h1>
        <p>لطفا غذای مورد نظر خود را انتخاب کنید</p>
      </div>

      <div className="tabs">
        <button className="tab-button active">منو</button>
        <button 
          className="tab-button" 
          onClick={() => navigate('/tracking')}
        >
          پیگیری سفارش
        </button>
      </div>

      <div className="container">
        <MenuList 
          items={menuItems} 
          selectedItems={selectedItems}
          onQuantityChange={handleQuantityChange}
        />

        {selectedCount > 0 && (
          <div className="order-summary">
            <div className="summary-content">
              <div className="summary-info">
                <h3>خلاصه سفارش</h3>
                <p>{selectedCount} آیتم انتخاب شده</p>
                <p className="total-price">
                  مجموع: {getTotalPrice().toLocaleString('fa-IR')} دلار
                </p>
              </div>
              <button 
                className="order-button"
                onClick={() => setShowForm(true)}
              >
                ادامه سفارش
              </button>
            </div>
          </div>
        )}

        {showForm && (
          <OrderForm
            onSubmit={handleOrderSubmit}
            onCancel={() => setShowForm(false)}
            totalPrice={getTotalPrice()}
          />
        )}
      </div>
    </div>
  );
}

export default MenuPage;

