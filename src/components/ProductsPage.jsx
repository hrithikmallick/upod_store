// import React, { useState, useEffect } from 'react';
// import products from '../data/products.js';
// import { useNavigate, useParams, useLocation } from "react-router-dom";

// const ProductsPage = () => {
//   const { category } = useParams();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const currentCategory = category;

//   const categoryNames = {
//     'home-garden': 'Home & Garden',
//     'personal-care': 'Personal Care',
//     'kitchen': 'Kitchen',
//     'clothing': 'Clothing',
//   };

//   // ✅ Detect if came from lifestyle
//   const isLifestyle = location.state?.from === "/lifestyle";

//   // State management
//   const [wishlist, setWishlist] = useState([]);
//   const [notification, setNotification] = useState({ message: '', show: false });
//   const [displayedProducts, setDisplayedProducts] = useState([]);

//   // Initialize products with validation
//   useEffect(() => {
//     const categoryData = products[currentCategory];

//     if (Array.isArray(categoryData)) {
//       setDisplayedProducts(categoryData);
//     } else if (categoryData && typeof categoryData === "object") {
//       const mergedProducts = Object.values(categoryData).flat();
//       setDisplayedProducts(mergedProducts);
//     } else {
//       setDisplayedProducts([]);
//       showNotification(`No products found for category: ${currentCategory}`);
//     }
//   }, [currentCategory]);

//   // Notification handler
//   const showNotification = (message) => {
//     setNotification({ message, show: true });
//     setTimeout(() => setNotification({ message: '', show: false }), 3000);
//   };

//   // Wishlist handler
//   const toggleWishlist = (id) => {
//     setWishlist((prev) => {
//       const updatedWishlist = prev.includes(id)
//         ? prev.filter((item) => item !== id)
//         : [...prev, id];
//       showNotification(prev.includes(id) ? 'Removed from wishlist' : 'Added to wishlist!');
//       return updatedWishlist;
//     });
//   };

//   // Navigation handler for product click
//   const handleProductClick = (product) => {
//     navigate(`/${isLifestyle ? 'lifestyle' : 'categories'}/products/${currentCategory}/${product.id}`, {
//       state: { from: location.state?.from || "/categories" }, // preserve origin
//     });
//   };

//   // ✅ Smart Back Button handler
//   const handleBack = () => {
//     if (location.state?.from === "/lifestyle") {
//       navigate("/lifestyle");
//       showNotification("Going back to lifestyle...");
//     } else {
//       navigate("/categories");
//       showNotification("Going back to categories...");
//     }
//   };

//   return (
//     <>
//       <style>{`
//         @keyframes fadeIn {
//           from { opacity: 0; transform: translateY(20px); }
//           to { opacity: 1; transform: translateY(0); }
//         }
//         @keyframes pulse {
//           0%, 100% { transform: scale(1); }
//           50% { transform: scale(1.05); }
//         }
//         .fade-in {
//           animation: fadeIn 0.6s ease-out;
//         }
//         .product-card {
//           transition: all 0.3s ease;
//           border: 1px solid #e5e7eb;
//         }
//         .product-card:hover {
//           transform: translateY(-4px);
//           box-shadow: 0 8px 25px rgba(0,0,0,0.15);
//           border-color: #2563eb;
//         }
//         .discount-badge {
//           background: linear-gradient(135deg, #16a34a, #15803d);
//           animation: pulse 2s infinite;
//         }
//         .price-strike {
//           position: relative;
//         }
//         .price-strike::after {
//           content: '';
//           position: absolute;
//           left: 0;
//           top: 50%;
//           width: 100%;
//           height: 1px;
//           background: #ef4444;
//         }
//         .wishlist-btn {
//           transition: all 0.3s ease;
//         }
//         .wishlist-btn:hover {
//           transform: scale(1.1);
//         }
//         .wishlist-btn.active {
//           color: #ef4444;
//           transform: scale(1.1);
//         }
//         .notification-toast {
//           position: fixed;
//           top: 20px;
//           right: 20px;
//           z-index: 1000;
//           transform: translateX(400px);
//           transition: transform 0.3s ease;
//         }
//         .notification-toast.show {
//           transform: translateX(0);
//         }
//       `}</style>

