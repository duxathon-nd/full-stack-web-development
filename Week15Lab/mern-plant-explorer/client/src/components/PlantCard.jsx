import { Link } from "react-router-dom";

export default function PlantCard({ plant }) {
  return (
    <article className="plant-card">
      <div className="plant-image">
        {plant.imageUrl
          ? <img src={plant.imageUrl} alt={plant.commonName} loading="lazy"
              onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.parentElement.classList.add("image-fallback"); }} />
          : <div className="image-fallback">🌿</div>}
        <span className="category-pill">{plant.category}</span>
      </div>
      <div className="plant-content">
        <h3><Link to={`/plants/${plant._id}`}>{plant.commonName}</Link></h3>
        <p className="scientific">{plant.scientificName}</p>
        <p className="description">{plant.description}</p>
        <div className="traits">
          <span>☀️ {plant.sunlight}</span>
          <span>💧 {plant.moisture}</span>
        </div>
      </div>
    </article>
  );
}
