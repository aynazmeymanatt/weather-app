export default function WeatherCard({ weather }) {
  if (!weather) return null;

  return (
    <div>
      <h2>
        {weather.name}, {weather.sys.country}
      </h2>

      <p>{Math.round(weather.main.temp)}°C</p>

      <p>{weather.weather[0].main}</p>
    </div>
  );
}