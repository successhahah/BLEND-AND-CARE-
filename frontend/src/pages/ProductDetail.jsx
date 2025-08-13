import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/products/${id}`);
      setProduct(response.data);
      
      // Fetch related products of the same type
      const allProductsResponse = await api.get('/products');
      const allProducts = allProductsResponse.data.products || allProductsResponse.data;
      const related = allProducts
        .filter(p => p.type === response.data.type && p.id !== response.data.id)
        .slice(0, 3);
      setRelatedProducts(related);
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Product not found');
      navigate('/shop');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === product.id);
    
    let newCart;
    if (existingItem) {
      newCart = cart.map(item =>
        item.id === product.id 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      newCart = [...cart, { ...product, quantity }];
    }
    
    localStorage.setItem('cart', JSON.stringify(newCart));
    toast.success(`${quantity} x ${product.name} added to cart!`);
  };

  const getProductIcon = (type) => {
    const icons = {
      shampoo: '🧴',
      conditioner: '🧴', 
      facewash: '🧼',
      moisturizer: '🧴',
      handwash: '🧼',
      bodywash: '🛁',
      serum: '💧',
      mask: '😷'
    };
    return icons[type] || '🧴';
  };

  if (loading) return <LoadingSpinner />;

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Product not found</h2>
          <Link to="/shop" className="btn btn-primary mt-4">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex mb-8" aria-label="Breadcrumb">
        <ol className="flex items-center space-x-4">
          <li>
            <Link to="/shop" className="text-gray-400 hover:text-gray-500">
              Shop
            </Link>
          </li>
          <li>
            <span className="text-gray-400">/</span>
          </li>
          <li>
            <span className="text-gray-500 capitalize">{product.type}</span>
          </li>
          <li>
            <span className="text-gray-400">/</span>
          </li>
          <li>
            <span className="text-gray-900 font-medium">{product.name}</span>
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
        {/* Product Image */}
        <div>
          <div className="w-full h-96 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center mb-6">
            <div className="text-9xl">
              {getProductIcon(product.type)}
            </div>
          </div>
          
          {/* Product Features */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl mb-2">✨</div>
              <div className="text-sm font-medium text-gray-900">Premium Quality</div>
              <div className="text-xs text-gray-600">Natural ingredients</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl mb-2">🧪</div>
              <div className="text-sm font-medium text-gray-900">Customizable</div>
              <div className="text-xs text-gray-600">Add your ingredients</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl mb-2">🚚</div>
              <div className="text-sm font-medium text-gray-900">Fast Shipping</div>
              <div className="text-xs text-gray-600">2-3 business days</div>
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div>
          <div className="mb-4">
            <span className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full mb-4">
              {product.type.charAt(0).toUpperCase() + product.type.slice(1)}
            </span>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
            <div className="text-3xl font-bold text-blue-600 mb-6">${product.basePrice}</div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600">{product.description}</p>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Product Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Size:</span>
                <span className="ml-2 text-gray-600">{product.size}ml</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Type:</span>
                <span className="ml-2 text-gray-600 capitalize">{product.type}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Status:</span>
                <span className="ml-2 text-green-600">In Stock</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Shipping:</span>
                <span className="ml-2 text-gray-600">Free over $50</span>
              </div>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantity
            </label>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
              >
                -
              </button>
              <span className="w-12 text-center font-medium text-lg">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 mb-8">
            <button
              onClick={addToCart}
              className="w-full btn btn-primary text-lg py-3"
            >
              Add to Cart - ${(product.basePrice * quantity).toFixed(2)}
            </button>
            
            <Link
              to={`/customize?productId=${product.id}`}
              className="w-full btn btn-secondary text-lg py-3 block text-center"
            >
              Customize This Product
            </Link>
            
            <Link
              to="/cart"
              className="w-full btn btn-outline text-lg py-3 block text-center"
            >
              View Cart
            </Link>
          </div>

          {/* Additional Info */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Why Choose This Product?</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center">
                <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                Premium base formula suitable for customization
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                Made with natural and safe ingredients
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                Dermatologically tested and approved
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                30-day money-back guarantee
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Related Products</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map(relatedProduct => (
              <div key={relatedProduct.id} className="card p-6">
                <div className="w-full h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <div className="text-4xl">
                    {getProductIcon(relatedProduct.type)}
                  </div>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">{relatedProduct.name}</h3>
                <p className="text-gray-600 text-sm mb-3">{relatedProduct.description}</p>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xl font-bold text-blue-600">${relatedProduct.basePrice}</span>
                  <span className="text-sm text-gray-500">{relatedProduct.size}ml</span>
                </div>
                <Link
                  to={`/product/${relatedProduct.id}`}
                  className="w-full btn btn-outline block text-center"
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
