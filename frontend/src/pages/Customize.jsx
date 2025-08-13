import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatPrice } from '../utils/helpers';
import { Plus, Minus, ShoppingCart, Sparkles, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const Customize = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1);
  const [products, setProducts] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [customName, setCustomName] = useState('');
  const [preferences, setPreferences] = useState({
    scent: '',
    concerns: [],
    intensity: 'medium'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (selectedProduct) {
      console.log('User data:', user);
      console.log('Selected product:', selectedProduct);
      fetchIngredients();
      setCustomName(`My Custom ${selectedProduct.name}`);
    }
  }, [selectedProduct, user]);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    }
  };

  const fetchIngredients = async () => {
    try {
      // Only add params if user has hairType or skinType set
      const params = {};
      if (user?.hairType) {
        params.hairType = user.hairType;
      }
      if (user?.skinType) {
        params.skinType = user.skinType;
      }
      
      const response = await api.get('/ingredients', { params });
      let fetchedIngredients = response.data.ingredients;
      
      // If no ingredients found with filters, try without filters
      if (fetchedIngredients.length === 0 && (params.hairType || params.skinType)) {
        console.log('No ingredients found with filters, trying without filters...');
        const fallbackResponse = await api.get('/ingredients');
        fetchedIngredients = fallbackResponse.data.ingredients;
      }
      
      setIngredients(fetchedIngredients);
      console.log('Fetched ingredients:', fetchedIngredients.length);
    } catch (error) {
      console.error('Error fetching ingredients:', error);
      toast.error('Failed to load ingredients');
    }
  };

  const handleIngredientAdd = (ingredient) => {
    if (selectedIngredients.find(item => item.id === ingredient.id)) {
      toast.error('Ingredient already added');
      return;
    }
    
    if (selectedIngredients.length >= 5) {
      toast.error('Maximum 5 ingredients allowed');
      return;
    }

    setSelectedIngredients([
      ...selectedIngredients,
      {
        ...ingredient,
        concentration: ingredient.concentration || 2.0
      }
    ]);
  };

  const handleIngredientRemove = (ingredientId) => {
    setSelectedIngredients(
      selectedIngredients.filter(item => item.id !== ingredientId)
    );
  };

  const handleConcentrationChange = (ingredientId, concentration) => {
    setSelectedIngredients(
      selectedIngredients.map(item =>
        item.id === ingredientId
          ? { ...item, concentration: parseFloat(concentration) }
          : item
      )
    );
  };

  const calculateTotalPrice = () => {
    if (!selectedProduct) return 0;
    
    let total = parseFloat(selectedProduct.basePrice) || 0;
    
    selectedIngredients.forEach(ingredient => {
      const price = parseFloat(ingredient.price) || 0;
      const concentration = parseFloat(ingredient.concentration) || 0;
      const ingredientCost = (price * concentration / 100);
      total += ingredientCost;
    });
    
    return total;
  };

  const handleCreateProduct = () => {
    if (!selectedProduct || selectedIngredients.length === 0) {
      toast.error('Please select a product and at least one ingredient');
      return;
    }

    if (!customName.trim()) {
      toast.error('Please enter a product name');
      return;
    }

    setLoading(true);

    // Simulate API call delay
    setTimeout(() => {
      try {
        // Create a static cart item
        const cartItem = {
          id: Date.now(), // Use timestamp as unique ID
          name: customName.trim(),
          basePrice: calculateTotalPrice(),
          quantity: 1,
          type: 'custom',
          productId: selectedProduct?.id || 1,
          ingredients: selectedIngredients,
          preferences: preferences,
          createdAt: new Date().toISOString()
        };

        // Get existing cart from localStorage
        const cartKey = user ? `cart_${user.id}` : 'cart_guest';
        const existingCart = JSON.parse(localStorage.getItem(cartKey) || '[]');
        const updatedCart = [...existingCart, cartItem];
        localStorage.setItem(cartKey, JSON.stringify(updatedCart));
        
        toast.success('Custom product created and added to cart!');
        
        // Reset form
        setSelectedProduct(null);
        setSelectedIngredients([]);
        setCustomName('');
        setPreferences({
          scent: '',
          concerns: [],
          intensity: 'medium'
        });
        setStep(1);
        
      } catch (error) {
        console.error('Error adding to cart:', error);
        toast.error('Failed to add product to cart');
      } finally {
        setLoading(false);
      }
    }, 1000); // 1 second delay to simulate processing
  };

  const renderProductSelection = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Base Product</h2>
        <p className="text-gray-600">Select the type of product you want to customize</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            onClick={() => {
              setSelectedProduct(product);
              setStep(2);
            }}
            className="card p-6 cursor-pointer hover:shadow-lg transition-shadow border-2 border-transparent hover:border-primary-500"
          >
            <div className="text-4xl mb-4 text-center">
              {product.type === 'shampoo' && '🧴'}
              {product.type === 'conditioner' && '🧴'}
              {product.type === 'facewash' && '🧴'}
              {product.type === 'moisturizer' && '🧴'}
              {product.type === 'handwash' && '🧴'}
              {product.type === 'bodywash' && '🧴'}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 text-center">
              {product.name}
            </h3>
            <p className="text-gray-600 text-center mb-4">{product.description}</p>
            <div className="text-center">
              <span className="text-lg font-bold text-primary-600">
                {formatPrice(product.basePrice)}
              </span>
              <span className="text-gray-500 text-sm ml-1">base price</span>
            </div>
            <div className="text-center mt-2">
              <span className="text-sm text-gray-500">{product.size}ml</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderIngredientSelection = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Customize Your {selectedProduct.name}
          </h2>
          <p className="text-gray-600">
            Select ingredients that match your {user.hairType || 'hair'} type and {user.skinType || 'skin'} type
          </p>
        </div>
        <button
          onClick={() => setStep(1)}
          className="btn btn-outline"
        >
          Change Product
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Available Ingredients */}
        <div className="lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Available Ingredients
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ingredients.map((ingredient) => (
              <div key={ingredient.id} className="card p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{ingredient.name}</h4>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {ingredient.description}
                    </p>
                  </div>
                  <div className="ml-3">
                    <div className="text-right">
                      <span className="text-sm font-medium text-primary-600">
                        {formatPrice(ingredient.price)}
                      </span>
                      <span className="text-xs text-gray-500 block">per %</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  {ingredient.benefits.slice(0, 3).map((benefit, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full"
                    >
                      {benefit}
                    </span>
                  ))}
                </div>
                
                <button
                  onClick={() => handleIngredientAdd(ingredient)}
                  disabled={selectedIngredients.find(item => item.id === ingredient.id)}
                  className="btn btn-primary w-full text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Ingredient
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Ingredients & Summary */}
        <div className="space-y-6">
          {/* Selected Ingredients */}
          <div className="card p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Selected Ingredients ({selectedIngredients.length}/5)
            </h3>
            
            {selectedIngredients.length > 0 ? (
              <div className="space-y-3">
                {selectedIngredients.map((ingredient) => (
                  <div key={ingredient.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{ingredient.name}</span>
                      <button
                        onClick={() => handleIngredientRemove(ingredient.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs text-gray-600">
                        Concentration: {ingredient.concentration}%
                      </label>
                      <input
                        type="range"
                        min="0.5"
                        max="10"
                        step="0.5"
                        value={ingredient.concentration}
                        onChange={(e) => handleConcentrationChange(ingredient.id, e.target.value)}
                        className="w-full"
                      />
                      <div className="text-xs text-gray-500">
                        Cost: {formatPrice(ingredient.price * ingredient.concentration / 100)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                No ingredients selected
              </p>
            )}
          </div>

          {/* Product Summary */}
          <div className="card p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Summary</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="input text-sm"
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scent Preference
                </label>
                <select
                  value={preferences.scent}
                  onChange={(e) => setPreferences({...preferences, scent: e.target.value})}
                  className="input text-sm"
                >
                  <option value="">No preference</option>
                  <option value="lavender">Lavender</option>
                  <option value="citrus">Citrus</option>
                  <option value="mint">Mint</option>
                  <option value="vanilla">Vanilla</option>
                  <option value="unscented">Unscented</option>
                </select>
              </div>

              <div className="border-t pt-3">
                <div className="flex justify-between text-sm">
                  <span>Base Price:</span>
                  <span>{formatPrice(selectedProduct.basePrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Ingredients:</span>
                  <span>
                    {formatPrice(
                      selectedIngredients.reduce(
                        (sum, ing) => {
                          const price = parseFloat(ing.price) || 0;
                          const concentration = parseFloat(ing.concentration) || 0;
                          return sum + (price * concentration / 100);
                        },
                        0
                      )
                    )}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-lg border-t mt-2 pt-2">
                  <span>Total:</span>
                  <span className="text-primary-600">{formatPrice(calculateTotalPrice())}</span>
                </div>
              </div>

              <button
                onClick={handleCreateProduct}
                disabled={loading || selectedIngredients.length === 0 || !customName.trim()}
                className="btn btn-primary w-full disabled:opacity-50"
              >
                {loading ? (
                  'Creating...'
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Create Product
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center space-x-4">
          <div className={`flex items-center ${step >= 1 ? 'text-primary-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200'
            }`}>
              1
            </div>
            <span className="ml-2 font-medium">Choose Product</span>
          </div>
          
          <div className={`h-1 w-16 ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
          
          <div className={`flex items-center ${step >= 2 ? 'text-primary-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200'
            }`}>
              2
            </div>
            <span className="ml-2 font-medium">Customize</span>
          </div>
        </div>
      </div>

      {step === 1 && renderProductSelection()}
      {step === 2 && renderIngredientSelection()}
    </div>
  );
};

export default Customize;
