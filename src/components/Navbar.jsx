import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, User, LogOut, Package, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

export const Navbar = () => {
  const { currentUser, userData, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Failed to logout");
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <Package className="w-8 h-8 text-blue-600" />
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                NexusCart
              </span>
            </Link>
          </div>
          
          <div className="hidden md:flex flex-1 justify-center px-8">
            <div className="flex space-x-8">
              <Link to="/" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">Home</Link>
              <Link to="/shop" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">Shop</Link>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <Link to="/cart" className="relative text-gray-600 hover:text-blue-600 transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            {currentUser ? (
              <div className="flex items-center space-x-4">
                <Link to="/orders" className="text-gray-600 hover:text-blue-600 hidden sm:block">
                  Orders
                </Link>
                {userData?.role === 'admin' && (
                  <Link to="/admin" className="text-gray-600 hover:text-blue-600 flex items-center gap-1">
                    <ShieldCheck className="w-5 h-5" />
                    <span className="hidden sm:block">Admin</span>
                  </Link>
                )}
                <button 
                  onClick={handleLogout}
                  className="text-gray-600 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <Link to="/auth" className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors">
                <User className="w-6 h-6" />
                <span className="hidden sm:block font-medium">Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
