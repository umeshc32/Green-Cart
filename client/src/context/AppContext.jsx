import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dummyProducts } from "../assets/assets";
import toast from "react-hot-toast";
import axios from "axios";

axios.defaults.withCredentials = true;
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

export const AppContext = createContext();

export const AppContextProvider = ({ children }) => {

  const currency = import.meta.env.VITE_CURRENCY;

  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSeller, setIsSeller] = useState(false);
  const [showUserLogin, setShowUserLogin] = useState(false);

  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [searchQuery, setSearchQuery] = useState({});

  //  Fetch all products from backend
  const fetchProducts = async () => {
    setProducts(dummyProducts)
  }

  // Add Product to cart
  const addToCart = (itemId) => {
    let cartData = structuredClone(cartItems);

    if (cartData[itemId]) {
      cartData[itemId] += 1;   // Increment quantity if already in cart
    } else {
      cartData[itemId] = 1;    // Add new item to cart with quantity 1
    }
    setCartItems(cartData);    // Update cart state
    toast.success("Added to cart");
  }

  // update cart item quantity
  const updateCartItem = (itemId, quantity) => {
    let cartData = structuredClone(cartItems);
    cartData[itemId] = quantity;   // update quantity in cart list
    setCartItems(cartData);
    toast.success("Cart updated");
  }

  // Remove item from cart
  const removeCartItem = (itemId) => {
    let cartData = structuredClone(cartItems);
    if (cartData[itemId]) {             // Check if item exists in cart
      cartData[itemId] -= 1;            // Decrement quantity
      if (cartData[itemId] === 0) {     // If quantity is 0, remove item from cart
        delete cartData[itemId];        
      }

    }
    toast.success("Removed from cart");
    setCartItems(cartData);
  }


  // Get Cart item Count
  const getCartCount = () => {
    let totalCount = 0;  
     for(const item in cartItems){
      totalCount += cartItems[item];
     }
     return totalCount;
  }

  //Get Cart total Amount
// Get Cart total Amount
const getCartAmount = () => {
  let totalAmount = 0;
  for (const itemId in cartItems) {
    const itemInfo = products.find((product) => product._id === itemId);
    if (itemInfo && cartItems[itemId] > 0) {
      totalAmount += cartItems[itemId] * itemInfo.offerPrice;
    }
  }
  return Math.floor(totalAmount * 100) / 100;
};



    useEffect(() => {
      fetchProducts();   
    }, []);




    const value = { navigate, user, setUser, isSeller, setIsSeller, showUserLogin, setShowUserLogin, products, currency, addToCart, updateCartItem, removeCartItem, cartItems, searchQuery, setSearchQuery,
      getCartAmount, getCartCount, axios
     };

    return (
      <AppContext.Provider value={value}>
        {children}
      </AppContext.Provider>
    );
  };

  export const useAppContext = () => {
    return useContext(AppContext);
  };
