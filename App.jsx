import React, { useEffect, useMemo, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:10000';

export default function App() {
  const [properties, setProperties] = useState([]);
  const [location, setLocation] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [loading, setLoading] = useState(true);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (verifiedOnly) params.set('verified', 'true');
    return params.toString();
  }, [location, verifiedOnly]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/properties?${query}`);
      const data = await response.json();
      setProperties(data);
      setLoading(false);
    }
    load().catch(() => setLoading(false));
  }, [query]);

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">RentConnect NG</p>
          <h1>Verified apartment rentals in Lagos</h1>
          <p className="subtext">Search real listings, book inspections, and reduce rental scams.</p>
        </div>
      </header>

      <section className="controls">
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Search Lekki, Yaba, Ikeja..."
        />
        <label>
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
          />
          Verified only
        </label>
      </section>

      <section className="grid">
        {loading ? (
          <p>Loading listings...</p>
        ) : properties.length === 0 ? (
          <p>No listings found yet.</p>
        ) : (
          properties.map((property) => (
            <article className="card" key={property.id}>
              <div className="placeholder">Apartment</div>
              <div className="cardBody">
                <div className="topRow">
                  <h3>{property.title}</h3>
                  {property.verified && <span className="badge">Verified</span>}
                </div>
                <p className="price">₦{Number(property.price_ngn).toLocaleString('en-NG')}/year</p>
                <p>{property.location_area}</p>
                <p>{property.bedrooms} bed • {property.bathrooms} bath</p>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