//       {/* ✅ Theme wrapper */}
//       <div className={`${isLifestyle ? "bg-black text-white" : "bg-gray-50 text-gray-900"} min-h-screen`}>
//         {/* Header */}
//         <div className={`${isLifestyle ? "bg-gray-900" : "bg-white"} shadow-md`}>
//           <div className="max-w-7xl mx-auto px-4 py-3">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center space-x-4">
//                 {/* ✅ Updated Back Button */}
//                 <button
//                   onClick={handleBack}
//                   className={`flex items-center ${isLifestyle ? "text-gray-300 hover:text-white" : "text-orange-700 hover:text-orange-800"} font-medium`}
//                 >
//                   <svg
//                     className="w-5 h-5 mr-2"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M15 19l-7-7 7-7"
//                     ></path>
//                   </svg>
//                   Back
//                 </button>

//                 <div>
//                   <h1 className="text-xl font-semibold">
//                     {categoryNames[currentCategory] || 'Unknown Category'}
//                   </h1>
//                   <p className="text-sm">
//                     Showing <span id="product-count">1-{displayedProducts.length}</span> of{' '}
//                     {products[currentCategory]?.length || 0} results
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Product Grid */}
//         <div className="max-w-7xl mx-auto px-4 py-6">
//           <div>
//             side
//           </div>
//           <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
//             {displayedProducts.length === 0 ? (
//               <p className="text-center col-span-full">
//                 No products available in this category.
//               </p>
//             ) : (
//               displayedProducts.map((product, index) => (
//                 <div
//                   key={product.id}
//                   className={`relative product-card rounded-2xl shadow-md hover:shadow-2xl cursor-pointer transition-all duration-300 border fade-in ${isLifestyle ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100"}`}
//                   style={{ animationDelay: `${index * 0.1}s` }}
//                 >
//                   {/* Wishlist Button */}
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       toggleWishlist(product.id);
//                     }}
//                     className={`wishlist-btn absolute top-3 right-3 z-10 p-2 rounded-full shadow-md transition ${wishlist.includes(product.id) ? 'active' : ''} ${isLifestyle ? "bg-gray-700 text-white" : "bg-white text-black"}`}
//                   >
//                     <span className="text-lg">
//                       {wishlist.includes(product.id) ? '❤️' : '🤍'}
//                     </span>
//                   </button>

//                   {/* Discount Badge */}
//                   {(product.discount || 0) > 0 && (
//                     <span className="discount-badge absolute top-3 left-3 text-white text-xs font-semibold px-2 py-1 rounded-md shadow-md">
//                       {product.discount}% OFF
//                     </span>
//                   )}

//                   {/* Product Image / Emoji */}
//                   <div
//                     onClick={() => handleProductClick(product)}
//                     className="flex justify-center items-center relative h-48 mb-4 text-7xl group-hover:scale-110 transition-transform"
//                   >
//                     {product.image ? (
//                       <img
//                         src={product.image}
//                         alt={product.name}
//                         className="absolute inset-0 max-h-full max-w-full object-cover rounded-t-2xl"
//                       />
//                     ) : (
//                       product.emoji || '🛒'
//                     )}
//                   </div>

//                   {/* Details */}
//                   <div
//                     onClick={() => handleProductClick(product)}
//                     className="px-5 pb-5"
//                   >
//                     <h3 className="text-lg font-semibold mb-1 truncate">
//                       {product.name || 'Unnamed Product'}
//                     </h3>
//                     <div className="flex items-center gap-2 mb-2">
//                       <span className="text-[#c94f02] font-bold text-xl">
//                         ${(product.price || 0).toLocaleString()}
//                       </span>
//                       {(product.oldPrice || 0) > (product.price || 0) && (
//                         <span className="price-strike text-sm">
//                           ${(product.oldPrice || 0).toLocaleString()}
//                         </span>
//                       )}
//                     </div>
//                     <p className="text-sm h-10 overflow-hidden">
//                       {product.description || 'High-quality product for your needs'}
//                     </p>
//                   </div>

