import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loadingCart, setLoadingCart] = useState(true);
  const { currentUser } = useAuth();

  // Load cart from Firestore when user changes
  useEffect(() => {
    const loadCart = async () => {
      if (currentUser) {
        try {
          const cartDocRef = doc(db, "cart", currentUser.uid);
          const cartDoc = await getDoc(cartDocRef);
          if (cartDoc.exists()) {
            setCartItems(cartDoc.data().items || []);
          } else {
            setCartItems([]);
          }
        } catch (error) {
          console.error("Error loading cart:", error);
        }
      } else {
        // If not logged in, clear cart or load from local storage
        const localCart = localStorage.getItem("localCart");
        if (localCart) {
          setCartItems(JSON.parse(localCart));
        } else {
          setCartItems([]);
        }
      }
      setLoadingCart(false);
    };
    loadCart();
  }, [currentUser]);

  // Sync cart to DB or local storage on change
  useEffect(() => {
    if (loadingCart) return;

    if (currentUser) {
      setDoc(doc(db, "cart", currentUser.uid), { items: cartItems }).catch(console.error);
    } else {
      localStorage.setItem("localCart", JSON.stringify(cartItems));
    }
  }, [cartItems, currentUser, loadingCart]);

  const addToCart = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, amount) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === productId) {
        const newQuantity = Math.max(1, item.quantity + amount);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      clearCart,
      cartTotal,
      cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
};
