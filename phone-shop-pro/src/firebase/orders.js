import { db } from './config';
import { collection, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore';

const ordersCollection = collection(db, 'orders');

export const fetchOrders = async () => {
  const orderSnapshot = await getDocs(ordersCollection);
  const orders = orderSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  return orders;
};

export const updateOrderStatus = async (orderId, status) => {
  const orderDoc = doc(db, 'orders', orderId);
  await updateDoc(orderDoc, { status });
};

export const deleteOrderById = async (orderId) => {
  const orderDoc = doc(db, 'orders', orderId);
  await deleteDoc(orderDoc);
};