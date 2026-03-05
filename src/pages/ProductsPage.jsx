import React, { useState, useEffect, useContext } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { productAPI } from '../services/api';
import { CartContext } from '../context/CartContext';
import { CategoryContext } from '../context/CategoryContext';
import './ProductsPage.css';

// CATEGORY_OPTIONS is kept as a fallback for older deployments
const CATEGORY_OPTIONS = [
  'Male Fashion',
  'Female Fashion',
  'Electronics',
  'Home Appliances'
];

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  // categories are managed globally via context to allow persistence and polling
  const { categories: ctxCategories, loading: categoriesLoading } = useContext(CategoryContext);
  // effective list used in the dropdown (use static options if backend returns nothing)
  const effectiveCategories = ctxCategories.length ? ctxCategories : CATEGORY_OPTIONS.map(name => ({ name, subcategories: [] }));
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [subcategoryDropdownOpen, setSubcategoryDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allProducts, setAllProducts] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart, setIsCartOpen } = useContext(CartContext);

  // Local state for price inputs to prevent constant refetching
  const [localMinPrice, setLocalMinPrice] = useState('');
  const [localMaxPrice, setLocalMaxPrice] = useState('');

  const category = searchParams.get('category');
  const subcategory = searchParams.get('subcategory');
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  const search = searchParams.get('search');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        let allProducts = [];
        
        // Try backend first to get latest products
        try {
          console.log('\ud83d\udd35 [ProductsPage] Fetching products from backend...');
          const productsData = await productAPI.getAll();
          console.log('\ud83d\udfe2 [ProductsPage] Backend response:', productsData);
          
          if (productsData.products && productsData.products.length > 0) {
            allProducts = productsData.products;
            console.log('\u2705 [ProductsPage] Got', allProducts.length, 'products from backend');
            // Update localStorage with latest products
            localStorage.setItem('products', JSON.stringify(allProducts));
          } else if (Array.isArray(productsData)) {
            allProducts = productsData;
            console.log('\u2705 [ProductsPage] Got', allProducts.length, 'products (array response)');
            localStorage.setItem('products', JSON.stringify(allProducts));
          } else {
            console.warn('\ud83d\udfe1 [ProductsPage] Unexpected response format:', productsData);
          }
        } catch (error) {
          console.error('\ud83d\udd34 [ProductsPage] Backend fetch error:', error.message);
          // Fallback to localStorage if backend is down
          const savedProducts = localStorage.getItem('products');
          if (savedProducts) {
            try {
              allProducts = JSON.parse(savedProducts);
              console.log('\u2705 [ProductsPage] Using cached products:', allProducts.length);
            } catch (e) {
              console.error('\ud83d\udd34 [ProductsPage] Error parsing cached products:', e);
              allProducts = [];
            }
          } else {
            console.warn('\ud83d\udfe1 [ProductsPage] No cached products available');
          }
        }

        // Apply filters
        let filteredProducts = [...allProducts];
        console.log('\ud83d\udfe2 [ProductsPage] Starting with', filteredProducts.length, 'products');
        
        if (category && category !== 'all') {
          console.log('\ud83d\udfe2 [ProductsPage] Filtering by category:', category);
          filteredProducts = filteredProducts.filter(p => p.category === category);
          console.log('\ud83d\udfe2 [ProductsPage] After category filter:', filteredProducts.length, 'products');
        }
        if (subcategory && subcategory !== 'all') {
          console.log('\ud83d\udfe2 [ProductsPage] Filtering by subcategory:', subcategory);
          filteredProducts = filteredProducts.filter(p => p.subcategory === subcategory);
          console.log('\ud83d\udfe2 [ProductsPage] After subcategory filter:', filteredProducts.length, 'products');
        }
        if (search) {
          const searchLower = search.toLowerCase();
          filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(searchLower) || 
            p.category.toLowerCase().includes(searchLower) ||
            (p.description && p.description.toLowerCase().includes(searchLower))
          );
          console.log('\ud83d\udfe2 [ProductsPage] After search filter:', filteredProducts.length, 'products');
        }
        if (minPrice) {
          filteredProducts = filteredProducts.filter(p => parseFloat(p.price) >= parseFloat(minPrice));
          console.log('\ud83d\udfe2 [ProductsPage] After minPrice filter:', filteredProducts.length, 'products');
        }
        if (maxPrice) {
          filteredProducts = filteredProducts.filter(p => parseFloat(p.price) <= parseFloat(maxPrice));
          console.log('\ud83d\udfe2 [ProductsPage] After maxPrice filter:', filteredProducts.length, 'products');
        }
        
        // Sort by price if price filter is applied
        if (minPrice || maxPrice) {
          filteredProducts = filteredProducts.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
          console.log('\ud83d\udfe2 [ProductsPage] After price sort:', filteredProducts.length, 'products');
        }
        
        console.log('\u2705 [ProductsPage] Final filtered products:', filteredProducts);
        setAllProducts([...allProducts]); // Store all products
        setProducts(filteredProducts);

        // no-op; context handles categories automatically
        
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // Listen for localStorage changes from other tabs
    const handleStorageChange = (e) => {
      if (e.key === 'products') {
        console.log('🔄 localStorage changed from another tab, reloading...');
        fetchData();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    // close dropdown if user clicks outside
    const handleClickOutside = (e) => {
      const categoryDropdown = document.querySelector('.category-dropdown');
      const subcategoryDropdown = document.querySelectorAll('.category-dropdown')[1]; // second one
      if ((categoryDropdown && !categoryDropdown.contains(e.target)) &&
          (!subcategoryDropdown || !subcategoryDropdown.contains(e.target))) {
        setDropdownOpen(false);
        setSubcategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [category, subcategory, minPrice, maxPrice, search]);

  // Sync local price state with URL params
  useEffect(() => {
    setLocalMinPrice(minPrice || '');
    setLocalMaxPrice(maxPrice || '');
  }, [minPrice, maxPrice]);

  // Real-time price filtering
  const handlePriceChange = (minVal, maxVal) => {
    if (allProducts.length === 0) return;

    let filtered = [...allProducts];

    // Apply all existing filters
    if (category && category !== 'all') {
      filtered = filtered.filter(p => p.category === category);
    }
    if (subcategory && subcategory !== 'all') {
      filtered = filtered.filter(p => p.subcategory === subcategory);
    }
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchLower) ||
        p.category.toLowerCase().includes(searchLower) ||
        (p.description && p.description.toLowerCase().includes(searchLower))
      );
    }

    // Apply real-time price filters
    if (minVal) {
      filtered = filtered.filter(p => parseFloat(p.price) >= parseFloat(minVal));
    }
    if (maxVal) {
      filtered = filtered.filter(p => parseFloat(p.price) <= parseFloat(maxVal));
    }

    // Sort by price
    if (minVal || maxVal) {
      filtered = filtered.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
    }

    setProducts(filtered);
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    setIsCartOpen(true);
    // Show brief notification
    const notification = document.createElement('div');
    notification.textContent = `✅ ${product.name} added to cart!`;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #d4af37;
      color: #1a1a1a;
      padding: 15px 20px;
      border-radius: 6px;
      font-weight: 500;
      z-index: 999;
      animation: slideInRight 0.3s ease-out;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 2000);
  };

  if (loading) {
    return <div className="container mt-4 text-center"><p>Loading products...</p></div>;
  }

  return (
    <div className="products-page">
      <div className="container">
        <div className="products-header">
          <h1>Our Products</h1>
          <p className="text-light">Explore our luxury collection</p>
        </div>

        <div className="products-layout">
          {/* Sidebar Filters */}
          <aside className="sidebar">
            <h3 className="sidebar-title">Filters</h3>

            {/* Categories with premium dropdown */}
            <div className="filter-group">
              <h4>Category</h4>
              <div className="category-dropdown">
                <button
                  className="dropdown-btn"
                  onClick={() => setDropdownOpen(o => !o)}
                >
                  {category && category !== 'all' ? category : 'All Category'}
                  <span className="arrow" style={{transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0)'}}>
                    ▾
                  </span>
                </button>
                {dropdownOpen && (
                  <ul className="dropdown-menu">
                    <li
                      className={!category || category === 'all' ? 'active' : ''}
                      onClick={() => {
                        setSearchParams(prev => {
                          const params = new URLSearchParams(prev);
                          params.delete('category');
                          return params;
                        });
                        setDropdownOpen(false);
                      }}
                    >
                      All Category
                    </li>
                    {categoriesLoading ? (
                      <li className="loading">Loading categories...</li>
                    ) : (
                      effectiveCategories.map(cat => (
                        <li
                          key={cat.name}
                          className={category === cat.name ? 'active' : ''}
                          onClick={() => {
                            setSearchParams(prev => {
                              const params = new URLSearchParams(prev);
                              params.set('category', cat.name);
                              params.delete('subcategory'); // reset subcategory when category changes
                              return params;
                            });
                            setDropdownOpen(false);
                          }}
                        >
                          {cat.name}
                        </li>
                      ))
                    )}
                  </ul>
                )}
              </div>
            </div>

            {/* Subcategories based on selected category */}
            {category && category !== 'all' && (
              <div className="filter-group">
                <h4>Subcategory</h4>
                <div className="category-dropdown">
                  <button
                    className="dropdown-btn"
                    onClick={() => setSubcategoryDropdownOpen(o => !o)}
                  >
                    {subcategory && subcategory !== 'all' ? subcategory : 'All Subcategory'}
                    <span className="arrow" style={{transform: subcategoryDropdownOpen ? 'rotate(180deg)' : 'rotate(0)'}}>
                      ▾
                    </span>
                  </button>
                  {subcategoryDropdownOpen && (
                    <ul className="dropdown-menu">
                      <li
                        className={!subcategory || subcategory === 'all' ? 'active' : ''}
                        onClick={() => {
                          setSearchParams(prev => {
                            const params = new URLSearchParams(prev);
                            params.delete('subcategory');
                            return params;
                          });
                          setSubcategoryDropdownOpen(false);
                        }}
                      >
                        All Subcategory
                      </li>
                      {(() => {
                        const selectedCat = effectiveCategories.find(c => c.name === category);
                        const subcats = selectedCat?.subcategories || [];
                        return subcats.map(sub => (
                          <li
                            key={sub.name}
                            className={subcategory === sub.name ? 'active' : ''}
                            onClick={() => {
                              setSearchParams(prev => {
                                const params = new URLSearchParams(prev);
                                params.set('subcategory', sub.name);
                                return params;
                              });
                              setSubcategoryDropdownOpen(false);
                            }}
                          >
                            {sub.name}
                          </li>
                        ));
                      })()}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* Price Range */}
            <div className="filter-group">
              <h4>Price Range (PKR)</h4>
              <div className="price-inputs">
                <input
                  type="number"
                  placeholder="Min PKR"
                  value={localMinPrice}
                  onChange={(e) => {
                    setLocalMinPrice(e.target.value);
                    handlePriceChange(e.target.value, localMaxPrice);
                  }}
                  onBlur={(e) => {
                    if (e.target.value) {
                      setSearchParams({ ...Object.fromEntries(searchParams), minPrice: e.target.value });
                    } else {
                      const params = Object.fromEntries(searchParams);
                      delete params.minPrice;
                      setSearchParams(params);
                    }
                  }}
                />
                <span>to</span>
                <input
                  type="number"
                  placeholder="Max PKR"
                  value={localMaxPrice}
                  onChange={(e) => {
                    setLocalMaxPrice(e.target.value);
                    handlePriceChange(localMinPrice, e.target.value);
                  }}
                  onBlur={(e) => {
                    if (e.target.value) {
                      setSearchParams({ ...Object.fromEntries(searchParams), maxPrice: e.target.value });
                    } else {
                      const params = Object.fromEntries(searchParams);
                      delete params.maxPrice;
                      setSearchParams(params);
                    }
                  }}
                />
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <main className="products-main">
            {products.length > 0 && (
              <>
                {/* Active Filters Display */}
                {(minPrice || maxPrice || category || subcategory || search) && (
                  <div className="active-filters">
                    <p className="filter-title">🔍 Active Filters:</p>
                    <div className="filter-tags">
                      {category && category !== 'all' && (
                        <span className="filter-tag">
                          📁 {category} 
                          <button onClick={() => setSearchParams(prev => {
                            const newParams = new URLSearchParams(prev);
                            newParams.delete('category');
                            return newParams;
                          })}>✕</button>
                        </span>
                      )}
                      {subcategory && subcategory !== 'all' && (
                        <span className="filter-tag">
                          📂 {subcategory} 
                          <button onClick={() => setSearchParams(prev => {
                            const newParams = new URLSearchParams(prev);
                            newParams.delete('subcategory');
                            return newParams;
                          })}>✕</button>
                        </span>
                      )}
                      {minPrice && (
                        <span className="filter-tag">
                          💰 Min: {minPrice} PKR
                          <button onClick={() => setSearchParams(prev => {
                            const newParams = new URLSearchParams(prev);
                            newParams.delete('minPrice');
                            return newParams;
                          })}>✕</button>
                        </span>
                      )}
                      {maxPrice && (
                        <span className="filter-tag">
                          💰 Max: {maxPrice} PKR
                          <button onClick={() => setSearchParams(prev => {
                            const newParams = new URLSearchParams(prev);
                            newParams.delete('maxPrice');
                            return newParams;
                          })}>✕</button>
                        </span>
                      )}
                      {search && (
                        <span className="filter-tag">
                          🔎 "{search}"
                          <button onClick={() => setSearchParams(prev => {
                            const newParams = new URLSearchParams(prev);
                            newParams.delete('search');
                            return newParams;
                          })}>✕</button>
                        </span>
                      )}
                    </div>
                  </div>
                )}
                
                <div className="products-toolbar">
                  <p className="products-count">✅ Found {products.length} products</p>
                <div className="sort-options">
                  <label htmlFor="sort">Sort by:</label>
                  <select
                    id="sort"
                    onChange={(e) => {
                      let sorted = [...products];
                      if (e.target.value === 'price-low') {
                        sorted.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
                      } else if (e.target.value === 'price-high') {
                        sorted.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
                      } else if (e.target.value === 'newest') {
                        sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                      } else if (e.target.value === 'rating') {
                        sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                      }
                      setProducts(sorted);
                    }}
                  >
                    <option value="">Default</option>
                    <option value="price-low">💰 Price: Low to High</option>
                    <option value="price-high">💰 Price: High to Low</option>
                    <option value="newest">⭐ Newest First</option>
                    <option value="rating">⭐ Top Rated</option>
                  </select>
                </div>
              </div>
              </>
            )}
            
            {products.length === 0 ? (
              <div className="no-products">
                <p>No products found. Try adjusting your filters.</p>
              </div>
            ) : (
              <div className="products-grid">
                {products.map(product => (
                  <div key={product.id} className="product-card card">
                    <Link to={`/product/${product.id}`} className="product-image">
                      <img
                        src={product.images?.[0] || 'https://via.placeholder.com/250x250?text=Product'}
                        alt={product.name}
                      />
                      <div className="badges-overlay">
                        {product.isFeatured && <span className="badge featured">⭐ Featured</span>}
                        {product.isNewArrival && <span className="badge new">🆕 New</span>}
                        {product.isUsed && <span className="badge used">♻️ Used</span>}
                      </div>
                    </Link>

                    <div className="product-info">
                      <h4>{product.name}</h4>
                      <p className="category text-light">{product.category}</p>
                      <p className="description text-light">{product.shortDescription}</p>

                      <div className="price-section">
                        <span className="price text-gold">Rs. {product.price.toFixed(2)}</span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="original-price">Rs. {product.originalPrice.toFixed(2)}</span>
                        )}
                      </div>

                      <div className="product-actions">
                        <Link to={`/product/${product.id}`} className="btn btn-secondary btn-small">
                          View Details
                        </Link>
                        <button
                          className="btn btn-primary btn-small"
                          onClick={() => handleAddToCart(product)}
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
