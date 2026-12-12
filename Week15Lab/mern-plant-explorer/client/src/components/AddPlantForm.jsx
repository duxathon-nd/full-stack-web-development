import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

const API_URL = "http://localhost:5001/api/plants";

const emptyForm = {
  commonName: "",
  scientificName: "",
  category: "Perennial",
  sunlight: "Full Sun",
  moisture: "Average",
  description: "",
  imageUrl: "",
};

export default function AddPlantForm({ onAdded }) {
  const { token } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => setForm(f => ({ ...f, [key]: value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not add the plant.");
      setForm(emptyForm);
      onAdded?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="filter-panel auth-panel" aria-label="Add a plant">
      <h3>Add a plant</h3>
      <form className="add-plant-form" onSubmit={handleSubmit}>
        <label>COMMON NAME
          <input value={form.commonName} onChange={e => update("commonName", e.target.value)} required />
        </label>
        <label>SCIENTIFIC NAME
          <input value={form.scientificName} onChange={e => update("scientificName", e.target.value)} required />
        </label>
        <label>PLANT TYPE
          <select value={form.category} onChange={e => update("category", e.target.value)}>
            <option>Perennial</option><option>Tree</option><option>Grass</option><option>Fern</option>
          </select>
        </label>
        <label>SUNLIGHT
          <select value={form.sunlight} onChange={e => update("sunlight", e.target.value)}>
            <option>Full Sun</option><option>Part Shade</option><option>Shade</option>
          </select>
        </label>
        <label>MOISTURE
          <select value={form.moisture} onChange={e => update("moisture", e.target.value)}>
            <option>Dry</option><option>Average</option><option>Moist</option>
          </select>
        </label>
        <label>DESCRIPTION
          <textarea rows="3" value={form.description} onChange={e => update("description", e.target.value)} required />
        </label>
        <label>IMAGE URL (optional)
          <input value={form.imageUrl} onChange={e => update("imageUrl", e.target.value)} />
        </label>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="remove-button" type="submit" disabled={submitting}>
          {submitting ? "Adding…" : "Add plant"}
        </button>
      </form>
    </section>
  );
}