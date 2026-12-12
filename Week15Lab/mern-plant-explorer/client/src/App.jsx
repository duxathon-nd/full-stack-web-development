import { useEffect, useMemo, useState } from "react";
import PlantCard from "./components/PlantCard.jsx";
import AuthForm from "./components/AuthForm.jsx";
import AddPlantForm from "./components/AddPlantForm.jsx";
import { useAuth } from "./context/AuthContext.jsx";

const API_URL = "http://localhost:5001/api/plants";
const initialFilters = { search: "", category: "", sunlight: "", moisture: "", sort: "name-asc" };

export default function App() {
  const { user, logout } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [filters, setFilters] = useState(initialFilters);
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
    return params.toString();
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    const loadPlants = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}?${queryString}`, { signal: controller.signal });
        if (!response.ok) throw new Error("The plant list could not be loaded. Please try again.");
        const data = await response.json();
        setPlants(data.plants);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message || "Unable to connect to the server.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    loadPlants();
    return () => controller.abort();
  }, [queryString, reloadKey]);

  const update = (key, value) => setFilters(current => ({ ...current, [key]: value }));
  const clearFilters = () => setFilters(initialFilters);
  const activeCount = Object.entries(filters).filter(([key, value]) => key !== "sort" && value).length;

  //Favorites//
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("favorites")) || [];
    } catch {
      return [];
    }
  });
  const [showFavorites, setShowFavorites] = useState(false);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  function toggleFavorite(id) {
    setFavorites(current =>
      current.includes(id) ? current.filter(f => f !== id) : [...current, id]
    );
  }

  const visiblePlants = showFavorites
    ? plants.filter(plant => favorites.includes(plant._id))
    : plants;

  return (
    <main>
      <header className="hero">
        <nav className="topbar">
          <span className="brand-mark">✿</span><strong>FIELDNOTES</strong>
          <span className="nav-label">NATIVE PLANT LIBRARY</span>
          {user ? (
            <>
              <span>Hi, {user.name}</span>
              <button className="clear-button" onClick={logout}>Log out</button>
            </>
          ) : (
            <button className="clear-button" onClick={() => setShowAuth(s => !s)}>Log in</button>
          )}
        </nav>
        <div className="hero-copy">
          <p className="eyebrow">GROW LOCAL · SUPPORT WILDLIFE</p>
          <h1>Find the right plant<br/><em>for your place.</em></h1>
          <p className="hero-subtitle">Explore native plants and discover what thrives in your garden.</p>
          <div className="hero-stat"><strong>PLANT EXPLORER</strong><span>Search · Filter · Discover</span></div>
        </div>
        <div className="hero-decoration" aria-hidden="true">✳</div>
      </header>

      <section className="library">
        {showAuth && !user && <AuthForm onSuccess={() => setShowAuth(false)} />}

        {user && (
          <>
            <button className="clear-button" onClick={() => setShowAddForm(s => !s)}>
              {showAddForm ? "Close add plant form" : "+ Add plant"}
            </button>
            {showAddForm && (
              <AddPlantForm onAdded={() => { setShowAddForm(false); setReloadKey(k => k + 1); }} />
            )}
          </>
        )}

        <div className="section-heading">
          <div><p className="eyebrow dark">THE COLLECTION</p><h2>Explore the plants</h2></div>
          <p className="collection-note">A small starter collection of native favorites.</p>
        </div>

        <section className="filter-panel" aria-label="Plant search and filters">
          <div className="search-row">
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input value={filters.search} onChange={e => update("search", e.target.value)} placeholder="Search common name, scientific name, or description…" />
            </label>
            <label className="sort-control"><span>SORT BY</span>
              <select value={filters.sort} onChange={e => update("sort", e.target.value)}>
                <option value="name-asc">Name: A–Z</option>
                <option value="name-desc">Name: Z–A</option>
                <option value="newest">Recently added</option>
              </select>
            </label>
          </div>
          <div className="filter-row">
            <label>PLANT TYPE
              <select value={filters.category} onChange={e => update("category", e.target.value)}>
                <option value="">All types</option><option>Perennial</option><option>Tree</option><option>Grass</option><option>Fern</option>
              </select>
            </label>
            <label>SUNLIGHT
              <select value={filters.sunlight} onChange={e => update("sunlight", e.target.value)}>
                <option value="">Any sunlight</option><option>Full Sun</option><option>Part Shade</option><option>Shade</option>
              </select>
            </label>
            <label>MOISTURE
              <select value={filters.moisture} onChange={e => update("moisture", e.target.value)}>
                <option value="">Any moisture</option><option>Dry</option><option>Average</option><option>Moist</option>
              </select>
            </label>
            <button className="clear-button" onClick={clearFilters}>Reset filters ↺</button>
            <button className="clear-button" onClick={() => setShowFavorites(s => !s)}> {showFavorites ? "Showing favorites ♥" : `Favorites (${favorites.length}) ♡`} </button>
          </div>
          <div className="results-line"><span>{loading ? "Searching the collection…" : `${visiblePlants.length} ${visiblePlants.length === 1 ? "plant" : "plants"} found`}</span><span>{activeCount ? `${activeCount} filter${activeCount > 1 ? "s" : ""} active` : "Showing all plants"}</span></div>
        </section>

        {error && <div className="error-message" role="alert"><strong>Unable to load plants.</strong> {error} <button onClick={() => setReloadKey(k => k + 1)}>Try again</button></div>}
        {loading ? (
          <div className="loading-state"><div className="spinner"></div><p>Gathering the green things…</p></div>
        ) : !error && visiblePlants.length === 0 ? (
          <div className="empty-state">
            <span>☘</span>
            <h3>{showFavorites ? "No favorites yet." : "No plants match those choices."}</h3>
            <p>{showFavorites ? "Add some plants to your favorites and they'll show up here." : "Try changing a search term or clearing one of the filters."}</p>
            <button onClick={showFavorites ? () => setShowFavorites(false) : clearFilters}>
              {showFavorites ? "Show all plants" : "Clear all filters"}
            </button>
          </div>
        ) : (
          !error && (
            <div className="plant-grid">
              {visiblePlants.map(plant => (
                <div key={plant._id}>
                  <PlantCard plant={plant} />
                  <button className="clear-button" onClick={() => toggleFavorite(plant._id)}>
                    {favorites.includes(plant._id) ? "♥ Remove from Favorites" : "♡ Add to Favorites"}
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </section>
      <footer><span>FIELDNOTES / NATIVE PLANT LIBRARY</span><span>Made for curious growers.</span></footer>
    </main>
  );
}