import { useState } from "react";

const API_KEY = "YOUR_API_KEY";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);

  const searchWeather = async () => {
    if (!city) return;

    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    const data = await res.json();

    const res2 = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
    );
    const data2 = await res2.json();

    setWeather(data);
    setForecast(data2);
  };

  return (
    <div>
      {/* SEARCH (UI خودت) */}
      <div id="search">
        <img
          src="/img/location.png"
          alt="location"
          id="location"
          onClick={() => navigator.geolocation.getCurrentPosition(async (pos) => {
            const { latitude, longitude } = pos.coords;

            const res = await fetch(
              `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
            );

            const data = await res.json();
            setWeather(data);
          })}
        />

        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city name"
        />

        <button onClick={searchWeather}>search</button>
      </div>

      {/* WEATHER (UI خودت) */}
      {weather && (
        <div id="weather">
          <h1>
            {weather.name}, {weather.sys?.country}
          </h1>

          <div id="main">
            <img
              alt="weather icon"
              src={`https://openweathermap.org/img/w/${weather.weather[0].icon}.png`}
            />
            <span>{weather.weather[0].main}</span>
            <p>{Math.round(weather.main.temp)}°C</p>
          </div>

          <div id="info">
            <p>
              Humidity: <span>{weather.main.humidity}%</span>
            </p>
            <p>
              Wind speed: <span>{weather.wind.speed} m/s</span>
            </p>
          </div>
        </div>
      )}

      {/* FORECAST (UI خودت ساده نگه داشتیم) */}
      {forecast && (
        <div id="forecast">
          {forecast.list
            .filter((i) => i.dt_txt.includes("12:00:00"))
            .map((i, idx) => (
              <div key={idx}>
                <h3>
                  {new Date(i.dt * 1000).toLocaleDateString()}
                </h3>

                <img
                  alt="weather icon"
                  src={`https://openweathermap.org/img/w/${i.weather[0].icon}.png`}
                />

                <p>{Math.round(i.main.temp)}°C</p>
                <span>{i.weather[0].main}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}