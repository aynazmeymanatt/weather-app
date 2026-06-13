export default function Forecast({ forecast }) {
  if (!forecast) return null;

  const daily = forecast.list.filter((item) =>
    item.dt_txt.includes("12:00:00")
  );

  return (
    <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
      {daily.map((item, i) => (
        <div key={i}>
          <p>{new Date(item.dt * 1000).toDateString()}</p>
          <p>{Math.round(item.main.temp)}°C</p>
          <p>{item.weather[0].main}</p>
        </div>
      ))}
    </div>
  );
}