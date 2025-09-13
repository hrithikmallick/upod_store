// import { useState } from "react";
// import { useNavigate, useLocation } from "react-router-dom";

// const CheckoutPage = ({ cart }) => {
//   const navigate = useNavigate();
//   const location = useLocation();

//   // detect if under lifestyle path
//   const isLifestyle = location.pathname.startsWith("/lifestyle");

//   const [formData, setFormData] = useState({
//     phone: "",
//     fullName: "",
//     email: "",
//     address: "",
//     city: "",
//     zipCode: "",
//     district: ""
//   });

//   const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

//   const handleInputChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//   };

//   const handlePlaceOrder = (e) => {
//     e.preventDefault();
//     if (
//       !formData.phone ||
//       !formData.fullName ||
//       !formData.email ||
//       !formData.address ||
//       !formData.city ||
//       !formData.zipCode ||
//       !formData.district
//     ) {
//       alert("Please fill in all fields");
//       return;
//     }
//     navigate(`/${isLifestyle ? "lifestyle" : "order-confirmation"}/order-confirmation`);
//   };

//   const goBackToProducts = () => {
//     navigate(-1);
//   };

//   return (
//     <>
//       <button
//         onClick={goBackToProducts}
//         className={`mb-1 mt-2 m-1 ${isLifestyle ? "text-gray-300 hover:text-white" : "text-orange-700 hover:text-orange-800"}`}
//       >
//         ← Back
//       </button>
//       <div
//         className={`max-w-4xl mx-auto px-4 py-2 grid lg:grid-cols-2 gap-8 
//         ${isLifestyle ? "bg-black text-white" : "bg-gray-50 text-gray-800"}`}
//       >
//         {/* Shipping Info */}
//         <div className={`rounded-xl shadow-lg p-5 ${isLifestyle ? "bg-gray-800" : "bg-white"}`}>
//           <h1 className="text-3xl font-bold mb-8">Checkout</h1>
//           <h2 className="text-2xl font-semibold mb-6">Shipping Information</h2>
//           <form onSubmit={handlePlaceOrder} className="space-y-4">
//             <div>
//               <label className="block text-sm font-medium mb-1">Phone Number</label>
//               <input
//                 type="number"
//                 name="phone"
//                 value={formData.phone}
//                 onChange={handleInputChange}
//                 className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
//                 ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
//                 required
//               />
//             </div>
//             <div>
//               <label className="block text-sm font-medium mb-1">Full Name</label>
//               <input
//                 type="text"
//                 name="fullName"
//                 value={formData.fullName}
//                 onChange={handleInputChange}
//                 className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
//                 ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
//                 required
//               />
//             </div>
//             <div>
//               <label className="block text-sm font-medium mb-1">Email</label>
//               <input
//                 type="email"
//                 name="email"
//                 value={formData.email}
//                 onChange={handleInputChange}
//                 className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
//                 ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
//                 required
//               />
//             </div>
//             <div>
//               <label className="block text-sm font-medium mb-1">Address</label>
//               <input
//                 type="text"
//                 name="address"
//                 value={formData.address}
//                 onChange={handleInputChange}
//                 className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
//                 ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
//                 required
//               />
//             </div>
//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium mb-1">City</label>
//                 <input
//                   type="text"
//                   name="city"
//                   value={formData.city}
//                   onChange={handleInputChange}
//                   className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
//                   ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
//                   required
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium mb-1">ZIP Code</label>
//                 <input
//                   type="text"
//                   name="zipCode"
//                   value={formData.zipCode}
//                   onChange={handleInputChange}
//                   className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
//                   ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
//                   required
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium mb-1">District</label>
//                 <input
//                   type="text"
//                   name="district"
//                   value={formData.district}
//                   onChange={handleInputChange}
//                   className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
//                   ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
//                   required
//                 />
//               </div>
//             </div>
//             <button
//               type="submit"
//               className="w-full bg-green-600 text-white py-3 rounded-lg text-lg font-semibold hover:bg-green-700 transform hover:scale-105 transition-all"
//             >
//               Place Order
//             </button>
//           </form>
//         </div>