//                   {/* Add to Cart */}
//                   <div className="px-5 pb-4">
//                     <button
//                       onClick={() => handleProductClick(product)}
//                       className={`w-full py-2 rounded-lg shadow-md transition font-semibold cursor-pointer ${isLifestyle ? "bg-gray-600 hover:bg-gray-500 text-white" : "bg-orange-500 hover:bg-orange-600 text-white"}`}
//                     >
//                       Details
//                     </button>
//                   </div>
//                 </div>
//               ))
//             )}
//           </div>
//         </div>

//         {/* Notification Toast */}
//         <div
//           className={`notification-toast ${isLifestyle ? "bg-gray-700" : "bg-green-500"} text-white px-6 py-3 rounded-lg shadow-lg ${notification.show ? 'show' : ''}`}
//         >
//           <div className="flex items-center space-x-2">
//             <svg
//               className="w-5 h-5"
//               fill="none"
//               stroke="currentColor"
//               viewBox="0 0 24 24"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M5 13l4 4L19 7"
//               ></path>
//             </svg>
//             <span>{notification.message}</span>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default ProductsPage;


// import React, { useState, useEffect } from "react";
// import products from "../data/products.js";
// import { useNavigate, useParams, useLocation } from "react-router-dom";

// const ProductsPage = () => {
//   const { category } = useParams();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const currentCategory = category;

//   const categoryNames = {
//     "home-garden": "Home & Garden",
//     "personal-care": "Personal Care",
//     kitchen: "Kitchen",
//     clothing: "Clothing",
//   };

//   // ✅ Detect if came from lifestyle
//   const isLifestyle = location.state?.from === "/lifestyle";

//   // State management
//   const [wishlist, setWishlist] = useState([]);
//   const [notification, setNotification] = useState({ message: "", show: false });
//   const [allProducts, setAllProducts] = useState([]);
//   const [displayedProducts, setDisplayedProducts] = useState([]);

//   // ✅ Filters
//   const [selectedSizes, setSelectedSizes] = useState([]);
//   const [priceRange, setPriceRange] = useState(5000);

//   // Initialize products with validation
//   useEffect(() => {
//     const categoryData = products[currentCategory];

//     if (Array.isArray(categoryData)) {
//       setAllProducts(categoryData);
//       setDisplayedProducts(categoryData);
//     } else if (categoryData && typeof categoryData === "object") {
//       const mergedProducts = Object.values(categoryData).flat();
//       setAllProducts(mergedProducts);
//       setDisplayedProducts(mergedProducts);
//     } else {
//       setAllProducts([]);
//       setDisplayedProducts([]);
//       showNotification(`No products found for category: ${currentCategory}`);
//     }
//   }, [currentCategory]);

//   // ✅ Apply filters whenever they change
//   useEffect(() => {
//     let filtered = allProducts;

//     // Filter by size
//     if (selectedSizes.length > 0) {
//       filtered = filtered.filter((p) => selectedSizes.includes(p.size));
//     }

//     // Filter by price
//     filtered = filtered.filter((p) => (p.price || 0) <= priceRange);

//     setDisplayedProducts(filtered);
//   }, [allProducts, selectedSizes, priceRange]);

//   // Notification handler
//   const showNotification = (message) => {
//     setNotification({ message, show: true });
//     setTimeout(() => setNotification({ message: "", show: false }), 3000);
//   };

//   // Wishlist handler
//   const toggleWishlist = (id) => {
//     setWishlist((prev) => {
//       const exists = prev.includes(id);
//       const updatedWishlist = exists
//         ? prev.filter((item) => item !== id)
//         : [...prev, id];
//       showNotification(exists ? "Removed from wishlist" : "Added to wishlist!");
//       return updatedWishlist;
//     });
//   };

//   // Navigation handler for product click
//   const handleProductClick = (product) => {
//     navigate(
//       `/${isLifestyle ? "lifestyle" : "categories"}/products/${currentCategory}/${product.id}`,
//       {
//         state: { from: location.state?.from || "/categories" }, // preserve origin
//       }
//     );
//   };

//   // ✅ Smart Back Button handler
//   const handleBack = () => {
//     if (location.state?.from === "/lifestyle") {
//       navigate("/lifestyle");
//       showNotification("Going back to lifestyle...");
//     } else {
//       navigate("/categories");
//       showNotification("Going back to categories...");
//     }
//   };

//   // ✅ Handle size filter change
//   const handleSizeChange = (size) => {
//     setSelectedSizes((prev) =>
//       prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
//     );
//   };

