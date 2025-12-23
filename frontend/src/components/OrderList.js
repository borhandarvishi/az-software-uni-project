import React from 'react';
import OrderCard from './OrderCard';
import '../components/OrderList.css';

function OrderList({ orders }) {
  return (
    <div className="order-list">
      <h2 className="orders-title">سفارش‌های شما</h2>
      <div className="orders-grid">
        {orders.map(order => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
}

export default OrderList;

