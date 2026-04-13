import { onValue, push, ref, remove, set } from "firebase/database";
import { database } from "./firebase";

function normalizePrice(value) {
  const parsed = Number.parseFloat(String(value ?? "0").replace(/[^0-9.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeText(value, fallback = "") {
  return String(value ?? fallback).trim();
}

function normalizeCar(id, car) {
  return {
    id,
    title: normalizeText(car?.title || car?.name, "Untitled car"),
    price: normalizePrice(car?.price),
    imageUrl: normalizeText(
      car?.imageUrl,
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1400&q=80"
    ),
    description: normalizeText(car?.description, "No description available yet."),
    createdAt: Number(car?.createdAt) || 0,
    updatedAt: Number(car?.updatedAt) || 0,
  };
}

export function subscribeToCars(onSuccess, onError) {
  const carsRef = ref(database, "cars");

  return onValue(
    carsRef,
    (snapshot) => {
      const cars = [];

      snapshot.forEach((childSnapshot) => {
        cars.push(normalizeCar(childSnapshot.key, childSnapshot.val()));
      });

      cars.sort((left, right) => {
        if (right.createdAt !== left.createdAt) {
          return right.createdAt - left.createdAt;
        }

        return left.title.localeCompare(right.title);
      });

      onSuccess(cars);
    },
    onError
  );
}

export function subscribeToCar(carId, onSuccess, onError) {
  const carRef = ref(database, `cars/${carId}`);

  return onValue(
    carRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onSuccess(null);
        return;
      }

      onSuccess(normalizeCar(snapshot.key, snapshot.val()));
    },
    onError
  );
}

export async function addCar(carInput) {
  const carsRef = ref(database, "cars");
  const newCarRef = push(carsRef);
  const now = Date.now();

  const payload = {
    title: normalizeText(carInput.title),
    price: normalizePrice(carInput.price),
    imageUrl: normalizeText(carInput.imageUrl),
    description: normalizeText(carInput.description),
    createdAt: now,
    updatedAt: now,
  };

  await set(newCarRef, payload);

  return newCarRef.key;
}

export async function deleteCar(carId) {
  if (!carId) {
    throw new Error("A car id is required to delete a car.");
  }

  await remove(ref(database, `cars/${carId}`));
}
