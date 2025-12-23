from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class MenuItemResponse(BaseModel):
    id: int
    name: str
    name_fa: str
    description: Optional[str]
    description_fa: Optional[str]
    price: float
    image_url: Optional[str]
    category: Optional[str]
    
    class Config:
        from_attributes = True


class OrderItemCreate(BaseModel):
    menu_item_id: int
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    customer_last_name: str
    phone_number: str
    items: List[OrderItemCreate]


class OrderItemResponse(BaseModel):
    id: int
    menu_item_id: int
    quantity: int
    price: float
    menu_item: MenuItemResponse
    
    class Config:
        from_attributes = True


class OrderResponse(BaseModel):
    id: int
    customer_name: str
    customer_last_name: str
    phone_number: str
    total_price: float
    created_at: datetime
    items: List[OrderItemResponse]
    
    class Config:
        from_attributes = True

