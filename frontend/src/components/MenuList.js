import React from 'react';
import MenuCard from './MenuCard';
import '../components/MenuList.css';

function MenuList({ items, selectedItems, onQuantityChange }) {
  const categories = ['main', 'side', 'drink'];
  const categoryNames = {
    main: 'غذای اصلی',
    side: 'پیش‌غذا و سالاد',
    drink: 'نوشیدنی'
  };

  return (
    <div className="menu-list">
      {categories.map(category => {
        const categoryItems = items.filter(item => item.category === category);
        if (categoryItems.length === 0) return null;

        return (
          <div key={category} className="menu-category">
            <h2 className="category-title">{categoryNames[category]}</h2>
            <div className="menu-grid">
              {categoryItems.map(item => (
                <MenuCard
                  key={item.id}
                  item={item}
                  quantity={selectedItems[item.id] || 0}
                  onQuantityChange={(qty) => onQuantityChange(item.id, qty)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default MenuList;

