import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchProducts();
    loadCart();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data.products || response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const getCartKey = () => {
    // For shop page, we'll use a simple guest cart since user might not be logged in
    return 'cart_guest';
  };

  const loadCart = () => {
    const cartKey = getCartKey();
    const savedCart = localStorage.getItem(cartKey);
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    } else {
      setCart([]);
    }
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    let newCart;
    
    if (existingItem) {
      newCart = cart.map(item =>
        item.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      newCart = [...cart, { ...product, quantity: 1 }];
    }
    
    setCart(newCart);
    const cartKey = getCartKey();
    localStorage.setItem(cartKey, JSON.stringify(newCart));
    toast.success(`${product.name} added to cart!`);
  };

  const productTypes = ['all', 'shampoo', 'conditioner', 'facewash', 'moisturizer', 'handwash', 'bodywash', 'serum', 'mask'];

  const filteredProducts = filter === 'all' 
    ? products 
    : products.filter(product => product.type === filter);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Our Product Collection</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Discover our premium base products. Perfect for everyday use or as a foundation for your custom formulations.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {productTypes.map(type => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === type
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </div>
              <span className="ml-2 text-blue-800 font-medium">
                {cart.reduce((sum, item) => sum + item.quantity, 0)} item(s) in cart
              </span>
            </div>
            <Link
              to="/cart"
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              View Cart
            </Link>
          </div>
        </div>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map(product => (
          <div key={product.id} className="card p-6 hover:shadow-lg transition-shadow">
            <div className="mb-4">
              <div className="w-full h-48 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center mb-4">
                <div className="text-6xl">
                  {product.type === 'shampoo' && '🧴'}
                  {product.type === 'conditioner' && '🧴'}
                  {product.type === 'facewash' && '🧼'}
                  {product.type === 'moisturizer' && '🧴'}
                  {product.type === 'handwash' && '🧼'}
                  {product.type === 'bodywash' && '🛁'}
                  {product.type === 'serum' && '💧'}
                  {product.type === 'mask' && '😷'}
                </div>
              </div>
              <span className="inline-block bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full mb-2">
                {product.type.charAt(0).toUpperCase() + product.type.slice(1)}
              </span>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.name}</h3>
              <p className="text-gray-600 text-sm mb-3">{product.description}</p>
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>{product.size}ml</span>
                <span className="text-2xl font-bold text-gray-900">${product.basePrice}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <button
                onClick={() => addToCart(product)}
                className="w-full btn btn-primary"
              >
                Add to Cart
              </button>
              <Link
                to={`/customize?productId=${product.id}`}
                className="w-full btn btn-secondary block text-center"
              >
                Customize This Product
              </Link>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🛍️</div>
          <h3 className="text-xl font-medium text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-600">Try adjusting your filter to see more products.</p>
        </div>
      )}
    </div>
  );
};

export default Shop;
