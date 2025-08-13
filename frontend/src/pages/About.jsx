import React from 'react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
          About Blend and Care Cosmetics
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          We believe that beauty is personal. That's why we've created a platform where you can 
          customize your cosmetics to match your unique needs, preferences, and skin type.
        </p>
      </div>

      {/* Mission Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        <div>
          <div className="w-full h-64 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center mb-6">
            <div className="text-8xl">✨</div>
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
          <p className="text-gray-600 mb-4">
            At Blend and Care Cosmetics, we're revolutionizing the beauty industry by putting the power 
            of customization in your hands. We understand that everyone's skin and hair are unique, 
            and so should be their beauty products.
          </p>
          <p className="text-gray-600 mb-6">
            Our platform combines cutting-edge technology with premium ingredients to create 
            personalized cosmetics that are tailored specifically for you. From shampoos and 
            conditioners to face washes and moisturizers, every product is crafted with care and precision.
          </p>
          <Link to="/customize" className="btn btn-primary self-start">
            Start Customizing
          </Link>
        </div>
      </div>

      {/* Values Section */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🌱</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Natural Ingredients</h3>
            <p className="text-gray-600">
              We source only the finest natural ingredients, ensuring that every product is safe, 
              effective, and environmentally conscious.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🧪</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Scientific Excellence</h3>
            <p className="text-gray-600">
              Our formulations are backed by scientific research and testing, ensuring optimal 
              results for every skin and hair type.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">💝</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Personalized Care</h3>
            <p className="text-gray-600">
              Every product is customized to your specific needs, preferences, and goals, 
              ensuring the best possible results for you.
            </p>
          </div>
        </div>
      </div>

      {/* Team Section */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-blue-200 to-blue-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">👩‍🔬</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Dr. Sarah Chen</h3>
            <p className="text-blue-600 font-medium mb-2">Chief Scientist</p>
            <p className="text-gray-600 text-sm">
              PhD in Cosmetic Chemistry with 15+ years of experience in skincare formulation.
            </p>
          </div>
          <div className="text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-green-200 to-green-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">👨‍💼</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Michael Rodriguez</h3>
            <p className="text-green-600 font-medium mb-2">CEO & Founder</p>
            <p className="text-gray-600 text-sm">
              Former beauty industry executive passionate about personalized skincare solutions.
            </p>
          </div>
          <div className="text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-purple-200 to-purple-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">👩‍💻</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Emma Thompson</h3>
            <p className="text-purple-600 font-medium mb-2">Head of Technology</p>
            <p className="text-gray-600 text-sm">
              Software engineer specializing in AI-driven personalization and e-commerce platforms.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-gray-50 rounded-lg p-8 mb-16">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Impact</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-blue-600 mb-2">10,000+</div>
            <div className="text-gray-600">Happy Customers</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-green-600 mb-2">50+</div>
            <div className="text-gray-600">Premium Ingredients</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-purple-600 mb-2">25,000+</div>
            <div className="text-gray-600">Custom Products Created</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-orange-600 mb-2">98%</div>
            <div className="text-gray-600">Customer Satisfaction</div>
          </div>
        </div>
      </div>

      {/* Process Section */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              1
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Take Our Quiz</h3>
            <p className="text-gray-600 text-sm">
              Tell us about your skin type, hair type, and beauty goals.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              2
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Choose Ingredients</h3>
            <p className="text-gray-600 text-sm">
              Select from our curated list of premium ingredients that match your needs.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              3
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Custom Formulation</h3>
            <p className="text-gray-600 text-sm">
              Our scientists create your personalized formula in our lab.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-orange-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              4
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Enjoy Results</h3>
            <p className="text-gray-600 text-sm">
              Receive your custom products and see the difference personalization makes.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center gradient-bg text-white rounded-lg p-12">
        <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Beauty Routine?</h2>
        <p className="text-xl mb-8 opacity-90">
          Join thousands of satisfied customers who've discovered the power of personalized cosmetics.
        </p>
        <div className="space-x-4">
          <Link to="/register" className="bg-white text-gray-900 px-8 py-3 rounded-md font-medium hover:bg-gray-100 transition-colors">
            Get Started
          </Link>
          <Link to="/shop" className="border border-white text-white px-8 py-3 rounded-md font-medium hover:bg-white hover:text-gray-900 transition-colors">
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About;
