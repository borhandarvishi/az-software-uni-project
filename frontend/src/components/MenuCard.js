import React from 'react';
import '../components/MenuCard.css';

function MenuCard({ item, quantity, onQuantityChange }) {
  return (
    <div className={`menu-card ${quantity > 0 ? 'selected' : ''}`}>
      <div className="card-image">
        <img src={item.image_url || 'https://via.placeholder.com/300x200'} alt={item.name_fa} />
      </div>
      <div className="card-content">
        <h3 className="card-title">{item.name_fa}</h3>
        {item.description_fa && (
          <p className="card-description">{item.description_fa}</p>
        )}
        <div className="card-footer">
          <span className="card-price">{item.price.toLocaleString('fa-IR')} دلار</span>
          <div className="quantity-controls">
            <button
              className="quantity-btn"
              onClick={() => onQuantityChange(Math.max(0, quantity - 1))}
              disabled={quantity === 0}
            >
              −
            </button>
            <span className="quantity-value">{quantity}</span>
            <button
              className="quantity-btn"
              onClick={() => onQuantityChange(quantity + 1)}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MenuCard;

