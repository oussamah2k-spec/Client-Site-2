import { useState } from "react";
import { addCar } from "../firebase/cars";

const initialState = {
  title: "",
  price: "",
  imageUrl: "",
  description: "",
};

export default function AdminCarForm() {
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim() || !form.price.trim() || !form.imageUrl.trim() || !form.description.trim()) {
      setError("Please complete all fields before saving a car.");
      setMessage("");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await addCar(form);
      setForm(initialState);
      setMessage("Car saved successfully. The fleet updated in real time.");
    } catch (submitError) {
      console.error("Failed to add car:", submitError);
      setError("We could not save the car. Please check Firebase configuration and database rules.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="admin-form-card glass-panel">
      <div className="admin-panel-heading">
        <p className="section-eyebrow">Admin</p>
        <h2>Add a new car</h2>
        <p>New listings are pushed straight to Firebase Realtime Database.</p>
      </div>

      <form className="admin-form-grid" onSubmit={handleSubmit}>
        <label>
          <span>Title</span>
          <input name="title" value={form.title} onChange={handleChange} placeholder="Mercedes C-Class" />
        </label>

        <label>
          <span>Price per day</span>
          <input name="price" value={form.price} onChange={handleChange} placeholder="120" inputMode="decimal" />
        </label>

        <label className="admin-form-span-2">
          <span>Image URL</span>
          <input name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." />
        </label>

        <label className="admin-form-span-2">
          <span>Description</span>
          <textarea name="description" value={form.description} onChange={handleChange} rows="5" placeholder="Describe the car, its comfort, and why clients should book it." />
        </label>

        <button className="button-primary admin-submit-button" type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save car"}
        </button>
      </form>

      {message ? <p className="admin-success-message">{message}</p> : null}
      {error ? <p className="admin-error-message">{error}</p> : null}
    </section>
  );
}