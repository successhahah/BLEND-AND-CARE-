import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Users, ShoppingBag, Award, ArrowRight } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: <Sparkles className="h-8 w-8 text-blue-600" />,
      title: "Custom Formulations",
      description: "Create personalized hair and body care products tailored to your unique needs and preferences."
    },
    {
      icon: <Users className="h-8 w-8 text-blue-600" />,
      title: "Expert Guidance",
      description: "Get recommendations from our ingredient experts based on your hair type, skin type, and concerns."
    },
    {
      icon: <ShoppingBag className="h-8 w-8 text-blue-600" />,
      title: "Flexible Subscriptions",
      description: "Subscribe for regular deliveries and never run out of your favorite custom products."
    },
    {
      icon: <Award className="h-8 w-8 text-blue-600" />,
      title: "Premium Ingredients",
      description: "We use only the highest quality, ethically sourced ingredients in all our formulations."
    }
  ];

  const productTypes = [
    { name: "Shampoo", image: "🧴", description: "Custom cleansing for every hair type" },
    { name: "Face Wash", image: "🧴", description: "Gentle cleansers for your skin type" },
    { name: "Moisturizer", image: "🧴", description: "Hydration tailored to your needs" },
    { name: "Hand Wash", image: "🧴", description: "Antibacterial protection with custom scents" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Your Beauty, <span className="text-yellow-300">Your Formula</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              Create custom hair and body care products designed specifically for your unique needs, 
              preferences, and lifestyle.
            </p>
            <div className="space-x-4">
              {user ? (
                <>
                  <Link
                    to="/customize"
                    className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold rounded-full inline-flex items-center transition-colors"
                  >
                    Start Customizing
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                  <Link
                    to="/shop"
                    className="border border-white text-white hover:bg-white hover:text-blue-600 px-8 py-3 text-lg font-semibold rounded-full transition-colors"
                  >
                    Browse Products
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold rounded-full inline-flex items-center transition-colors"
                  >
                    Get Started
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                  <Link
                    to="/shop"
                    className="border border-white text-white hover:bg-white hover:text-blue-600 px-8 py-3 text-lg font-semibold rounded-full transition-colors"
                  >
                    Browse Products
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose Blend and Care?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Experience the future of personalized beauty with our innovative customization platform.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card p-6 text-center hover:shadow-lg transition-shadow">
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Customize Every Product
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              From shampoos to moisturizers, create products that work perfectly for you.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {productTypes.map((product, index) => (
              <div key={index} className="card p-6 hover:shadow-lg transition-shadow">
                <div className="text-6xl mb-4 text-center">
                  {product.image}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 text-center">
                  {product.name}
                </h3>
                <p className="text-gray-600 text-center">
                  {product.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 text-white py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Create Your Perfect Formula?
          </h2>
          <p className="text-xl mb-8">
            Join thousands of customers who have discovered their ideal beauty routine.
          </p>
          {user ? (
            <Link
              to="/customize"
              className="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold rounded-full inline-flex items-center"
            >
              Start Customizing Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          ) : (
            <Link
              to="/register"
              className="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold rounded-full inline-flex items-center"
            >
              Sign Up Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