//   return (
//     <>
//       <style>{`
//         @keyframes fadeIn {
//           from { opacity: 0; transform: translateY(20px); }
//           to { opacity: 1; transform: translateY(0); }
//         }
//         @keyframes pulse {
//           0%, 100% { transform: scale(1); }
//           50% { transform: scale(1.05); }
//         }
//         .fade-in {
//           animation: fadeIn 0.6s ease-out both;
//         }
//         .product-card {
//           transition: all 0.3s ease;
//           border: 1px solid #e5e7eb;
//         }
//         .product-card:hover {
//           transform: translateY(-4px);
//           box-shadow: 0 8px 25px rgba(0,0,0,0.15);
//           border-color: #2563eb;
//         }
//         .discount-badge {
//           background: linear-gradient(135deg, #16a34a, #15803d);
//           animation: pulse 2s infinite;
//         }
//         .price-strike {
//           position: relative;
//         }
//         .price-strike::after {
//           content: '';
//           position: absolute;
//           left: 0;
//           top: 50%;
//           width: 100%;
//           height: 1px;
//           background: #ef4444;
//         }
//         .wishlist-btn {
//           transition: all 0.3s ease;
//         }
//         .wishlist-btn:hover {
//           transform: scale(1.1);
//         }
//         .wishlist-btn.active {
//           color: #ef4444;
//           transform: scale(1.1);
//         }
//         .notification-toast {
//           position: fixed;
//           top: 20px;
//           right: 20px;
//           z-index: 1000;
//           transform: translateX(400px);
//           transition: transform 0.3s ease;
//         }
//         .notification-toast.show {
//           transform: translateX(0);
//         }
//       `}</style>

//       {/* ✅ Theme wrapper */}
//       <div
//         className={`${
//           isLifestyle ? "bg-black text-white" : "bg-gray-50 text-gray-900"
//         } min-h-screen`}
//       >
//         {/* Header */}
//         <div className={`${isLifestyle ? "bg-gray-900" : "bg-white"} shadow-md`}>
//           <div className="max-w-7xl mx-auto px-4 py-3">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center space-x-4">
//                 {/* ✅ Updated Back Button */}
//                 <button
//                   onClick={handleBack}
//                   className={`flex items-center ${
//                     isLifestyle
//                       ? "text-gray-300 hover:text-white"
//                       : "text-orange-700 hover:text-orange-800"
//                   } font-medium`}
//                 >
//                   <svg
//                     className="w-5 h-5 mr-2"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M15 19l-7-7 7-7"
//                     ></path>
//                   </svg>
//                   Back
//                 </button>

//                 <div>
//                   <h1 className="text-xl font-semibold">
//                     {categoryNames[currentCategory] || "Unknown Category"}
//                   </h1>
//                   <p className="text-sm">
//                     Showing <span id="product-count">{displayedProducts.length}</span> of{" "}
//                     {allProducts.length} results
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Product Grid with Sidebar */}
//         <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
//           {/* Sidebar */}
//           <aside
//             className={`${
//               isLifestyle ? "bg-gray-900 text-white" : "bg-white"
//             } w-64 p-4 rounded-lg shadow-md hidden lg:block`}
//           >
//             <h2 className="text-lg font-semibold mb-4">Filters</h2>

//             {/* Size Filter */}
//             <div className="mb-6">
//               <h3 className="text-md font-medium mb-2">Size</h3>
//               <div className="flex flex-col space-y-2">
//                 {["S", "M", "L", "XL"].map((size) => (
//                   <label key={size} className="inline-flex items-center space-x-2">
//                     <input
//                       type="checkbox"
//                       checked={selectedSizes.includes(size)}
//                       onChange={() => handleSizeChange(size)}
//                       className="form-checkbox text-orange-600"
//                     />
//                     <span>{size}</span>
//                   </label>
//                 ))}
//               </div>
//             </div>

//             {/* Price Filter */}
//             <div>
//               <h3 className="text-md font-medium mb-2">Price</h3>
//               <input
//                 type="range"
//                 min="0"
//                 max="5000"
//                 step="100"
//                 value={priceRange}
//                 onChange={(e) => setPriceRange(Number(e.target.value))}
//                 className="w-full accent-orange-600"
//               />
//               <div className="flex justify-between text-sm mt-2">
//                 <span>0</span>
//                 <span>{priceRange}</span>
//               </div>
//             </div>
//           </aside>

