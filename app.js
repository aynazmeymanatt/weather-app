console.log("app loaded");

const BASE_URL = "https://api.openweathermap.org/data/2.5";
const API_KEY = "9b493e71f4c7f4464d0f3ec9ae67be9d";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const searchInput = document.querySelector("input");
const searchButton = document.querySelector("button");
const locationIcon = document.getElementById("location");
const weatherContainer = document.getElementById("weather");
const forecastContainer = document.getElementById("forecast");

// Current Weather By City
const getCurrentWeatherByName = async (city) => {
  const url = `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`;

  const response = await fetch(url);
  const json = await response.json();

  return json;
};

const getCurrentWeatherByCoordinates = async (lat, lon) => {
  const url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

  const response = await fetch(url);
  const json = await response.json();

  return json;
};

// Forecast By City
const getForecastWeatherByName = async (city) => {
  const url = `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`;

  const response = await fetch(url);
  const json = await response.json();

  return json;
};

const getForecastWeatherByCoordinates = async (lat, lon) => {
  const url = `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

  const response = await fetch(url);
  const json = await response.json();

  return json;
};

const renderCurrentWeather = (data) => {
  const weatherJSX = `
    <h1>${data.name}, ${data.sys.country}</h1>

    <div id="main">
      <img 
        alt="weather icon"
        src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png"
      />

      <span>${data.weather[0].main}</span>

      <p>${Math.round(data.main.temp)}°C</p>
    </div>

    <div id="info">
      <p>
        Humidity:
        <span>${data.main.humidity}%</span>
      </p>

      <p>
        Wind Speed:
        <span>${data.wind.speed} m/s</span>
      </p>
    </div>
  `;

  weatherContainer.innerHTML = weatherJSX;
};

const getWeekDay = (date) => {
  return DAYS[new Date(date * 1000).getDay()];
};

const renderForecastWeather = (data) => {
  forecastContainer.innerHTML = "";

  const forecastList = data.list.filter((item) =>
    item.dt_txt.endsWith("12:00:00")
  );

  forecastList.forEach((item) => {
    const forecastJSX = `
      <div>
        <img
          alt="weather icon"
          src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png"
        />

        <h3>${getWeekDay(item.dt)}</h3>

        <p>${Math.round(item.main.temp)}°C</p>

        <span>${item.weather[0].main}</span>
      </div>
    `;

    forecastContainer.innerHTML += forecastJSX;
  });
};

const searchHandler = async () => {
  const cityName = searchInput.value.trim();

  if (!cityName) {
    alert("Please enter city name");
    return;
  }

  const currentData = await getCurrentWeatherByName(cityName);

  if (currentData.cod != 200) {
    alert(currentData.message);
    return;
  }

  renderCurrentWeather(currentData);

  const forecastData = await getForecastWeatherByName(cityName);

  if (forecastData.cod != "200" && forecastData.cod != 200) {
    alert(forecastData.message);
    return;
  }

  renderForecastWeather(forecastData);
};

const positionCallBack = async (position) => {
  const { latitude, longitude } = position.coords;

  const currentData = await getCurrentWeatherByCoordinates(
    latitude,
    longitude
  );

  if (currentData.cod != 200) {
    alert(currentData.message);
    return;
  }

  renderCurrentWeather(currentData);

  const forecastData = await getForecastWeatherByCoordinates(
    latitude,
    longitude
  );

  if (forecastData.cod != "200" && forecastData.cod != 200) {
    alert(forecastData.message);
    return;
  }

  renderForecastWeather(forecastData);
};


const errorCallBack = (error) => {
  console.log(error.message);
};

const locationHandler = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      positionCallBack,
      errorCallBack
    );
  } else {
    alert("Your browser does not support geolocation");
  }
};

searchButton.addEventListener("click", searchHandler);
locationIcon.addEventListener("click", locationHandler);