import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { useCart } from "../context/CartContext";
import { Loader } from "../components/Loader";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
          toast.error("Product not found");
          navigate("/shop");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
        toast.error("Error loading product");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  if (loading) return <Loader fullScreen />;

  if (!product) return null;

  const handleAddToCart = () => {
    addToCart(product);
    toast.success("Added to cart!");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center text-gray-500 hover:text-blue-600 mb-8 transition-colors"
      >
        <ArrowLeft className="w-5 h-5 mr-2" /> Back to Shop
      </button>

      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col md:flex-row">
        <div className="md:w-1/2 bg-gray-50 flex items-center justify-center p-12">
          <img 
            src={product.image || "https://via.placeholder.com/600"} 
            alt={product.title} 
            className="w-full h-auto max-h-[500px] object-contain drop-shadow-xl"
          />
        </div>
        
        <div className="md:w-1/2 p-10 md:p-16 flex flex-col justify-center">
          <div className="uppercase tracking-widest text-sm text-blue-600 font-bold mb-4">
            {product.category || "Premium Quality"}
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
            {product.title}
          </h1>
          <p className="text-xl text-gray-500 mb-8 leading-relaxed">
            {product.description}
          </p>
          <div className="text-4xl font-bold text-gray-900 mb-10">
            ${product.price?.toFixed(2)}
          </div>
          <button 
            onClick={handleAddToCart}
            className="w-full py-5 px-8 flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-lg font-bold shadow-lg hover:shadow-blue-600/30 transition-all duration-300"
          >
            <ShoppingCart className="w-6 h-6" /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};