//           {/* Products Grid */}
//           <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 flex-1">
//             {displayedProducts.length === 0 ? (
//               <p className="text-center col-span-full">
//                 No products available in this category.
//               </p>
//             ) : (
//               displayedProducts.map((product, index) => (
//                 <div
//                   key={product.id}
//                   className={`relative product-card rounded-2xl shadow-md hover:shadow-2xl cursor-pointer transition-all duration-300 border fade-in ${
//                     isLifestyle
//                       ? "bg-gray-800 border-gray-700"
//                       : "bg-white border-gray-100"
//                   }`}
//                   style={{ animationDelay: `${index * 0.1}s` }}
//                 >
//                   {/* Wishlist Button */}
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       toggleWishlist(product.id);
//                     }}
//                     className={`wishlist-btn absolute top-3 right-3 z-10 p-2 rounded-full shadow-md transition ${
//                       wishlist.includes(product.id) ? "active" : ""
//                     } ${
//                       isLifestyle ? "bg-gray-700 text-white" : "bg-white text-black"
//                     }`}
//                   >
//                     <span className="text-lg">
//                       {wishlist.includes(product.id) ? "❤️" : "🤍"}
//                     </span>
//                   </button>

//                   {/* Discount Badge */}
//                   {(product.discount || 0) > 0 && (
//                     <span className="discount-badge absolute top-3 left-3 text-white text-xs font-semibold px-2 py-1 rounded-md shadow-md">
//                       {product.discount}% OFF
//                     </span>
//                   )}

//                   {/* Product Image / Emoji */}
//                   <div
//                     onClick={() => handleProductClick(product)}
//                     className="flex justify-center items-center relative h-48 mb-4 text-7xl group-hover:scale-110 transition-transform"
//                   >
//                     {product.image ? (
//                       <img
//                         src={product.image}
//                         alt={product.name}
//                         onError={(e) => {
//                           e.target.src = "/fallback.png";
//                         }}
//                         className="absolute inset-0 max-h-full max-w-full object-cover rounded-t-2xl"
//                       />
//                     ) : (
//                       product.emoji || "🛒"
//                     )}
//                   </div>

//                   {/* Details */}
//                   <div
//                     onClick={() => handleProductClick(product)}
//                     className="px-5 pb-5"
//                   >
//                     <h3 className="text-lg font-semibold mb-1 truncate">
//                       {product.name || "Unnamed Product"}
//                     </h3>
//                     <div className="flex items-center gap-2 mb-2">
//                       <span className="text-[#c94f02] font-bold text-xl">
//                         ${(product.price || 0).toLocaleString()}
//                       </span>
//                       {(product.oldPrice || 0) > (product.price || 0) && (
//                         <span className="price-strike text-sm">
//                           ${(product.oldPrice || 0).toLocaleString()}
//                         </span>
//                       )}
//                     </div>
//                     <p className="text-sm h-10 overflow-hidden">
//                       {product.description || "High-quality product for your needs"}
//                     </p>
//                   </div>

//                   {/* Add to Cart */}
//                   <div className="px-5 pb-4">
//                     <button
//                       onClick={() => handleProductClick(product)}
//                       className={`w-full py-2 rounded-lg shadow-md transition font-semibold cursor-pointer ${
//                         isLifestyle
//                           ? "bg-gray-600 hover:bg-gray-500 text-white"
//                           : "bg-orange-500 hover:bg-orange-600 text-white"
//                       }`}
//                     >
//                       Details
//                     </button>
//                   </div>
//                 </div>
//               ))
//             )}
//           </div>
//         </div>

//         {/* Notification Toast */}
//         <div
//           className={`notification-toast ${
//             isLifestyle ? "bg-gray-700" : "bg-green-500"
//           } text-white px-6 py-3 rounded-lg shadow-lg ${
//             notification.show ? "show" : ""
//           }`}
//         >
//           <div className="flex items-center space-x-2">
//             <svg
//               className="w-5 h-5"
//               fill="none"
//               stroke="currentColor"
//               viewBox="0 0 24 24"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M5 13l4 4L19 7"
//               ></path>
//             </svg>
//             <span>{notification.message}</span>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default ProductsPage;

