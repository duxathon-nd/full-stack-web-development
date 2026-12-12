import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const API_URL = "http://localhost:5001/api/plants";

export default function PlantDetail() {
  const { id } = useParams();
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user, token } = useAuth();
  const navigate = useNavigate();

  async function handleRemove() {
    if (!window.confirm(`Remove ${plant.commonName}?`)) return;
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Could not remove the plant.");
      }
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/${id}`, { signal: controller.signal });
        if (response.status === 404) throw new Error("We couldn't find that plant.");
        if (!response.ok) throw new Error("The plant could not be loaded. Please try again.");
        setPlant(await response.json());
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message || "Unable to connect to the server.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [id]);

  return (
    <main>
      <section className="library">
        <Link to="/" className="back-link">← Back to all plants</Link>

        {loading && (
          <div className="loading-state"><div className="spinner"></div><p>Loading plant…</p></div>
        )}

        {error && <div className="error-message" role="alert">{error}</div>}

        {plant && (
          <article className="plant-detail">
            <div className="detail-image">
              {plant.imageUrl
                ? <img src={plant.imageUrl} alt={plant.commonName} />
                : <div className="image-fallback">🌿</div>}
            </div>
            <div className="detail-body">
              <p className="eyebrow dark">{plant.category.toUpperCase()}</p>
              <h1>{plant.commonName}</h1>
              <p className="scientific">{plant.scientificName}</p>
              <p className="detail-description">{plant.description}</p>
              {plant.longDescription && (
                <p className="detail-description">{plant.longDescription}</p>
              )}
              <div className="traits">
                <span>☀️ {plant.sunlight}</span>
                <span>💧 {plant.moisture}</span>
              </div>
              <dl className="detail-facts">
                {plant.height && (<><dt>HEIGHT</dt><dd>{plant.height}</dd></>)}
                {plant.bloomTime && (<><dt>BLOOM TIME</dt><dd>{plant.bloomTime}</dd></>)}
                {plant.wildlifeValue && (<><dt>WILDLIFE VALUE</dt><dd>{plant.wildlifeValue}</dd></>)}
                {plant.growingTips && (<><dt>GROWING TIPS</dt><dd>{plant.growingTips}</dd></>)}
              </dl>

              {user && (
                <button className="remove-button" onClick={handleRemove}>
                  Remove this plant
                </button>
              )}
            </div>
          </article>
        )}
      </section>
    </main>
  );
}