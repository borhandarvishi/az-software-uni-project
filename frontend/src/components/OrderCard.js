import React from 'react';
import '../components/OrderCard.css';

function OrderCard({ order }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="order-card">
      <div className="order-header">
        <div className="order-info">
          <h3 className="order-name">
            {order.customer_name} {order.customer_last_name}
          </h3>
          <p className="order-date">{formatDate(order.created_at)}</p>
        </div>
        <div className="order-number">
          سفارش #{order.id}
        </div>
      </div>
      
      <div className="order-items">
        <h4>آیتم‌های سفارش:</h4>
        <ul>
          {order.items.map(item => (
            <li key={item.id} className="order-item">
              <span className="item-name">{item.menu_item.name_fa}</span>
              <span className="item-quantity">× {item.quantity}</span>
              <span className="item-price">
                {(item.price * item.quantity).toLocaleString('fa-IR')} دلار
              </span>
            </li>
          ))}
        </ul>
      </div>
      
      <div className="order-footer">
        <span className="order-total">
          مجموع: {order.total_price.toLocaleString('fa-IR')} دلار
        </span>
      </div>
    </div>
  );
}

export default OrderCard;

