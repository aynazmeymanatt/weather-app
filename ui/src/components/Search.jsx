import { useState } from "react";

export default function Search({ onSearch }) {
  const [city, setCity] = useState("");

  return (
    <div>
      <input
        placeholder="Enter city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />

      <button onClick={() => onSearch(city)}>
        Search
      </button>
    </div>
  );
}