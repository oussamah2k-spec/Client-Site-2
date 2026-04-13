import { useContext, useEffect, useState } from "react";
import { CartContext } from "../contexts/CartContext";
import { fetchOrders, updateOrderStatus } from "../firebase/orders";

export const useCart = () => {
  const { cartItems, setCartItems } = useContext(CartContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        const orders = await fetchOrders();
        setCartItems(orders);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [setCartItems]);

  const confirmOrder = async (orderId) => {
    try {
      await updateOrderStatus(orderId, "confirmed");
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === orderId ? { ...item, status: "confirmed" } : item
        )
      );
    } catch (err) {
      setError(err);
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      await updateOrderStatus(orderId, "cancelled");
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === orderId ? { ...item, status: "cancelled" } : item
        )
      );
    } catch (err) {
      setError(err);
    }
  };

  return {
    cartItems,
    loading,
    error,
    confirmOrder,
    cancelOrder,
  };
};