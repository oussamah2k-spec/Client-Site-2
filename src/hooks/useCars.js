import { useEffect, useState } from "react";
import { subscribeToCars } from "../firebase/cars";

export default function useCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);

    const unsubscribe = subscribeToCars(
      (nextCars) => {
        setCars(nextCars);
        setError("");
        setLoading(false);
      },
      (loadError) => {
        console.error("Failed to subscribe to cars:", loadError);
        setCars([]);
        setError("We could not load the fleet right now.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return { cars, loading, error };
}