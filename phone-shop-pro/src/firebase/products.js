import { db } from './config';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';

// Fetch all products from the Firestore
export const fetchProducts = async () => {
  const productsCollection = collection(db, 'products');
  const productSnapshot = await getDocs(productsCollection);
  const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  return productList;
};

// Update a product's details in Firestore
export const updateProduct = async (productId, updatedData) => {
  const productRef = doc(db, 'products', productId);
  await updateDoc(productRef, updatedData);
};

// Additional functions can be added here as needed for product management.