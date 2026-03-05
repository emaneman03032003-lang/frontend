import React, { useState } from 'react';
import { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import './Header.css';

const Header = ({ isAdmin = false }) => {
  const { cart, isCartOpen, setIsCartOpen } = useContext(CartContext);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="header">
      <div className="container header-container">
        {/* Logo */}
        <div className="logo">
          <a href={isAdmin ? '/admin' : '/'}>
            <span className="logo-text"> GN SONS </span>
          </a>
        </div>

        {/* Desktop Navigation */}
        <nav className="nav desktop-nav">
          {!isAdmin ? (
            <>
              <a href="/">Home</a>
              <a href="/products">Products</a>
              <a href="/contact">Contact</a>
              <a href="/about">About</a>
            </>
          ) : (
            <>
              <a href="/admin">Dashboard</a>
              <a href="/admin/products">Products</a>
              <a href="/admin/orders">Orders</a>
              <a href="/admin/chats">Messages</a>
            </>
          )}
        </nav>

        {/* Right Side */}
        <div className="header-right">
          {!isAdmin && (
            <button 
              className="cart-btn"
              onClick={() => setIsCartOpen(!isCartOpen)}
            >
              🛒 Cart
              {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </button>
          )}
          
          <button 
            className="hamburger"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <nav className="mobile-nav">
          {!isAdmin ? (
            <>
              <a href="/">Home</a>
              <a href="/products">Products</a>
              <a href="/contact">Contact</a>
              <a href="/about">About</a>
              <a href="/cart" className="mobile-cart">🛒 Cart ({cartCount})</a>
            </>
          ) : (
            <>
              <a href="/admin">Dashboard</a>
              <a href="/admin/products">Products</a>
              <a href="/admin/orders">Orders</a>
              <a href="/admin/chats">Messages</a>
            </>
          )}
        </nav>
      )}
    </header>
  );
};

export default Header;