//         {/* Order Summary */}
//         <div className={`rounded-xl shadow-lg p-5 ${isLifestyle ? "bg-gray-800 text-white" : "bg-white text-gray-800"}`}>
//           <h2 className="text-2xl font-semibold mb-6">Order Summary</h2>
//           <div className="mb-6">
//             {cart.map((item) => (
//               <div key={item.id} className="flex justify-between items-center mb-2">
//                 <span>
//                   {item.name} x {item.quantity}
//                 </span>
//                 <span>${(item.price * item.quantity).toFixed(2)}</span>
//               </div>
//             ))}
//           </div>
//           <div className="border-t pt-4">
//             <div className="flex justify-between items-center text-xl font-semibold mb-6">
//               <span>Total: </span>
//               <span className="text-green-600">${total.toFixed(2)}</span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default CheckoutPage;

import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const CheckoutPage = ({ cart }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // detect if under lifestyle path
  const isLifestyle = location.pathname.startsWith("/lifestyle");

  const [formData, setFormData] = useState({
    phone: "",
    fullName: "",
    email: "",
    address: "",
    city: "",
    zipCode: "",
    district: ""
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (
      !formData.phone ||
      !formData.fullName ||
      !formData.email ||
      !formData.address ||
      !formData.city ||
      !formData.zipCode ||
      !formData.district
    ) {
      alert("Please fill in all fields");
      return;
    }
    navigate(`/${isLifestyle ? "lifestyle" : "order-confirmation"}/order-confirmation`);
  };

  const goBackToProducts = () => {
    navigate(-1);
  };

  return (
    <>
      {/* Back Button */}
      <div className="px-4 sm:px-6 lg:px-8">
        <button
          onClick={goBackToProducts}
          className={`mb-3 mt-4 text-sm sm:text-base md:text-lg font-medium 
          ${isLifestyle ? "text-gray-300 hover:text-white" : "text-orange-700 hover:text-orange-800"}`}
        >
          ← Back
        </button>
      </div>

      {/* Main Container */}
      <div
        className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid gap-8 
        lg:grid-cols-2 ${isLifestyle ? "bg-black text-white" : "bg-gray-50 text-gray-800"}`}
      >
        {/* Shipping Info */}
        <div className={`rounded-xl shadow-lg p-4 sm:p-6 md:p-8 ${isLifestyle ? "bg-gray-800" : "bg-white"}`}>
          <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Checkout</h1>
          <h2 className="text-lg sm:text-2xl font-semibold mb-4 sm:mb-6">Shipping Information</h2>

          <form onSubmit={handlePlaceOrder} className="space-y-4">
            {/* Phone */}
            <div>
              <label className="block text-sm font-medium mb-1">Phone Number</label>
              <input
                type="number"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
                ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
                required
              />
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
                ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
                ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
                required
              />
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium mb-1">Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
                ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
                required
              />
            </div>

            {/* City, Zip, District */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
                  ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">ZIP Code</label>
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
                  ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">District</label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 
                ${isLifestyle ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"}`}
                required
              />
            </div>

            {/* Button */}
            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 rounded-lg text-base sm:text-lg font-semibold hover:bg-green-700 transform hover:scale-105 transition-all"
            >
              Place Order
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className={`rounded-xl shadow-lg p-4 sm:p-6 md:p-8 ${isLifestyle ? "bg-gray-800 text-white" : "bg-white text-gray-800"}`}>
          <h2 className="text-lg sm:text-2xl font-semibold mb-4 sm:mb-6">Order Summary</h2>
          <div className="mb-4 sm:mb-6">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between items-center mb-2 text-sm sm:text-base">
                <span>
                  {item.name} x {item.quantity}
                </span>
                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-4">
            <div className="flex justify-between items-center text-lg sm:text-xl font-semibold mb-4 sm:mb-6">
              <span>Total: </span>
              <span className="text-green-600">₹{total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CheckoutPage;
