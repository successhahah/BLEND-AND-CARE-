import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const IngredientsMinimal = () => {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchIngredients = async () => {
      try {
        console.log('Fetching ingredients...');
        const response = await api.get('/ingredients');
        console.log('Raw response:', response);
        
        if (response.data && response.data.ingredients) {
          setIngredients(response.data.ingredients);
          console.log('Successfully set ingredients:', response.data.ingredients.length);
        } else {
          console.log('No ingredients in response');
          setIngredients([]);
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchIngredients();
  }, []);

  if (loading) return <div className="p-8">Loading ingredients...</div>;
  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Ingredients ({ingredients.length})</h1>
      
      {ingredients.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600">No ingredients found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ingredients.map((ingredient) => (
            <div key={ingredient.id} className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">{ingredient.name}</h3>
              <p className="text-gray-600 text-sm mb-3">{ingredient.description}</p>
              <div className="flex justify-between items-center">
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                  {ingredient.category}
                </span>
                <span className="text-primary-600 font-medium">
                  ${ingredient.price}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default IngredientsMinimal;
