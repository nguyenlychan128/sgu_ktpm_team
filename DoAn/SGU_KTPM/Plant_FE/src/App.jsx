import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import './App.css'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Order from "./pages/Order";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin/Admin"
import ProductAdmin from "./pages/Admin/ProductAdmin"
import EditProduct from "./pages/Admin/EditProduct";
import AddProduct from "./pages/Admin/AddProduct";
import UserAdmin from "./pages/Admin/UserAdmin";
import OrdersAdmin from "./pages/Admin/OrdersAdmin";
import InventoryAdmin from "./pages/Admin/InventoryAdmin";
import { ModalProvider } from "./contexts/ModalContext";
import './pages/Admin/admin.css';

function App() {
  return (
    <>
      <ModalProvider>
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail/>}/>
            <Route path="/cart" element={<Cart/>}/>
            <Route path="/checkout" element={<Checkout/>}/>
            <Route path="/order" element={<Order/>}/>
            <Route path="/login" element={<Login/>}/>
            <Route path="/register" element={<Register/>}/>
            <Route path="/admin" element={<Admin/>}/>
            <Route path="/productAdmin" element={<ProductAdmin/>}/>
            <Route path="/productAdmin/edit/:id" element={<EditProduct/>}/>
            <Route path="/productAdmin/addProduct" element={<AddProduct/>}/>
            <Route path="/userAdmin" element={<UserAdmin/>}/>
            <Route path="/ordersAdmin" element={<OrdersAdmin/>}/>
            <Route path="/inventoryAdmin" element={<InventoryAdmin/>}/>
        </Routes>
      </ModalProvider>
    </>
  ) 
}

export default App
