import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const baseFirebaseConfig = {
  apiKey: "AIzaSyC7yodFU63w-BNXu2vURGxdkJo-R6FGbWs",
  authDomain: "gimelli-car-client-2.firebaseapp.com",
  projectId: "gimelli-car-client-2",
  storageBucket: "gimelli-car-client-2.firebasestorage.app",
  messagingSenderId: "396741415164",
  appId: "1:396741415164:web:7c13eaba4ed9a08f520779",
};

export const firebaseConfig = {
  ...baseFirebaseConfig,
  databaseURL: `https://${baseFirebaseConfig.projectId}-default-rtdb.firebaseio.com`,
};

export const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);