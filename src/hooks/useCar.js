import { useEffect, useState } from "react";
import { subscribeToCar } from "../firebase/cars";

export default function useCar(carId) {
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!carId) {
      setCar(null);
      setLoading(false);
      setError("Car not found.");
      return undefined;
    }

    setLoading(true);

    const unsubscribe = subscribeToCar(
      carId,
      (nextCar) => {
        setCar(nextCar);
        setError(nextCar ? "" : "Car not found.");
        setLoading(false);
      },
      (loadError) => {
        console.error("Failed to subscribe to car:", loadError);
        setCar(null);
        setError("We could not load this car right now.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [carId]);

  return { car, loading, error };
}