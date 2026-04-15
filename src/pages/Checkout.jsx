import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import toast from "react-hot-toast";

export const Checkout = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
    zipCode: ""
  });

  if (cartItems.length === 0) {
    navigate("/cart");
    return null;
  }

  // Load Razorpay script dynamically
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const initPayment = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error("Please login to complete purchase");
      navigate("/auth", { state: { from: { pathname: "/checkout" } } });
      return;
    }

    if (!window.Razorpay) {
      toast.error("Razorpay SDK failed to load. Are you online?");
      return;
    }

    setLoading(true);

    const amountInCents = Math.round((cartTotal + cartTotal * 0.05) * 100);

    const options = {
      key: "rzp_test_S81qGkN4miqepM", 
      amount: amountInCents, // Amount is in currency subunits. Default currency is INR, but we'll use USD/INR appropriately.
      currency: "INR", // Dummy will use INR for Razorpay standard test
      name: "NexusCart",
      description: "Complete your dummy test order",
      image: "https://your-logo-url.com/logo.png",
      handler: async function (response) {
        // Payment successful (dummy callback)
        try {
          const orderData = {
            userId: currentUser.uid,
            items: cartItems,
            totalAmount: cartTotal + (cartTotal * 0.05),
            shippingDetails: {
              name: formData.name,
              address: formData.address,
              city: formData.city,
              zipCode: formData.zipCode
            },
            paymentId: response.razorpay_payment_id,
            status: "Processing",
            createdAt: serverTimestamp()
          };

          await addDoc(collection(db, "orders"), orderData);
          
          clearCart();
          toast.success("Payment successful! Order placed.");
          navigate("/orders");
        } catch (error) {
          console.error("Error creating order:", error);
          toast.error("Payment verified, but failed to place order. Contact Support.");
        } finally {
          setLoading(false);
        }
      },
      prefill: {
        name: formData.name,
        email: currentUser?.email || "",
      },
      theme: {
        color: "#2563EB",
      },
      modal: {
        ondismiss: function() {
          setLoading(false);
          toast.error("Payment modal cancelled");
        }
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (response){
        toast.error(response.error.description || "Payment Failed");
        setLoading(false);
    });
    rzp.open();
  };

  const total = (cartTotal + (cartTotal * 0.05)).toFixed(2);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Checkout</h1>
      
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
        <form onSubmit={initPayment} className="space-y-8">
          
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Shipping Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input required type="text" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <input required type="text" name="city" value={formData.city} onChange={handleChange} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                <input required type="text" name="zipCode" value={formData.zipCode} onChange={handleChange} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition" />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
            <div className="text-xl text-gray-900">
              Total to pay: <span className="font-extrabold text-blue-600">${total}</span>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="px-8 py-4 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-blue-600/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Opening Gateway..." : `Pay $${total}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
