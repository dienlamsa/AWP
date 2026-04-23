import { useEffect, useState } from "react";
import { CartContext } from "./CartContext";
import { useAuth } from "./useAuth";
import { CartAPI } from "../services/api";

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  const fetchCart = async () => {
    try {
      const res = await CartAPI.get();
      setItems(res.data.items);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems([]);
      return;
    }
    fetchCart();
  }, [user]);

  useEffect(() => {
    const handleAuthChange = async () => {
    const token = localStorage.getItem("userToken");

    if (!token) {
        setItems([]);
        return;
    }

    setTimeout(() => {
        fetchCart();
    }, 100);
    };

    window.addEventListener("userAuthChanged", handleAuthChange);
    return () => window.removeEventListener("userAuthChanged", handleAuthChange);
  }, []);

  const addToCart = async (book, quantity = 1) => {
    try {
      const res = await CartAPI.add({
        bookId: book._id,
        quantity
      });
      setItems(res.data.items);
      return res.data;
    } catch (err) {
      console.error(err);
    }
  };

  const updateQuantity = async (bookId, quantity) => {
    try {
      const res = await CartAPI.update(bookId, { quantity });
      setItems(res.data.items);
    } catch (err) {
      console.error(err);
    }
  };

  const removeFromCart = async (bookId) => {
    try {
      const res = await CartAPI.remove(bookId);
      setItems(res.data.items);
    } catch (err) {
      console.error(err);
    }
  };

  const clearCart = async () => {
    await CartAPI.clear();
    setItems([]);
  };

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = items.reduce((s, i) => s + i.book.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      totalItems,
      totalPrice
    }}>
      {children}
    </CartContext.Provider>
  );
};