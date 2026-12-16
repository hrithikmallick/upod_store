import { useState, useEffect, useMemo } from "react";
import { useApi } from "../hooks.js";
import { motion as Motion, AnimatePresence } from "framer-motion";
import ImageCarousel from "./ImageCarousel";
import { Link, useNavigate } from "react-router-dom";
import hero1 from '../assets/img/hero.jpg';
import hero2 from '../assets/img/hero2.jpg';
import hero3 from '../assets/img/hero3.jpg';

// How each category looks. Names, counts and everything else come from the API.
const PRESENTATION = {
  "home-garden": { emoji: "🏡", color: "from-orange-500 to-yellow-500", popular: "Bamboo Planters", description: "Sustainable home and garden essentials" },
  "personal-care": { emoji: "🧴", color: "from-yellow-500 to-orange-500", popular: "Organic Skincare", description: "Natural beauty and wellness products" },
  kitchen: { emoji: "🍽️", color: "from-yellow-500 to-orange-500", popular: "Steel Straws", description: "Eco-friendly kitchen and dining items" },
  clothing: { emoji: "👕", color: "from-orange-500 to-yellow-500", popular: "Organic Cotton", description: "Sustainable fashion and accessories" },
  tshirts: { emoji: "👕", color: "from-orange-500 to-yellow-500", popular: "Oversized Tees", description: "Trendy and comfy cotton tees" },
  shirts: { emoji: "👔", color: "from-yellow-500 to-orange-500", popular: "Linen Shirts", description: "Formal & casual shirts for all occasions" },
  jeans: { emoji: "👖", color: "from-yellow-500 to-orange-500", popular: "Slim Fit Jeans", description: "Durable and stylish denim wear" },
  footwear: { emoji: "👟", color: "from-orange-500 to-yellow-500", popular: "White Sneakers", description: "Trendy sneakers, sandals & more" },
};
const DEFAULT_PRESENTATION = { emoji: "🛍️", color: "from-orange-500 to-yellow-500" };

