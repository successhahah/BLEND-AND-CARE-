import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { formatPrice } from '../utils/helpers';
import { Search, Filter, Info, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Ingredients = () => {
  const { user } = useAuth();
  const [ingredients, setIngredients] = useState([]);
  const [filteredIngredients, setFilteredIngredients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedIngredient, setSelectedIngredient] = useState(null);
  const [loading, setLoading] = useState(true);

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'cleansing', label: 'Cleansing' },
    { value: 'moisturizing', label: 'Moisturizing' },
    { value: 'anti-aging', label: 'Anti-Aging' },
    { value: 'acne-fighting', label: 'Acne Fighting' },
    { value: 'soothing', label: 'Soothing' },
    { value: 'exfoliating', label: 'Exfoliating' },
    { value: 'fragrance', label: 'Fragrance' },
    { value: 'preservative', label: 'Preservative' }
  ];

  useEffect(() => {
    fetchIngredients();
  }, []);

  useEffect(() => {
    filterIngredients();
  }, [ingredients, searchTerm, selectedCategory]);

  const fetchIngredients = async () => {
    try {
      const response = await api.get('/ingredients');
      const ingredientsData = response.data.ingredients || [];
      setIngredients(ingredientsData);
    } catch (error) {
      console.error('Error fetching ingredients:', error);
      setIngredients([]);
    } finally {
      setLoading(false);
    }
  };

  const filterIngredients = () => {
    if (!ingredients || !Array.isArray(ingredients)) {
      setFilteredIngredients([]);
      return;
    }
    
    let filtered = ingredients;

    if (searchTerm) {
      filtered = filtered.filter(ingredient =>
        ingredient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ingredient.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ingredient.benefits && Array.isArray(ingredient.benefits) && ingredient.benefits.some(benefit => 
          benefit?.toLowerCase().includes(searchTerm.toLowerCase())
        ))
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(ingredient => ingredient.category === selectedCategory);
    }

    setFilteredIngredients(filtered);
  };

  const isSuitableForUser = (ingredient) => {
    if (!user) return true; // If no user, show all as suitable
    
    const suitable = ingredient.suitableFor;
    
    if (user.skinType && suitable.skinTypes && suitable.skinTypes.length > 0) {
      if (!suitable.skinTypes.includes(user.skinType)) return false;
    }
    
    if (user.hairType && suitable.hairTypes && suitable.hairTypes.length > 0) {
      if (!suitable.hairTypes.includes(user.hairType)) return false;
    }
    
    return true;
  };

  const getCategoryColor = (category) => {
    const colors = {
      cleansing: 'bg-blue-100 text-blue-800',
      moisturizing: 'bg-green-100 text-green-800',
      'anti-aging': 'bg-purple-100 text-purple-800',
      'acne-fighting': 'bg-red-100 text-red-800',
      soothing: 'bg-pink-100 text-pink-800',
      exfoliating: 'bg-orange-100 text-orange-800',
      fragrance: 'bg-yellow-100 text-yellow-800',
      preservative: 'bg-gray-100 text-gray-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Ingredient Library
        </h1>
        <p className="text-gray-600">
          Discover the science behind beautiful skin and hair. Learn about our premium ingredients 
          and how they can benefit your custom products.
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 space-y-4 md:space-y-0 md:flex md:items-center md:space-x-4">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10"
            placeholder="Search ingredients, benefits, or descriptions..."
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input pr-10 appearance-none"
          >
            {categories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <Filter className="h-5 w-5 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-sm text-gray-600">
          Showing {filteredIngredients.length} of {ingredients.length} ingredients
          {user?.hairType && user?.skinType && (
            <span className="ml-2 text-primary-600">
              • Filtered for {user.hairType} hair and {user.skinType} skin
            </span>
          )}
        </p>
      </div>

      {/* Ingredients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIngredients.map((ingredient) => {
          const suitable = isSuitableForUser(ingredient);
          
          return (
            <div
              key={ingredient.id}
              className={`card p-6 cursor-pointer hover:shadow-lg transition-shadow ${
                suitable ? 'border-2 border-green-200' : ''
              }`}
              onClick={() => setSelectedIngredient(ingredient)}
            >
              {suitable && (
                <div className="mb-3">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    ✓ Suitable for you
                  </span>
                </div>
              )}
              
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">{ingredient.name}</h3>
                <div className="text-right">
                  <span className="text-sm font-medium text-primary-600">
                    {formatPrice(ingredient.price)}
                  </span>
                  <span className="text-xs text-gray-500 block">per %</span>
                </div>
              </div>

              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                {ingredient.description}
              </p>

              <div className="mb-4">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(ingredient.category)}`}>
                  {(ingredient.category || '').replace('-', ' ')}
                </span>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-900">Key Benefits:</h4>
                <div className="flex flex-wrap gap-1">
                  {(ingredient.benefits || []).slice(0, 4).map((benefit, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full"
                    >
                      {benefit}
                    </span>
                  ))}
                  {(ingredient.benefits || []).length > 4 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                      +{(ingredient.benefits || []).length - 4} more
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <button className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center">
                  <Info className="h-4 w-4 mr-1" />
                  Learn more
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredIngredients.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Search className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No ingredients found</h3>
          <p className="text-gray-600">
            Try adjusting your search terms or category filter.
          </p>
        </div>
      )}

      {/* Ingredient Detail Modal */}
      {selectedIngredient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedIngredient.name}
                </h2>
                <button
                  onClick={() => setSelectedIngredient(null)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-600">{selectedIngredient.description}</p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Benefits</h3>
                  <div className="flex flex-wrap gap-2">
                    {(selectedIngredient.benefits || []).map((benefit, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-primary-100 text-primary-700 text-sm rounded-full"
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Category</h3>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(selectedIngredient.category)}`}>
                    {(selectedIngredient.category || '').replace('-', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Suitable Hair Types</h3>
                    {selectedIngredient.suitableFor.hairTypes?.length > 0 ? (
                      <ul className="list-disc list-inside text-gray-600">
                        {selectedIngredient.suitableFor.hairTypes.map((type, index) => (
                          <li key={index} className="capitalize">{type}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-500">All hair types</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Suitable Skin Types</h3>
                    {selectedIngredient.suitableFor.skinTypes?.length > 0 ? (
                      <ul className="list-disc list-inside text-gray-600">
                        {selectedIngredient.suitableFor.skinTypes.map((type, index) => (
                          <li key={index} className="capitalize">{type}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-500">All skin types</p>
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Pricing</h4>
                      <p className="text-sm text-gray-600">
                        Typical concentration: {selectedIngredient.concentration}%
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-semibold text-primary-600">
                        {formatPrice(selectedIngredient.price)}
                      </span>
                      <span className="text-sm text-gray-500 block">per 1%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ingredients;
