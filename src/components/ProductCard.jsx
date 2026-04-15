import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

export const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
    toast.success("Added to cart!");
  };

  return (
    <Link to={`/product/${product.id}`} className="group relative block bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
      <div className="aspect-square w-full overflow-hidden bg-gray-50 flex items-center justify-center p-6">
        <img
          src={product.image || "https://via.placeholder.com/400"}
          alt={product.title}
          className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      
      <div className="p-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate">{product.title}</h3>
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{product.description}</p>
        
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-gray-900">${product.price?.toFixed(2)}</span>
          <button
            onClick={handleAddToCart}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors duration-300"
            aria-label="Add to cart"
          >
            <ShoppingCart size={20} />
          </button>
        </div>
      </div>
    </Link>
  );
};