import { useEffect, useState } from "react";
import { api, formatPaise } from "../api.js";
import { useApi, useDebounced } from "../hooks.js";
import ProductImage from "./ProductImage.jsx";
import { useNavigate, useParams, useLocation } from "react-router-dom";

// Loads the listing for a category and search, one page at a time.
function useProductList(query) {
  const [list, setList] = useState({ query: null });
  const [request, setRequest] = useState({ query, page: 1, attempt: 0 });
  // After a new query, start at page 1 again
  const page = list.query === query && request.query === query ? request.page : 1;

  useEffect(() => {
    let live = true;
    api(`/products?${query}&page=${page}`).then(
      ({ data, meta }) => live && setList((previous) => {
        const loaded = page > 1 && previous.query === query ? previous.products : [];
        const loadedIds = new Set(loaded.map((product) => product.id));
        return { query, page, total: meta.total, products: [...loaded, ...data.filter((product) => !loadedIds.has(product.id))] };
      }),
      (error) => live && setList((previous) => ({ ...(previous.query === query && previous), query, error })),
    );
    return () => { live = false; };
  }, [query, page, request.attempt]);

  const { products = [], total = 0, page: loadedPage = 0, error } = list.query === query ? list : {};
  const load = (nextPage) => {
    setList((previous) => ({ ...previous, error: undefined }));
    setRequest((previous) => ({ query, page: nextPage, attempt: previous.attempt + 1 }));
  };
  return {
    products, total, error,
    loading: loadedPage < page && !error,
    retry: () => load(page),
    loadMore: () => load(loadedPage + 1),
  };
}