const CategoriesPage = () => {
  const navigate = useNavigate();
  const heroimg = [hero1, hero2, hero3];

  const [showBubbles, setShowBubbles] = useState(true);

  // Bubble animation timing
  useEffect(() => {
    const timer = setTimeout(() => setShowBubbles(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  // Random bubbles only generate once
  const bubbles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      size: Math.floor(Math.random() * 60) + 25,
      left: Math.random() * 100,
      delay: Math.random() * 1.5,
    }));
  }, []);

  const { data, error, loading, reload } = useApi("/categories");
  const categories = (data ?? []).map((category) => {
    const look = PRESENTATION[category.slug] ?? DEFAULT_PRESENTATION;
    return { ...category, ...look, description: category.description || look.description };
  });

  const handleCategoryClick = (slug) => {
    navigate(`/categories/products/${slug}`);
  };

  const showTrendingProducts = () => {
    alert("🔥 Trending products feature coming soon!");
  };

  return (
    <div className="relative bg-gray-50 min-h-screen overflow-hidden">

      {/* 🌟 Bubble Animation Overlay */}
      <AnimatePresence>
        {showBubbles && (
          <Motion.div
            key="bubbles"
            className="fixed inset-0 bg-gradient-to-r from-orange-500 to-yellow-500 z-50 flex items-center justify-center text-white text-3xl font-bold overflow-hidden"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            {bubbles.map((bubble) => (
              <Motion.div
                key={bubble.id}
                initial={{ y: "100vh", opacity: 0 }}
                animate={{ y: "-20vh", opacity: 1 }}
                transition={{
                  duration: 2,
                  delay: bubble.delay,
                  ease: "easeOut",
                }}
                className="absolute rounded-full bg-white/40 backdrop-blur-sm"
                style={{
                  width: bubble.size,
                  height: bubble.size,
                  left: `${bubble.left}%`,
                }}
              />
            ))}

            {/* Center Text */}
            <Motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1 }}
              className="absolute text-white drop-shadow-lg"
            >
              UPODHOUKON
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>

      {/* 🧾 Main Content (only visible after bubbles) */}
      {!showBubbles && (
        <>
          {/* Header */}
          <div className="py-5 mb-2 mt-2">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <Motion.h1
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-4xl font-extrabold font-serif mb-4 text-amber-700 drop-shadow-sm"
              >
                🛍️ Categories
              </Motion.h1>
              <p className="text-sm text-gray-600 opacity-80 mb-6">
                Discover sustainable products that make a difference
              </p>
              <div className="h-1 w-24 bg-amber-400 mx-auto rounded-full"></div>
            </div>
          </div>

          <ImageCarousel images={heroimg} />
          <Link className="block py-4 text-center font-semibold underline" to="/categories/products/all">View all products</Link>

          {/* Categories Grid */}
          <div className="max-w-7xl mx-auto px-4 pb-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-2 font-serif">
                Shop by Category
              </h2>
              <p className="text-gray-600 text-sm opacity-80">
                Find exactly what you're looking for
              </p>
            </div>

            {loading && <p role="status" className="text-center">Loading categories…</p>}
            {error && (
              <div role="alert" className="text-center">
                <p className="mb-3">{error.message}</p>
                <button onClick={reload} className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold">
                  Try again
                </button>
              </div>
            )}
            {data?.length === 0 && <p className="text-center">No categories yet. Please check back soon.</p>}

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((category, index) => (
                <Motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => handleCategoryClick(category.slug)}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(event) => event.key === "Enter" && handleCategoryClick(category.slug)}
                  className="bg-white p-6 rounded-2xl shadow-lg cursor-pointer group relative"
                >
                  <div className="text-center mb-4">
                    <div className="text-6xl mb-3 group-hover:scale-110 transition-transform">
                      {category.emoji}
                    </div>
                    <div
                      className={`inline-block bg-gradient-to-r ${category.color} text-white px-3 py-1 rounded-full text-xs font-semibold mb-2`}
                    >
                      {category.product_count} {category.product_count === 1 ? "Product" : "Products"}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-center text-gray-800 mb-2 group-hover:text-orange-600">
                    {category.name}
                  </h3>
                  <p className="text-gray-600 text-center text-sm mb-4">
                    {category.description}
                  </p>
                  {category.popular && (
                    <div className="text-center text-xs text-gray-500">
                      Popular: {category.popular}
                    </div>
                  )}
                  <div className="absolute bottom-4 left-6 right-6 bg-orange-600 text-white py-2 rounded-lg text-center font-semibold opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all">
                    Explore Now →
                  </div>
                </Motion.div>
              ))}
            </div>

            {/* Stats */}
            <div className="max-w-7xl mx-auto px-4 mb-10 mt-11">
              <div className="bg-white rounded-2xl shadow-lg p-6 grid grid-cols-2 md:grid-cols-4 text-center gap-4">
                <div>
                  <div className="text-2xl font-bold text-blue-600">1000+</div>
                  <div className="text-sm text-gray-600">Products</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">50K+</div>
                  <div className="text-sm text-gray-600">Happy Customers</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">4.8⭐</div>
                  <div className="text-sm text-gray-600">Rating</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-600">24/7</div>
                  <div className="text-sm text-gray-600">Support</div>
                </div>
              </div>
            </div>

            {/* Trending Section */}
            <div className="mt-12 bg-gradient-to-r from-orange-500 to-yellow-700 rounded-2xl p-8 text-white text-center">
              <h3 className="text-2xl font-bold mb-4">🔥 Trending This Week</h3>
              <p className="mb-6 opacity-90">
                Don't miss out on our most popular eco-friendly products!
              </p>
              <button
                onClick={showTrendingProducts}
                className="bg-white text-orange-500 px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition"
              >
                View Trending Products
              </button>
            </div>

            {/* Floating Button */}
            <div className="fixed top-1/2 right-0 transform -translate-y-1/2 z-50">
              <button
                onClick={() => navigate("/lifestyle")}
                className="bg-orange-500 text-white px-4 py-2 rounded-l-full shadow-lg hover:bg-orange-700 transition-all"
              >
                🛒 Shop
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CategoriesPage;
