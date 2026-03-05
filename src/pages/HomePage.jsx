import React, { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { productAPI } from "../services/api";
import heroImg from "../assets/images/img2.jpg";
import "./HomePage.css";

const HomePage = () => {
  const navigate = useNavigate();
  const { addToCart, setIsCartOpen } = useContext(CartContext);

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [visibleCounts, setVisibleCounts] = useState({
    all: 4,
    food: 4,
    new: 4,
    used: 4,
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      let fetched = [];
      try {
        const response = await productAPI.getAll();
        if (response?.products && response.products.length > 0) {
          fetched = response.products;
        } else if (Array.isArray(response)) {
          fetched = response;
        }
        localStorage.setItem("products", JSON.stringify(fetched));
      } catch (err) {
        const saved = localStorage.getItem("products");
        if (saved) fetched = JSON.parse(saved);
      }
      setAllProducts(fetched);
    } catch (e) {
      console.error("[HomePage] fetchProducts error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    const handleStorage = (e) => {
      if (e.key === "products") fetchProducts();
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const filteredLists = {
    all: allProducts,
    food: allProducts.filter((p) => p.isFood === true),
    new: allProducts.filter((p) => p.isNewArrival === true),
    used: allProducts.filter((p) => p.isUsed === true),
  };

  const currentList = filteredLists[activeTab] || [];
  const count = visibleCounts[activeTab] || 4;
  const displayed = currentList.slice(0, count);

  const handleViewMore = () => {
    setVisibleCounts((prev) => ({
      ...prev,
      [activeTab]: currentList.length,
    }));
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    setIsCartOpen(true);
    alert(`${product.name} added to cart`);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero" style={{ backgroundImage: `url(${heroImg})` }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>GN SONS</h1>
          <p className="hero-subtitle">Luxury E-Commerce Platform</p>
          <p className="hero-description">Discover premium products curated just for you</p>
          <button className="btn btn-primary" onClick={() => navigate('/products')}>
            Shop Now
          </button>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <h3 className="text-gold">500+</h3>
              <p>Premium Products</p>
            </div>
            <div className="stat-item">
              <h3 className="text-gold">10K+</h3>
              <p>Happy Customers</p>
            </div>
            <div className="stat-item">
              <h3 className="text-gold">24/7</h3>
              <p>Customer Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* Product Tabs */}
      <section className="all-products-section">
        <div className="container">
          <div className="product-tabs">
            <button
              className={activeTab === 'all' ? 'active' : ''}
              onClick={() => setActiveTab('all')}
            >
              All Products
            </button>
            <button
              className={activeTab === 'food' ? 'active' : ''}
              onClick={() => setActiveTab('food')}
            >
              Food Products
            </button>
            <button
              className={activeTab === 'new' ? 'active' : ''}
              onClick={() => setActiveTab('new')}
            >
              New Products
            </button>
            <button
              className={activeTab === 'used' ? 'active' : ''}
              onClick={() => setActiveTab('used')}
            >
              Used Products
            </button>
          </div>

          {loading ? (
            <div className="loading">
              <h3>Loading products...</h3>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {displayed.map((product, idx) => (
                  <div
                    key={product._id || product.id}
                    className={`product-card${idx >= 4 && count > 4 ? ' fade-in' : ''}`}
                  >
                    <div className="product-image-wrapper">
                      <img
                        src={product.images?.[0] || 'https://via.placeholder.com/250'}
                        alt={product.name}
                        className="product-image"
                      />
                      <div className="product-badges">
                        {product.isFeatured && (
                          <span className="badge featured">Featured</span>
                        )}
                        {product.isNewArrival && (
                          <span className="badge new">New</span>
                        )}
                        {product.isUsed && (
                          <span className="badge used">Used</span>
                        )}
                      </div>
                    </div>
                    <h4>{product.name}</h4>
                    <p className="text-light">
                      {product.category || 'General'}
                    </p>
                    {product.shortDescription && (
                      <p className="product-description">
                        {product.shortDescription}
                      </p>
                    )}
                    <span className="price text-gold">
                      Rs. {Number(product.price || 0).toFixed(2)}
                    </span>
                    <div className="product-actions">
                      <Link
                        to={`/product/${product._id || product.id}`}
                        className="btn btn-secondary btn-small"
                      >
                        View
                      </Link>
                      <button
                        className="btn btn-primary btn-small"
                        onClick={() => handleAddToCart(product)}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {currentList.length > count && (
                <button className="view-more-btn" onClick={handleViewMore}>
                  View More
                </button>
              )}
            </>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <div className="features-grid">
            <div className="feature-item">
              <h3>Free Shipping</h3>
              <p>Nationwide delivery on all orders</p>
            </div>
            <div className="feature-item">
              <h3>Authentic</h3>
              <p>100% genuine luxury products</p>
            </div>
            <div className="feature-item">
              <h3>Secure</h3>
              <p>Safe payments and data protection</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;