const ProductsPage = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const currentCategory = category;

  // ✅ Detect if came from lifestyle
  const isLifestyle = location.pathname.startsWith("/lifestyle/");

  // State management
  const [wishlist, setWishlist] = useState([]);
  const [notification, setNotification] = useState({ message: "", show: false });
  const [searchText, setSearchText] = useState("");
  const search = useDebounced(searchText.trim());
  const { products: allProducts, total, loading, error, retry, loadMore } = useProductList(
    String(new URLSearchParams({
      ...(currentCategory !== "all" && { category: currentCategory }),
      ...(search && { q: search }),
    }))
  );
  const { data: categories = [] } = useApi("/categories");
  const [selectedSizes, setSelectedSizes] = useState([]);
  // The slider works in whole rupees; null means "no limit"
  const maxPrice = Math.max(5000, ...allProducts.map((product) => Math.ceil(product.price_paise / 10000) * 100));
  const [priceRange, setPriceRange] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const displayedProducts = allProducts.filter((product) =>
    product.price_paise <= (priceRange ?? maxPrice) * 100
    && (!selectedSizes.length || selectedSizes.includes(product.size)));
  const categoryTitle = currentCategory === "all" ? "All products"
    : categories.flatMap((entry) => [entry, ...entry.subcategories])
      .find((entry) => entry.slug === currentCategory)?.name || "Products";

  const handleSizeChange = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  // Notification handler
  const showNotification = (message) => {
    setNotification({ message, show: true });
    setTimeout(() => setNotification({ message: "", show: false }), 3000);
  };

  // Wishlist handler
  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      const updatedWishlist = exists
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      showNotification(exists ? "Removed from wishlist" : "Added to wishlist!");
      return updatedWishlist;
    });
  };

  // Navigation handler for product click
  const handleProductClick = (product) => {
    navigate(
      `/${isLifestyle ? "lifestyle" : "categories"}/products/${currentCategory}/${product.id}`,
      {
        state: { from: location.state?.from || "/categories" }, // preserve origin
      }
    );
  };

  const handleBack = () => navigate(isLifestyle ? "/lifestyle" : "/categories");

  // Shared by the desktop sidebar and the mobile drawer
  const filters = (
    <>
      {/* Size Filter */}
      <div className="mb-6">
        <h3 className="text-md font-medium mb-2">Size</h3>
        <div className="flex flex-col space-y-2">
          {["S", "M", "L", "XL"].map((size) => (
            <label key={size} className="inline-flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedSizes.includes(size)}
                onChange={() => handleSizeChange(size)}
                className="form-checkbox text-orange-600"
              />
              <span>{size}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Filter */}
      <div>
        <h3 className="text-md font-medium mb-2">Price</h3>
        <input
          type="range"
          aria-label="Maximum price"
          min="0"
          max={maxPrice}
          step="100"
          value={priceRange ?? maxPrice}
          onChange={(e) => setPriceRange(Number(e.target.value))}
          className="w-full accent-orange-600"
        />
        <div className="flex justify-between text-sm mt-2">
          <span>0</span>
          <span>{priceRange ?? maxPrice}</span>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .fade-in {
          animation: fadeIn 0.6s ease-out both;
        }
        .product-card {
          transition: all 0.3s ease;
          border: 1px solid #e5e7eb;
        }
        .product-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.15);
          border-color: #2563eb;
        }
        .discount-badge {
          background: linear-gradient(135deg, #16a34a, #15803d);
          animation: pulse 2s infinite;
        }
        .price-strike {
          position: relative;
        }
        .price-strike::after {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          width: 100%;
          height: 1px;
          background: #ef4444;
        }
        .wishlist-btn {
          transition: all 0.3s ease;
        }
        .wishlist-btn:hover {
          transform: scale(1.1);
        }
        .wishlist-btn.active {
          color: #ef4444;
          transform: scale(1.1);
        }
        .notification-toast {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 1000;
          transform: translateX(400px);
          transition: transform 0.3s ease;
        }
        .notification-toast.show {
          transform: translateX(0);
        }
      `}</style>

      {/* ✅ Theme wrapper */}
      <div
        className={`${isLifestyle ? "bg-black text-white" : "bg-gray-50 text-gray-900"
          } min-h-screen`}
      >
        {/* Header */}
        <div className={`${isLifestyle ? "bg-gray-900" : "bg-white"} shadow-md`}>
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {/* ✅ Back Button */}
                <button
                  onClick={handleBack}
                  className={`flex items-center ${isLifestyle
                      ? "text-gray-300 hover:text-white"
                      : "text-orange-700 hover:text-orange-800"
                    } font-medium`}
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 19l-7-7 7-7"
                    ></path>
                  </svg>
                  Back
                </button>

                <div>
                  <h1 className="text-xl font-semibold">
                    {categoryTitle}
                  </h1>
                  <p className="text-sm">
                    Showing {displayedProducts.length} of {total} results
                  </p>
                  {!!categories.length && (
                    <label className="text-sm">
                      Category
                      <select className="ms-2 rounded border px-2" value={currentCategory}
                        onChange={(event) => navigate(`/${isLifestyle ? "lifestyle" : "categories"}/products/${event.target.value}`)}>
                        <option value="all">All products</option>
                        {categories.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
                      </select>
                    </label>
                  )}
                </div>
              </div>

              {/* ✅ Mobile Filter Button */}
              <button
                className="lg:hidden bg-orange-500 text-white px-4 py-2 rounded-md shadow-md"
                onClick={() => setShowFilters(true)}
              >
                Filters
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 pt-6">
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search products…"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            maxLength={100}
            className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 ${isLifestyle
              ? "bg-gray-800 border-gray-700 text-white"
              : "bg-white border-gray-300"
              }`}
          />
        </div>

        {/* Product Grid with Sidebar */}
        <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
          {/* Sidebar (desktop) */}
          <aside
            className={`${isLifestyle ? "bg-gray-900 text-white" : "bg-white"
              } w-64 p-4 rounded-lg shadow-md hidden lg:block`}
          >
            <h2 className="text-lg font-semibold mb-4">Filters</h2>

            {filters}
          </aside>

          {/* Products Grid */}
          <div className="grid content-start grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 flex-1 min-w-0">
            {!loading && !error && displayedProducts.length === 0 && (
              <p className="text-center col-span-full">
                {allProducts.length ? "No loaded products match these filters."
                  : search ? `No products match "${search}".`
                    : "No products available in this category."}
              </p>
            )}
            {displayedProducts.map((product, index) => (
                <div
                  key={product.id}
                  className={`relative product-card rounded-2xl shadow-md hover:shadow-2xl cursor-pointer transition-all duration-300 border fade-in ${isLifestyle
                      ? "bg-gray-800 border-gray-700"
                      : "bg-white border-gray-100"
                    }`}
                  style={{ animationDelay: `${(index % 24) * 0.1}s` }}
                >
                  {/* Wishlist Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    aria-label={`${wishlist.includes(product.id) ? "Remove" : "Add"} ${product.name} ${wishlist.includes(product.id) ? "from" : "to"} wishlist`}
                    className={`wishlist-btn absolute top-3 right-3 z-10 p-2 rounded-full shadow-md transition ${wishlist.includes(product.id) ? "active" : ""
                      } ${isLifestyle ? "bg-gray-700 text-white" : "bg-white text-black"
                      }`}
                  >
                    <span className="text-lg">
                      {wishlist.includes(product.id) ? "❤️" : "🤍"}
                    </span>
                  </button>

                  {/* Discount Badge */}
                  {product.discount_paise > 0 && (
                    <span className="discount-badge absolute top-3 left-3 text-white text-xs font-semibold px-2 py-1 rounded-md shadow-md">
                      {Math.round((product.discount_paise / product.list_price_paise) * 100)}% OFF
                    </span>
                  )}

                  {/* Product Image / Emoji */}
                  <div
                    onClick={() => handleProductClick(product)}
                    className="flex justify-center items-center relative h-48 mb-4 text-7xl group-hover:scale-110 transition-transform"
                  >
                    <ProductImage
                      product={product}
                      className="absolute inset-0 max-h-full max-w-full object-cover rounded-t-2xl"
                    />
                  </div>

                  {/* Details */}
                  <div
                    onClick={() => handleProductClick(product)}
                    className="px-5 pb-5"
                  >
                    <h3 className="text-lg font-semibold mb-1 truncate">
                      {product.name || "Unnamed Product"}
                    </h3>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[#c94f02] font-bold text-xl">
                        {formatPaise(product.price_paise)}
                      </span>
                      {product.discount_paise > 0 && (
                        <span className="price-strike text-sm">
                          {formatPaise(product.list_price_paise)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm h-10 overflow-hidden">
                      {product.description || "High-quality product for your needs"}
                    </p>
                  </div>

                  {/* Add to Cart */}
                  <div className="px-5 pb-4">
                    <button
                      onClick={() => handleProductClick(product)}
                      className={`w-full py-2 rounded-lg shadow-md transition font-semibold cursor-pointer ${isLifestyle
                          ? "bg-gray-600 hover:bg-gray-500 text-white"
                          : "bg-orange-500 hover:bg-orange-600 text-white"
                        }`}
                    >
                      Details
                    </button>
                  </div>
                </div>
              ))}
            {loading && <p role="status" className="text-center col-span-full">Loading products…</p>}
            {error && (
              <div role="alert" className="text-center col-span-full">
                <p className="mb-3">{error.message}</p>
                <button onClick={retry} className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold">
                  Try again
                </button>
              </div>
            )}
            {!loading && !error && allProducts.length < total && (
              <div className="text-center col-span-full">
                <button onClick={loadMore} className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold">
                  Load more
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ✅ Mobile Drawer for Filters */}
        <div
          className={`
            fixed top-0 left-0 h-full w-64 z-50 transform
            ${showFilters ? "translate-x-0" : "-translate-x-full"}
            transition-transform duration-300
            ${isLifestyle ? "bg-gray-900 text-white" : "bg-white"}
            shadow-lg
            lg:hidden
          `}
        >
          {/* Drawer Header */}
          <div className="flex justify-between items-center p-4 border-b">
            <h2 className="text-lg font-semibold">Filters</h2>
            <button aria-label="Close filters" onClick={() => setShowFilters(false)} className="text-xl font-bold">
              ✕
            </button>
          </div>

          {/* Drawer Content (same filters as sidebar) */}
          <div className="p-4">
            {filters}
          </div>
        </div>

        {/* Notification Toast */}
        <div
          className={`notification-toast ${isLifestyle ? "bg-gray-700" : "bg-green-500"
            } text-white px-6 py-3 rounded-lg shadow-lg ${notification.show ? "show" : ""
            }`}
        >
          <div className="flex items-center space-x-2">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              ></path>
            </svg>
            <span>{notification.message}</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductsPage;
