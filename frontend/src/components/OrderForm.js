import React, { useState } from 'react';
import '../components/OrderForm.css';

function OrderForm({ onSubmit, onCancel, totalPrice }) {
  const [formData, setFormData] = useState({
    name: '',
    lastName: '',
    phone: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.lastName || !formData.phone) {
      alert('لطفا تمام فیلدها را پر کنید');
      return;
    }
    onSubmit(formData);
  };

  return (
    <div className="order-form-overlay">
      <div className="order-form-modal">
        <h2>تکمیل اطلاعات سفارش</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>نام</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="نام خود را وارد کنید"
              required
            />
          </div>
          <div className="form-group">
            <label>نام خانوادگی</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="نام خانوادگی خود را وارد کنید"
              required
            />
          </div>
          <div className="form-group">
            <label>شماره تماس</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="09123456789"
              required
            />
          </div>
          <div className="form-total">
            <span>مبلغ کل:</span>
            <span className="total-amount">{totalPrice.toLocaleString('fa-IR')} دلار</span>
          </div>
          <div className="form-actions">
            <button type="button" onClick={onCancel} className="cancel-btn">
              انصراف
            </button>
            <button type="submit" className="submit-btn">
              ثبت سفارش
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default OrderForm;

