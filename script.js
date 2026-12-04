// API and settings
"use strict";

const SEARCH_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const CACHE_PREFIX = "my-city-weather:v2:forecast:";
const RECENT_KEY = "my-city-weather:v1:recent";
const UNIT_KEY = "my-city-weather:v1:unit";
const EFFECTS_KEY = "my-city-weather:v1:effects";
const CACHE_LIFETIME = 30 * 60 * 1000;
const REQUEST_TIMEOUT = 15000;

const elements = {
  sky: document.documentElement,
  resetButton: document.getElementById("reset-search"),
  timeBadge: document.getElementById("time-badge"),
  insights: document.getElementById("weekly-insights"),
  meanTemperature: document.getElementById("weekly-temperature"),
  meanHumidity: document.getElementById("weekly-humidity"),
  tips: document.getElementById("weather-tips"),
  temperatureSymbol: document.getElementById("temperature-symbol"),
  humiditySymbol: document.getElementById("humidity-symbol"),
  windSymbol: document.getElementById("wind-symbol"),
  rainLayer: document.getElementById("rain-layer"),
  snowLayer: document.getElementById("snow-layer"),
  effectsToggle: document.getElementById("effects-toggle"),
  effectsLabel: document.getElementById("effects-label"),
  form: document.getElementById("search-form"),
  input: document.getElementById("city-input"),
  searchButton: document.getElementById("search-button"),
  searchButtonText: document.getElementById("search-button-text"),
  message: document.getElementById("message"),
  messageText: document.getElementById("message-text"),
  recentSection: document.getElementById("recent-section"),
  recentCities: document.getElementById("recent-cities"),
  resultsSection: document.getElementById("city-results-section"),
  results: document.getElementById("city-results"),
  resultsTitle: document.getElementById("results-title"),
  weatherSection: document.getElementById("weather-section"),
  weatherCard: document.getElementById("weather-card"),
  city: document.getElementById("weather-city"),
  location: document.getElementById("weather-location"),
  dayLabel: document.getElementById("day-label"),
  temperature: document.getElementById("current-temperature"),
  apparent: document.getElementById("apparent-temperature"),
  humidity: document.getElementById("current-humidity"),
  wind: document.getElementById("current-wind"),
  icon: document.getElementById("current-icon"),
  description: document.getElementById("current-description"),
  observationTime: document.getElementById("observation-time"),
  cacheInfo: document.getElementById("cache-info"),
  forecastSection: document.getElementById("forecast-section"),
  forecastCards: document.getElementById("forecast-cards"),
  forecastLocation: document.getElementById("forecast-location"),
  unitButtons: document.querySelectorAll("[data-unit]"),
};

const WEATHER_GROUPS = [
  { codes: [0], description: "صاف", icon: "☀️" },
  { codes: [1, 2], description: "کمی ابری", icon: "🌤️" },
  { codes: [3], description: "ابری", icon: "☁️" },
  { codes: [45, 48], description: "مه", icon: "🌫️" },
  { codes: [51, 53, 55, 56, 57], description: "نم‌نم باران", icon: "🌦️" },
  { codes: [61, 63, 65, 66, 67], description: "باران", icon: "🌧️" },
  { codes: [71, 73, 75, 77], description: "برف", icon: "❄️" },
  { codes: [80, 81, 82], description: "رگبار باران", icon: "🌧️" },
  { codes: [85, 86], description: "رگبار برف", icon: "🌨️" },
  { codes: [95, 96, 99], description: "رعد و برق", icon: "⛈️" },
];

// SVG assets (Meteocons, MIT)
const SVG_ICONS = {"claudy": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"extreme__extreme\" clip-path=\"url(#extreme__clip0_1858_8294)\"><g id=\"extreme__Sky\"><g id=\"extreme__Clouds\"><g id=\"extreme__Secondary Cloud\"><path id=\"extreme__Cloud\" fill=\"url(#extreme__paint0_linear_1858_8294)\" stroke=\"#94a3b8\" stroke-miterlimit=\"10\" d=\"M83.84 48.693c2.404-3.735 7.375-5.164 11.478-3.516 4.043 1.624 6.496 6.012 5.392 10.26l-.17.653.675-.029c3.281-.137 6.285 2.404 6.285 5.713 0 3.202-2.831 5.726-6.011 5.726H74.977c-3.21 0-6.132-2.382-6.448-5.593-.315-3.2 2.088-6.066 5.235-6.636l.491-.09-.088-.49c-.394-2.198.645-4.442 2.518-5.664 1.925-1.256 4.492-1.32 6.483-.17l.413.237z\"/><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 -3;0 0;0 -3\"/></g><g id=\"extreme__Cloud_2\"><path id=\"extreme__Cloud_3\" fill=\"url(#extreme__paint1_linear_1858_8294)\" stroke=\"#64748b\" stroke-miterlimit=\"10\" d=\"M55.262 48.475c4.86-7.864 15.035-11.095 23.553-7.532 8.506 3.56 13.323 13.06 11.088 22.022l-.161.65.669-.03c7.01-.306 13.089 5.407 13.089 12.443 0 6.811-5.728 12.472-12.523 12.472H37.954c-6.826.002-12.751-5.33-13.395-12.14-.643-6.808 4.178-13.148 10.884-14.415l.483-.092-.084-.484c-.816-4.745 1.284-9.652 5.263-12.356 3.99-2.712 9.34-2.86 13.475-.373l.423.255z\"/><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 -3;0 0\"/></g></g></g></g><defs><linearGradient id=\"extreme__paint0_linear_1858_8294\" x1=\"88\" x2=\"88\" y1=\"44\" y2=\"68\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#b0bccd\"/><stop offset=\"1\" stop-color=\"#94a3b8\"/></linearGradient><linearGradient id=\"extreme__paint1_linear_1858_8294\" x1=\"64.001\" x2=\"64.001\" y1=\"39\" y2=\"89\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#7c8ca2\"/><stop offset=\"1\" stop-color=\"#64748b\"/></linearGradient><clipPath id=\"extreme__clip0_1858_8294\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "snow": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"snow__snow\" clip-path=\"url(#snow__clip0_1858_8860)\"><g id=\"snow__Sky\"><g id=\"snow__Clouds\"><g id=\"snow__Cloud\"><path id=\"snow__Cloud_2\" fill=\"url(#snow__paint0_linear_1858_8860)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" d=\"M55.262 48.475c4.86-7.864 15.035-11.095 23.553-7.532 8.506 3.56 13.323 13.06 11.088 22.022l-.161.65.669-.03c7.01-.306 13.089 5.407 13.089 12.443 0 6.811-5.728 12.472-12.523 12.472H37.954c-6.826.002-12.751-5.33-13.395-12.14-.643-6.808 4.178-13.148 10.884-14.415l.483-.092-.084-.484c-.816-4.745 1.284-9.652 5.263-12.356 3.99-2.712 9.34-2.86 13.475-.373l.423.255z\"/></g><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 -3;0 0\"/></g></g><g id=\"snow__Precipitation\"><g id=\"snow__Snowflakes\"><path id=\"snow__Snowflake 1\" fill=\"#86c3db\" d=\"m52.578 90.366-1.205-.689a2.9 2.9 0 0 0-.002-1.353l1.207-.69a.83.83 0 0 0 .309-1.141.85.85 0 0 0-1.153-.306l-1.206.69a2.9 2.9 0 0 0-1.184-.677v-1.38A.85.85 0 0 0 48.5 84a.843.843 0 0 0-.844.82v1.38a2.96 2.96 0 0 0-1.185.674l-1.205-.689a.848.848 0 0 0-1.259.616.83.83 0 0 0 .415.832l1.204.689c-.106.445-.105.909.003 1.353l-1.207.69a.83.83 0 0 0-.415.832.83.83 0 0 0 .62.7.85.85 0 0 0 .64-.084l1.205-.69c.334.318.74.55 1.184.675v1.382a.85.85 0 0 0 .844.82.843.843 0 0 0 .844-.82v-1.383c.441-.129.847-.36 1.184-.673l1.206.69a.847.847 0 0 0 1.259-.616.83.83 0 0 0-.415-.832m-4.712-.28a1.24 1.24 0 0 1-.622-1.25 1.25 1.25 0 0 1 .93-1.048 1.27 1.27 0 0 1 1.329.445 1.25 1.25 0 0 1 .093 1.393 1.28 1.28 0 0 1-1.73.46\"><animateTransform attributeName=\"transform\" begin=\"-0.8s\" calcMode=\"spline\" dur=\"1s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 20\"/><animate attributeName=\"opacity\" begin=\"-0.8s\" dur=\"1s\" keyTimes=\"0;0.15;0.85;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path><path id=\"snow__Snowflake 2\" fill=\"#86c3db\" d=\"m67.578 90.366-1.204-.689a2.9 2.9 0 0 0-.003-1.353l1.207-.69a.83.83 0 0 0 .309-1.141.85.85 0 0 0-1.153-.306l-1.206.69a2.9 2.9 0 0 0-1.184-.677v-1.38A.85.85 0 0 0 63.5 84a.843.843 0 0 0-.844.82v1.38a2.96 2.96 0 0 0-1.185.674l-1.205-.689a.848.848 0 0 0-1.259.616.83.83 0 0 0 .415.832l1.204.689c-.106.445-.105.909.003 1.353l-1.207.69a.83.83 0 0 0-.415.832.83.83 0 0 0 .62.7.85.85 0 0 0 .64-.084l1.205-.69c.334.318.74.55 1.184.675v1.382a.85.85 0 0 0 .844.82.843.843 0 0 0 .844-.82v-1.383c.441-.129.847-.36 1.184-.673l1.206.69a.847.847 0 0 0 1.259-.616.83.83 0 0 0-.415-.832m-4.712-.28a1.24 1.24 0 0 1-.622-1.25 1.25 1.25 0 0 1 .93-1.048 1.27 1.27 0 0 1 1.329.445 1.25 1.25 0 0 1 .093 1.393 1.28 1.28 0 0 1-1.73.46\"><animateTransform attributeName=\"transform\" begin=\"-0.30000000000000004s\" calcMode=\"spline\" dur=\"1s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 20\"/><animate attributeName=\"opacity\" begin=\"-0.30000000000000004s\" dur=\"1s\" keyTimes=\"0;0.15;0.85;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path><path id=\"snow__Snowflake 3\" fill=\"#86c3db\" d=\"m82.578 90.366-1.204-.689a2.9 2.9 0 0 0-.003-1.353l1.207-.69a.83.83 0 0 0 .309-1.141.85.85 0 0 0-1.153-.306l-1.206.69a2.9 2.9 0 0 0-1.184-.677v-1.38A.85.85 0 0 0 78.5 84a.843.843 0 0 0-.844.82v1.38a2.96 2.96 0 0 0-1.185.674l-1.205-.689a.848.848 0 0 0-1.259.616.83.83 0 0 0 .415.832l1.204.689c-.106.445-.105.909.003 1.353l-1.207.69a.83.83 0 0 0-.415.832.83.83 0 0 0 .62.7.85.85 0 0 0 .64-.084l1.205-.69c.334.318.74.55 1.184.675v1.382a.85.85 0 0 0 .844.82.843.843 0 0 0 .844-.82v-1.383c.441-.129.847-.36 1.184-.673l1.206.69a.847.847 0 0 0 1.259-.616.83.83 0 0 0-.415-.832m-4.712-.28a1.24 1.24 0 0 1-.622-1.25 1.25 1.25 0 0 1 .93-1.048 1.27 1.27 0 0 1 1.329.445 1.25 1.25 0 0 1 .093 1.393 1.28 1.28 0 0 1-1.73.46\"><animateTransform attributeName=\"transform\" begin=\"-0.8s\" calcMode=\"spline\" dur=\"1s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 20\"/><animate attributeName=\"opacity\" begin=\"-0.8s\" dur=\"1s\" keyTimes=\"0;0.15;0.85;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path></g></g></g><defs><linearGradient id=\"snow__paint0_linear_1858_8860\" x1=\"64.001\" x2=\"64.001\" y1=\"39\" y2=\"89\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#e6effc\"/></linearGradient><clipPath id=\"snow__clip0_1858_8860\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "wind-beaufort-12": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"wind-beaufort-12__wind-beaufort-12\"><g id=\"wind-beaufort-12__Wind\"><path id=\"wind-beaufort-12__Wind Line 1\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"4\" d=\"M87.79 40.135c6.186-6.788 17.21-1.73 17.21 7.311C105 53.275 100.522 58 95 58H24\"><animate attributeName=\"stroke-dashoffset\" begin=\"0s\" dur=\"3s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path><path id=\"wind-beaufort-12__Wind Line 1_2\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"4\" d=\"M60.128 87.868C66.42 94.518 78 89.872 78 80.556 78 74.726 73.35 70 67.615 70H24\"><animate attributeName=\"stroke-dashoffset\" begin=\"-2.8s\" dur=\"3s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path></g><path id=\"wind-beaufort-12__12\" fill=\"#202939\" d=\"M97.334 91h-3.366v-8.01H90.8v-2.25h.54q1.386 0 2.196-.594.756-.558.99-1.818l.036-.144h2.772zm13.128 0H100.31q0-1.71.738-2.862.738-1.116 2.7-2.466l1.98-1.404q.756-.522 1.062-.99.324-.468.324-1.062 0-.774-.468-1.206-.468-.45-1.278-.45-1.836 0-1.836 2.142v.27h-3.042v-.396q0-2.214 1.296-3.456t3.672-1.242q2.268 0 3.6 1.098 1.35 1.116 1.35 3.042 0 1.242-.648 2.232-.63.99-2.034 1.89l-2.214 1.404q-.63.414-.684.702h5.634z\"/></g></svg>", "rain": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"rain__rain\" clip-path=\"url(#rain__clip0_1858_8370)\"><g id=\"rain__Sky\"><g id=\"rain__Clouds\"><g id=\"rain__Cloud\"><path id=\"rain__Cloud_2\" fill=\"url(#rain__paint0_linear_1858_8370)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" d=\"M55.262 48.475c4.86-7.864 15.035-11.095 23.553-7.532 8.506 3.56 13.323 13.06 11.088 22.022l-.161.65.669-.03c7.01-.306 13.089 5.407 13.089 12.443 0 6.811-5.728 12.472-12.523 12.472H37.954c-6.826.002-12.751-5.33-13.395-12.14-.643-6.808 4.178-13.148 10.884-14.415l.483-.092-.084-.484c-.816-4.745 1.284-9.652 5.263-12.356 3.99-2.712 9.34-2.86 13.475-.373l.423.255z\"/></g><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 -3;0 0\"/></g></g><g id=\"rain__Precipitation\"><g id=\"rain__Raindrops\"><path id=\"rain__Raindrop 1\" stroke=\"#0a5ad4\" stroke-linecap=\"round\" stroke-width=\"4\" d=\"M52 83v12\"><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"1s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 20\"/><animate attributeName=\"opacity\" begin=\"0s\" dur=\"1s\" keyTimes=\"0;0.15;0.85;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path><path id=\"rain__Raindrop 2\" stroke=\"#0a5ad4\" stroke-linecap=\"round\" stroke-width=\"4\" d=\"M64 83v12\"><animateTransform attributeName=\"transform\" begin=\"-0.6s\" calcMode=\"spline\" dur=\"1s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 20\"/><animate attributeName=\"opacity\" begin=\"-0.6s\" dur=\"1s\" keyTimes=\"0;0.15;0.85;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path><path id=\"rain__Raindrop 3\" stroke=\"#0a5ad4\" stroke-linecap=\"round\" stroke-width=\"4\" d=\"M76 83v12\"><animateTransform attributeName=\"transform\" begin=\"-0.19999999999999996s\" calcMode=\"spline\" dur=\"1s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 20\"/><animate attributeName=\"opacity\" begin=\"-0.19999999999999996s\" dur=\"1s\" keyTimes=\"0;0.15;0.85;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path></g></g></g><defs><linearGradient id=\"rain__paint0_linear_1858_8370\" x1=\"64.001\" x2=\"64.001\" y1=\"39\" y2=\"89\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#e6effc\"/></linearGradient><clipPath id=\"rain__clip0_1858_8370\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "wind-beaufort-4": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"wind-beaufort-4__wind-beaufort-4\"><g id=\"wind-beaufort-4__Wind\"><path id=\"wind-beaufort-4__Wind Line 1\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"4\" d=\"M87.79 40.135c6.186-6.788 17.21-1.73 17.21 7.311C105 53.275 100.522 58 95 58H24\"><animate attributeName=\"stroke-dashoffset\" begin=\"0s\" dur=\"5s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path><path id=\"wind-beaufort-4__Wind Line 1_2\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"4\" d=\"M60.128 87.868C66.42 94.518 78 89.872 78 80.556 78 74.726 73.35 70 67.615 70H24\"><animate attributeName=\"stroke-dashoffset\" begin=\"-4.8s\" dur=\"5s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path></g><path id=\"wind-beaufort-4__4\" fill=\"#202939\" d=\"M105.118 78.166v7.578l1.872-.036v2.538l-1.89-.054v2.826h-3.132v-2.826l-5.922.054V85.33l5.796-7.164zm-6.534 7.578h3.384v-4.068h-.054z\"/></g></svg>", "wind-alert": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"wind-alert__wind-alert\"><g id=\"wind-alert__Alert\"><path id=\"wind-alert__Exclamation\" fill=\"url(#wind-alert__paint0_linear_1868_4374)\" stroke=\"#202939\" d=\"M98.835 70.75c.962-1.667 3.368-1.667 4.33 0l12.124 21c.962 1.667-.24 3.75-2.165 3.75H88.876c-1.865 0-3.052-1.955-2.249-3.593l.084-.157z\"/><path id=\"wind-alert__ExclamationMark\" fill=\"#fff\" d=\"M101.758 86.59h-1.494l-.846-5.022v-3.384h3.168v3.384zm.846 4.41H99.4v-3.006h3.204z\"/><animate attributeName=\"opacity\" begin=\"0s\" dur=\"1s\" keyTimes=\"0;0.294;0.5;0.794;1\" repeatCount=\"indefinite\" values=\"1;1;0;0;1\"/></g><g id=\"wind-alert__Wind\"><path id=\"wind-alert__Wind Line 1\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"4\" d=\"M87.79 40.135c6.186-6.788 17.21-1.73 17.21 7.311C105 53.275 100.522 58 95 58H24\"><animate attributeName=\"stroke-dashoffset\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path><path id=\"wind-alert__Wind Line 1_2\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"4\" d=\"M60.128 87.868C66.42 94.518 78 89.872 78 80.556 78 74.726 73.35 70 67.615 70H24\"><animate attributeName=\"stroke-dashoffset\" begin=\"-5.8s\" dur=\"6s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path></g></g><defs><linearGradient id=\"wind-alert__paint0_linear_1868_4374\" x1=\"101\" x2=\"101\" y1=\"69\" y2=\"96\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#364d6e\"/><stop offset=\"1\" stop-color=\"#202939\"/></linearGradient></defs></svg>", "sun-day": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"clear-day__clear-day\"><g id=\"clear-day__Sun\"><circle id=\"clear-day__Core\" cx=\"64\" cy=\"64\" r=\"19.5\" fill=\"url(#clear-day__paint0_linear_1802_5186)\" stroke=\"#f8af18\"/><g id=\"clear-day__Rays\"><path fill=\"#f8af18\" d=\"M61 19a3 3 0 1 1 6 0v14a3 3 0 0 1-6 0zM93.699 30.059A3 3 0 1 1 97.94 34.3l-9.9 9.9a3 3 0 1 1-4.242-4.243zM109 61a3 3 0 1 1 0 6H95a3 3 0 1 1 0-6zM97.941 93.699a3 3 0 1 1-4.243 4.242l-9.899-9.9a3 3 0 1 1 4.243-4.242zM61 95a3 3 0 1 1 6 0v14a3 3 0 1 1-6 0zM39.958 83.799a3 3 0 1 1 4.243 4.243l-9.9 9.9a3 3 0 1 1-4.242-4.243zM33 61a3 3 0 1 1 0 6H19a3 3 0 0 1 0-6zM44.201 39.958a3 3 0 1 1-4.243 4.243l-9.9-9.9a3 3 0 1 1 4.243-4.242z\"/><animateTransform attributeName=\"transform\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 64.0 64.0;360 64.0 64.0\"/></g></g></g><defs><linearGradient id=\"clear-day__paint0_linear_1802_5186\" x1=\"64\" x2=\"64\" y1=\"44\" y2=\"84\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#fbbf24\"/><stop offset=\"1\" stop-color=\"#f8af18\"/></linearGradient></defs></svg>", "claud-sun-day": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"mostly-clear-day__mostly-clear-day\" clip-path=\"url(#mostly-clear-day__clip0_1858_8340)\"><g id=\"mostly-clear-day__Sky\"><g id=\"mostly-clear-day__Sun\"><circle id=\"mostly-clear-day__Core\" cx=\"50\" cy=\"62\" r=\"12.5\" fill=\"url(#mostly-clear-day__paint0_linear_1858_8340)\" stroke=\"#f8af18\"/><g id=\"mostly-clear-day__Rays\"><path fill=\"#f8af18\" d=\"M48 32a2 2 0 1 1 4 0v9.333a2 2 0 1 1-4 0zM69.799 39.373a2 2 0 1 1 2.828 2.828l-6.6 6.6a2 2 0 0 1-2.828-2.829zM80 60a2 2 0 1 1 0 4h-9.333a2 2 0 1 1 0-4zM72.627 81.799a2 2 0 1 1-2.828 2.828l-6.6-6.6a2 2 0 0 1 2.829-2.828zM48 82.667a2 2 0 1 1 4 0V92a2 2 0 1 1-4 0zM33.972 75.2a2 2 0 0 1 2.829 2.828l-6.6 6.6a2 2 0 1 1-2.828-2.829zM29.333 60a2 2 0 1 1 0 4H20a2 2 0 1 1 0-4zM36.8 45.972a2 2 0 0 1-2.828 2.829l-6.6-6.6a2 2 0 1 1 2.829-2.828z\"/><animateTransform attributeName=\"transform\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 50.0 62.0;360 50.0 62.0\"/></g></g><g id=\"mostly-clear-day__Clouds\"><g id=\"mostly-clear-day__Cloud\"><path id=\"mostly-clear-day__Cloud_2\" fill=\"url(#mostly-clear-day__paint1_linear_1858_8340)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" d=\"M58.014 59.889c3.322-5.529 10.351-7.921 16.294-5.364 5.984 2.575 9.206 9.392 7.678 15.698l-.156.647.665-.03c4.915-.22 9.005 3.93 9.005 8.82 0 4.737-3.855 8.839-8.617 8.839-12.371-.011-24.747.001-37.116.001-4.784.001-8.79-3.869-9.226-8.612-.437-4.752 2.796-9.317 7.5-10.23l.477-.094-.08-.48c-.558-3.337.853-6.826 3.625-8.764 2.735-1.911 6.422-2.019 9.26-.263l.43.265z\"/></g><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 -3;0 0\"/></g></g></g><defs><linearGradient id=\"mostly-clear-day__paint0_linear_1858_8340\" x1=\"50\" x2=\"50\" y1=\"49\" y2=\"75\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#fbbf24\"/><stop offset=\"1\" stop-color=\"#f8af18\"/></linearGradient><linearGradient id=\"mostly-clear-day__paint1_linear_1858_8340\" x1=\"64.001\" x2=\"64.001\" y1=\"53\" y2=\"89\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#e6effc\"/></linearGradient><clipPath id=\"mostly-clear-day__clip0_1858_8340\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "rain-sun-day": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"mostly-clear-day-rain__mostly-clear-day-rain\" clip-path=\"url(#mostly-clear-day-rain__clip0_1858_8388)\"><g id=\"mostly-clear-day-rain__Sky\"><g id=\"mostly-clear-day-rain__Sun\"><circle id=\"mostly-clear-day-rain__Core\" cx=\"50\" cy=\"62\" r=\"12.5\" fill=\"url(#mostly-clear-day-rain__paint0_linear_1858_8388)\" stroke=\"#f8af18\"/><g id=\"mostly-clear-day-rain__Rays\"><path fill=\"#f8af18\" d=\"M48 32a2 2 0 1 1 4 0v9.333a2 2 0 1 1-4 0zM69.799 39.373a2 2 0 1 1 2.828 2.828l-6.6 6.6a2 2 0 0 1-2.828-2.829zM80 60a2 2 0 1 1 0 4h-9.333a2 2 0 1 1 0-4zM72.627 81.799a2 2 0 1 1-2.828 2.828l-6.6-6.6a2 2 0 0 1 2.829-2.828zM48 82.667a2 2 0 1 1 4 0V92a2 2 0 1 1-4 0zM33.972 75.2a2 2 0 0 1 2.829 2.828l-6.6 6.6a2 2 0 1 1-2.828-2.829zM29.333 60a2 2 0 1 1 0 4H20a2 2 0 1 1 0-4zM36.8 45.972a2 2 0 0 1-2.828 2.829l-6.6-6.6a2 2 0 1 1 2.829-2.828z\"/><animateTransform attributeName=\"transform\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 50.0 62.0;360 50.0 62.0\"/></g></g><g id=\"mostly-clear-day-rain__Clouds\"><g id=\"mostly-clear-day-rain__Cloud\"><path id=\"mostly-clear-day-rain__Cloud_2\" fill=\"url(#mostly-clear-day-rain__paint1_linear_1858_8388)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" d=\"M58.014 59.889c3.322-5.529 10.351-7.921 16.294-5.364 5.984 2.575 9.206 9.392 7.678 15.698l-.156.647.665-.03c4.915-.22 9.005 3.93 9.005 8.82 0 4.737-3.855 8.839-8.617 8.839-12.371-.011-24.747.001-37.116.001-4.784.001-8.79-3.869-9.226-8.612-.437-4.752 2.796-9.317 7.5-10.23l.477-.094-.08-.48c-.558-3.337.853-6.826 3.625-8.764 2.735-1.911 6.422-2.019 9.26-.263l.43.265z\"/></g><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 -3;0 0\"/></g></g><g id=\"mostly-clear-day-rain__Precipitation\"><g id=\"mostly-clear-day-rain__Raindrops\"><path id=\"mostly-clear-day-rain__Raindrop 1\" stroke=\"#0a5ad4\" stroke-linecap=\"round\" stroke-width=\"4\" d=\"M52 83v12\"><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"1s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 20\"/><animate attributeName=\"opacity\" begin=\"0s\" dur=\"1s\" keyTimes=\"0;0.15;0.85;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path><path id=\"mostly-clear-day-rain__Raindrop 2\" stroke=\"#0a5ad4\" stroke-linecap=\"round\" stroke-width=\"4\" d=\"M64 83v12\"><animateTransform attributeName=\"transform\" begin=\"-0.6s\" calcMode=\"spline\" dur=\"1s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 20\"/><animate attributeName=\"opacity\" begin=\"-0.6s\" dur=\"1s\" keyTimes=\"0;0.15;0.85;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path><path id=\"mostly-clear-day-rain__Raindrop 3\" stroke=\"#0a5ad4\" stroke-linecap=\"round\" stroke-width=\"4\" d=\"M76 83v12\"><animateTransform attributeName=\"transform\" begin=\"-0.19999999999999996s\" calcMode=\"spline\" dur=\"1s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 20\"/><animate attributeName=\"opacity\" begin=\"-0.19999999999999996s\" dur=\"1s\" keyTimes=\"0;0.15;0.85;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path></g></g></g><defs><linearGradient id=\"mostly-clear-day-rain__paint0_linear_1858_8388\" x1=\"50\" x2=\"50\" y1=\"49\" y2=\"75\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#fbbf24\"/><stop offset=\"1\" stop-color=\"#f8af18\"/></linearGradient><linearGradient id=\"mostly-clear-day-rain__paint1_linear_1858_8388\" x1=\"64.001\" x2=\"64.001\" y1=\"53\" y2=\"89\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#e6effc\"/></linearGradient><clipPath id=\"mostly-clear-day-rain__clip0_1858_8388\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "rainbow-clear": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"rainbow-clear__rainbow-clear\" clip-path=\"url(#rainbow-clear__clip0_1941_12435)\"><g id=\"rainbow-clear__Sun\"><circle id=\"rainbow-clear__Core\" cx=\"36\" cy=\"54\" r=\"8.5\" fill=\"url(#rainbow-clear__paint0_linear_1941_12435)\" stroke=\"#f8af18\"/><g id=\"rainbow-clear__Rays\"><path fill=\"#f8af18\" d=\"M34.688 34.313a1.312 1.312 0 1 1 2.624 0v6.124a1.312 1.312 0 1 1-2.624 0zM48.993 39.15a1.312 1.312 0 1 1 1.856 1.857l-4.33 4.33a1.312 1.312 0 1 1-1.857-1.855zM55.688 52.688a1.312 1.312 0 1 1 0 2.624h-6.126a1.312 1.312 0 1 1 0-2.624zM50.85 66.993a1.312 1.312 0 1 1-1.857 1.856l-4.33-4.33a1.312 1.312 0 1 1 1.855-1.857zM34.688 67.563a1.312 1.312 0 1 1 2.624 0v6.124a1.312 1.312 0 1 1-2.624 0zM25.482 62.662a1.312 1.312 0 1 1 1.856 1.856l-4.331 4.331a1.312 1.312 0 1 1-1.856-1.856zM22.438 52.688a1.312 1.312 0 1 1 0 2.624h-6.125a1.312 1.312 0 1 1 0-2.624zM27.338 43.482a1.312 1.312 0 1 1-1.856 1.856l-4.331-4.331a1.312 1.312 0 1 1 1.856-1.856z\"/><animateTransform attributeName=\"transform\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 36.0 54.0;360 36.0 54.0\"/></g></g><g id=\"rainbow-clear__Rainbow\"><path id=\"rainbow-clear__Purple\" fill=\"#009bd1\" fill-rule=\"evenodd\" d=\"M64 66c9.205 0 16 6.795 16 16h4c0-11.046-8.954-20-20-20s-20 8.954-20 20h4c0-9.205 6.795-16 16-16\" clip-rule=\"evenodd\"/><path id=\"rainbow-clear__Blue\" fill=\"#6dc72f\" fill-rule=\"evenodd\" d=\"M64 62c11.046 0 20 8.954 20 20h4c0-13.255-10.745-24-24-24S40 68.745 40 82h4c0-11.046 8.954-20 20-20\" clip-rule=\"evenodd\"/><path id=\"rainbow-clear__Green\" fill=\"#ead300\" fill-rule=\"evenodd\" d=\"M64 58c13.255 0 24 10.745 24 24h4c0-15.464-12.536-28-28-28S36 66.536 36 82h4c0-13.255 10.745-24 24-24\" clip-rule=\"evenodd\"/><path id=\"rainbow-clear__Yellow\" fill=\"#ffb32a\" fill-rule=\"evenodd\" d=\"M64 54c15.464 0 28 12.536 28 28h4c0-17.673-14.327-32-32-32S32 64.327 32 82h4c0-15.464 12.536-28 28-28\" clip-rule=\"evenodd\"/><path id=\"rainbow-clear__Red\" fill=\"#ff1b02\" fill-rule=\"evenodd\" d=\"M64 50c17.673 0 32 14.327 32 32h4c0-19.882-16.118-36-36-36S28 62.118 28 82h4c0-17.673 14.327-32 32-32\" clip-rule=\"evenodd\"/></g><g id=\"rainbow-clear__Cloud\"><path id=\"rainbow-clear__Cloud_2\" fill=\"url(#rainbow-clear__paint1_linear_1941_12435)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" d=\"M85.84 64.693c2.404-3.735 7.375-5.164 11.478-3.516 4.043 1.624 6.496 6.012 5.392 10.26l-.17.653.675-.029c3.281-.137 6.285 2.404 6.285 5.713 0 3.202-2.831 5.726-6.011 5.726H76.977c-3.21 0-6.132-2.382-6.448-5.593-.315-3.2 2.088-6.066 5.235-6.636l.491-.09-.088-.49c-.394-2.198.645-4.442 2.518-5.664 1.925-1.256 4.492-1.32 6.483-.17l.413.237z\"/></g></g><defs><linearGradient id=\"rainbow-clear__paint0_linear_1941_12435\" x1=\"36\" x2=\"36\" y1=\"45\" y2=\"63\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#fbbf24\"/><stop offset=\"1\" stop-color=\"#f8af18\"/></linearGradient><linearGradient id=\"rainbow-clear__paint1_linear_1941_12435\" x1=\"90\" x2=\"90\" y1=\"60\" y2=\"84\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#e6effc\"/></linearGradient><clipPath id=\"rainbow-clear__clip0_1941_12435\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "thunderstorms": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"thunderstorms__thunderstorms\" clip-path=\"url(#thunderstorms__clip0_1858_9911)\"><g id=\"thunderstorms__Sky\"><g id=\"thunderstorms__Clouds\"><g id=\"thunderstorms__Cloud\"><path id=\"thunderstorms__Cloud_2\" fill=\"url(#thunderstorms__paint0_linear_1858_9911)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" d=\"M55.263 48.475c4.86-7.864 15.035-11.095 23.552-7.532 8.507 3.56 13.323 13.06 11.088 22.022l-.161.65.669-.03c7.01-.306 13.089 5.407 13.089 12.443 0 6.811-5.728 12.472-12.523 12.472H37.954c-6.826.002-12.751-5.33-13.395-12.14-.643-6.808 4.178-13.148 10.884-14.415l.483-.092-.084-.484c-.816-4.745 1.284-9.652 5.263-12.356 3.99-2.712 9.341-2.86 13.475-.373l.423.255z\"/></g><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 -3;0 0\"/></g></g><g id=\"thunderstorms__Lightning\"><path id=\"thunderstorms__Lightning Bolt\" fill=\"url(#thunderstorms__paint1_linear_1858_9911)\" stroke=\"#f6a823\" stroke-miterlimit=\"10\" d=\"m71.173 68.5-7.616 14.541-.384.731h11.829l-18.05 24.12 3.537-16.88.127-.603h-7.912L60.355 68.5z\"><animate attributeName=\"opacity\" begin=\"0s\" dur=\"2s\" keyTimes=\"0;0.25;0.33;0.42;0.5;0.57;0.63;0.67;1\" repeatCount=\"indefinite\" values=\"1;1;0;1;0;1;0;1;1\"/></path></g></g><defs><linearGradient id=\"thunderstorms__paint0_linear_1858_9911\" x1=\"64.001\" x2=\"64.001\" y1=\"39\" y2=\"89\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#e6effc\"/></linearGradient><linearGradient id=\"thunderstorms__paint1_linear_1858_9911\" x1=\"64.528\" x2=\"84.414\" y1=\"66.038\" y2=\"77.457\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#f7b23b\"/><stop offset=\"1\" stop-color=\"#f6a823\"/></linearGradient><clipPath id=\"thunderstorms__clip0_1858_9911\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "umbrella-wind": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"umbrella-wind__umbrella-wind\" clip-path=\"url(#umbrella-wind__clip0_1843_12125)\"><g id=\"umbrella-wind__Umbrella\"><path id=\"umbrella-wind__Umbrella Stick\" stroke=\"#71717a\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"3\" d=\"M38.148 77.125c-1.824 1.823-2.881 4.81-.665 7.028 2.217 2.216 5.205 1.159 7.028-.664l42.116-42.116\"/><g id=\"umbrella-wind__Umbrella Top\"><path id=\"umbrella-wind__Vector\" fill=\"url(#umbrella-wind__paint0_linear_1843_12125)\" stroke=\"#f1f5f9\" d=\"M86.25 42.294a44.427 44.427 0 0 1 .029 9.93c-.664 5.863-2.772 12.662-8.451 16.875-.187-.075-.375-.147-.55-.215a7 7 0 0 1-.749-.329c-.451-.238-.77-.518-.932-.941-2.805-7.329-7.975-12.441-15.21-15.21-.424-.163-.705-.482-.943-.934a7 7 0 0 1-.327-.75c-.068-.175-.14-.364-.215-.55 4.214-5.678 11.012-7.787 16.875-8.45a44.4 44.4 0 0 1 9.929.03q.287.037.48.063.028.194.063.481Z\"/><path id=\"umbrella-wind__Vector_2\" fill=\"url(#umbrella-wind__paint1_linear_1843_12125)\" stroke=\"#dc2626\" d=\"M85.206 40.691a45.413 45.413 0 0 0-9.54.036c-5.82.658-12.75 2.73-17.223 8.396-2.864-6.183-7.158-10.854-13.637-13.443-1.038-.415-1.205-1.67-.407-2.261 10.467-7.765 27.83-4.934 40.807 7.272Zm2.102 2.103c12.207 12.976 15.038 30.34 7.273 40.808-.591.796-1.846.63-2.26-.408C89.752 76.77 84.99 72.42 78.87 69.561c5.67-4.473 7.744-11.403 8.402-17.224.343-3.033.306-5.791.183-7.79a43 43 0 0 0-.147-1.753Z\"/></g><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"rotate\" values=\"-6 66.0 58.8;6 66.0 58.8;-6 66.0 58.8\"/></g><g id=\"umbrella-wind__Wind\"><path id=\"umbrella-wind__Wind Line 1\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"3\" d=\"M44.351 47.844c2.75-2.91 7.649-.742 7.649 3.133 0 2.498-1.99 4.523-4.444 4.523H16\"><animate attributeName=\"stroke-dashoffset\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path><path id=\"umbrella-wind__Wind Line 1_2\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"3\" d=\"M32.057 69.158c2.796 2.85 7.943.858 7.943-3.134 0-2.498-2.066-4.524-4.615-4.524H16\"><animate attributeName=\"stroke-dashoffset\" begin=\"-5.8s\" dur=\"6s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path></g></g><defs><linearGradient id=\"umbrella-wind__paint0_linear_1843_12125\" x1=\"86.683\" x2=\"67.591\" y1=\"41.428\" y2=\"60.52\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#f1f5f9\"/></linearGradient><linearGradient id=\"umbrella-wind__paint1_linear_1843_12125\" x1=\"86.627\" x2=\"67.535\" y1=\"41.373\" y2=\"60.464\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#ef4444\"/><stop offset=\"1\" stop-color=\"#dc2626\"/></linearGradient><clipPath id=\"umbrella-wind__clip0_1843_12125\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "wind": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"wind__wind\"><g id=\"wind__Wind\"><path id=\"wind__Wind Line 1\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"4\" d=\"M87.79 40.135c6.186-6.788 17.21-1.73 17.21 7.311C105 53.275 100.522 58 95 58H24\"><animate attributeName=\"stroke-dashoffset\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path><path id=\"wind__Wind Line 1_2\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"4\" d=\"M60.128 87.868C66.42 94.518 78 89.872 78 80.556 78 74.726 73.35 70 67.615 70H24\"><animate attributeName=\"stroke-dashoffset\" begin=\"-5.8s\" dur=\"6s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path></g></g></svg>", "umbrella-wind-alt": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"umbrella-wind-alt__umbrella-wind-alt\" clip-path=\"url(#umbrella-wind-alt__clip0_1843_12131)\"><g id=\"umbrella-wind-alt__Umbrella\" clip-path=\"url(#umbrella-wind-alt__clip1_1843_12131)\"><path id=\"umbrella-wind-alt__Umbrella Stick\" stroke=\"#71717a\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"3\" d=\"M38.148 77.125c-1.824 1.823-2.881 4.81-.665 7.028 2.217 2.216 5.205 1.159 7.029-.664l42.115-42.116\"/><g id=\"umbrella-wind-alt__Umbrella Top\"><path id=\"umbrella-wind-alt__Vector\" fill=\"url(#umbrella-wind-alt__paint0_linear_1843_12131)\" stroke=\"#f1f5f9\" d=\"M71.992 56.55a44.427 44.427 0 0 0 9.93.03c5.863-.663 12.66-2.77 16.872-8.447q-.281-.653-.546-1.319a1.63 1.63 0 0 0-.936-.916c-7.329-2.805-12.44-7.975-15.21-15.21a1.63 1.63 0 0 0-.916-.936 51 51 0 0 1-1.322-.545c-5.675 4.213-7.782 11.01-8.445 16.872a44.4 44.4 0 0 0 .03 9.929q.036.286.063.48.194.027.48.062Z\"/><path id=\"umbrella-wind-alt__Vector_2\" fill=\"url(#umbrella-wind-alt__paint1_linear_1843_12131)\" stroke=\"#dc2626\" d=\"M70.39 55.507a45.424 45.424 0 0 1 .036-9.54c.657-5.82 2.73-12.748 8.394-17.222-5.63-2.58-10.534-6.298-13.027-12.598l-.415-1.04c-.414-1.037-1.67-1.204-2.26-.407-7.765 10.468-4.934 27.831 7.271 40.807Zm2.102 2.103c12.976 12.206 30.34 15.038 40.808 7.272.797-.59.63-1.846-.407-2.26l-1.04-.415-.006-.002c-6.204-2.569-9.969-7.364-12.589-13.032-4.474 5.668-11.402 7.743-17.223 8.4a45.4 45.4 0 0 1-7.789.183 42 42 0 0 1-1.754-.146Z\"/></g><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"rotate\" values=\"-6 75.4 49.4;6 75.4 49.4;-6 75.4 49.4\"/></g><g id=\"umbrella-wind-alt__Wind\"><path id=\"umbrella-wind-alt__Wind Line 1\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"3\" d=\"M44.351 47.844c2.75-2.91 7.649-.742 7.649 3.133 0 2.498-1.99 4.523-4.444 4.523H16\"><animate attributeName=\"stroke-dashoffset\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path><path id=\"umbrella-wind-alt__Wind Line 1_2\" stroke=\"#e2e8f0\" stroke-dasharray=\"50\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"3\" d=\"M32.057 69.158c2.796 2.85 7.943.858 7.943-3.134 0-2.498-2.066-4.524-4.615-4.524H16\"><animate attributeName=\"stroke-dashoffset\" begin=\"-5.8s\" dur=\"6s\" repeatCount=\"indefinite\" values=\"0;1000\"/></path></g></g><defs><linearGradient id=\"umbrella-wind-alt__paint0_linear_1843_12131\" x1=\"71.127\" x2=\"90.219\" y1=\"56.985\" y2=\"37.893\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#f1f5f9\"/></linearGradient><linearGradient id=\"umbrella-wind-alt__paint1_linear_1843_12131\" x1=\"71.071\" x2=\"90.163\" y1=\"56.929\" y2=\"37.837\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#ef4444\"/><stop offset=\"1\" stop-color=\"#dc2626\"/></linearGradient><clipPath id=\"umbrella-wind-alt__clip0_1843_12131\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath><clipPath id=\"umbrella-wind-alt__clip1_1843_12131\"><rect width=\"128\" height=\"128\" fill=\"#fff\" transform=\"rotate(45 64 64)\"/></clipPath></defs></svg>", "moon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\" fill=\"none\"><path d=\"M91 81a36 36 0 0 1-44-44 36 36 0 1 0 44 44Z\" fill=\"#c9d8f6\" stroke=\"#a4bce2\" stroke-width=\"2\"/><circle cx=\"86\" cy=\"38\" r=\"3\" fill=\"#f2dc98\"/></svg>", "cloud-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"mostly-clear-day__mostly-clear-day\" clip-path=\"url(#mostly-clear-day__clip0_1858_8340)\"><g id=\"mostly-clear-day__Sky\"><g><path d=\"M61 68a22 22 0 0 1-26-26 22 22 0 1 0 26 26Z\" fill=\"#c9d8f6\" /></g><g id=\"mostly-clear-day__Clouds\"><g id=\"mostly-clear-day__Cloud\"><path id=\"mostly-clear-day__Cloud_2\" fill=\"url(#mostly-clear-day__paint1_linear_1858_8340)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" d=\"M58.014 59.889c3.322-5.529 10.351-7.921 16.294-5.364 5.984 2.575 9.206 9.392 7.678 15.698l-.156.647.665-.03c4.915-.22 9.005 3.93 9.005 8.82 0 4.737-3.855 8.839-8.617 8.839-12.371-.011-24.747.001-37.116.001-4.784.001-8.79-3.869-9.226-8.612-.437-4.752 2.796-9.317 7.5-10.23l.477-.094-.08-.48c-.558-3.337.853-6.826 3.625-8.764 2.735-1.911 6.422-2.019 9.26-.263l.43.265z\" /></g><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;0 -3;0 0\" /></g></g></g><defs><linearGradient id=\"mostly-clear-day__paint0_linear_1858_8340\" x1=\"50\" x2=\"50\" y1=\"49\" y2=\"75\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#fbbf24\" /><stop offset=\"1\" stop-color=\"#f8af18\" /></linearGradient><linearGradient id=\"mostly-clear-day__paint1_linear_1858_8340\" x1=\"64.001\" x2=\"64.001\" y1=\"53\" y2=\"89\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#f3f7fe\" /><stop offset=\"1\" stop-color=\"#e6effc\" /></linearGradient><clipPath id=\"mostly-clear-day__clip0_1858_8340\"><rect width=\"128\" height=\"128\" fill=\"#fff\" /></clipPath></defs></svg>", "unknown": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\"><circle cx=\"64\" cy=\"64\" r=\"34\" fill=\"#a8bfd8\" opacity=\".4\"/><text x=\"64\" y=\"81\" text-anchor=\"middle\" font-size=\"50\" fill=\"currentColor\">?</text></svg>", "fog": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\" fill=\"none\" stroke=\"#9db2c9\" stroke-width=\"6\" stroke-linecap=\"round\"><path d=\"M27 47h73M17 64h70M35 81h77\"/></svg>", "thermometer": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" fill=\"none\"><path d=\"M12 19V7a4 4 0 0 1 8 0v12a7 7 0 1 1-8 0Z\" fill=\"#fff\" fill-opacity=\".35\" stroke=\"currentColor\" stroke-width=\"1.7\"/><path d=\"M16 11v12\" stroke=\"#f59f80\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"16\" cy=\"24\" r=\"3.5\" fill=\"#f59f80\"/></svg>", "droplet": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" fill=\"none\"><path d=\"M16 3C13 8 7 14 7 20a9 9 0 0 0 18 0c0-6-6-12-9-17Z\" fill=\"#7ac7ef\" fill-opacity=\".35\" stroke=\"currentColor\" stroke-width=\"1.7\"/><path d=\"M11 21a5 5 0 0 0 4 4\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"/></svg>", "time-morning": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"time-morning__time-morning\" clip-path=\"url(#time-morning__clip0_2045_38805)\"><g id=\"time-morning__Time\" clip-path=\"url(#time-morning__clip1_2045_38805)\"><path id=\"time-morning__Label\" fill=\"#202939\" d=\"M56.193 94.636q1.938 0 3.128 1.139 1.207 1.155 1.207 3.06 0 1.989-1.36 3.247-1.36 1.24-3.57 1.241-2.227 0-3.638-1.36-1.683-1.598-1.683-4.879 0-3.094 1.343-4.777 1.36-1.7 3.927-1.7 1.785 0 2.958.816 1.19.8 1.598 2.278l-2.941.17q-.374-.969-1.632-.969-1.054 0-1.598.714-.527.698-.646 2.295 1.02-1.275 2.907-1.275m-2.244 5.576q.612.663 1.564.663t1.462-.578q.51-.595.51-1.411 0-.867-.561-1.411t-1.445-.544-1.428.544q-.544.527-.595 1.445.05.764.493 1.292m12.971-.765h-4.845v-2.346h4.845zm10.12-7.412q1.7 1.598 1.7 4.862 0 3.094-1.36 4.794-1.342 1.683-3.927 1.683-1.785 0-2.975-.799-1.173-.816-1.564-2.278l2.924-.187q.374.969 1.632.969 1.037 0 1.58-.697.563-.714.68-2.295-1.053 1.258-2.923 1.258-1.92 0-3.111-1.139-1.207-1.156-1.207-3.043 0-1.989 1.36-3.247 1.343-1.24 3.553-1.241 2.227 0 3.638 1.36m-3.52 5.032q.885 0 1.429-.544t.595-1.462q-.05-.781-.493-1.275-.578-.663-1.564-.663-.934 0-1.462.561-.51.544-.51 1.411 0 .884.544 1.428.56.544 1.462.544\"/><g id=\"time-morning__Horizon\"><path id=\"time-morning__Horizon_2\" stroke=\"#202939\" stroke-linecap=\"round\" stroke-width=\"4\" d=\"M37 83h54\"/></g><g id=\"time-morning__Mask group\"><mask id=\"time-morning__mask0_2045_38805\" width=\"96\" height=\"45\" x=\"16\" y=\"32\" maskUnits=\"userSpaceOnUse\" style=\"mask-type:alpha\"><rect id=\"time-morning__Mask\" width=\"96\" height=\"45\" x=\"16\" y=\"32\" fill=\"#000\"/></mask><g mask=\"url(#time-morning__mask0_2045_38805)\"><g id=\"time-morning__Sun\"><circle id=\"time-morning__Core\" cx=\"55\" cy=\"85\" r=\"11.5\" stroke=\"#f8af18\" stroke-width=\"3\"/><path id=\"time-morning__Rays\" fill=\"#f8af18\" fill-rule=\"evenodd\" d=\"M55 53c.736 0 1.333.597 1.333 1.333v8a1.333 1.333 0 1 1-2.666 0v-8c0-.736.597-1.333 1.333-1.333m-22.627 9.373c.52-.521 1.364-.521 1.885 0l5.657 5.656a1.333 1.333 0 1 1-1.886 1.886l-5.656-5.657a1.333 1.333 0 0 1 0-1.885m45.254 0c.521.52.521 1.364 0 1.885l-5.656 5.657a1.333 1.333 0 0 1-1.886-1.886l5.657-5.656c.52-.521 1.365-.521 1.885 0M23 85c0-.736.597-1.333 1.333-1.333h8a1.333 1.333 0 1 1 0 2.666h-8A1.333 1.333 0 0 1 23 85m53.333 0c0-.736.597-1.333 1.334-1.333h8a1.333 1.333 0 0 1 0 2.666h-8A1.333 1.333 0 0 1 76.333 85m-36.418 15.085c.52.521.52 1.365 0 1.886l-5.657 5.656a1.333 1.333 0 1 1-1.885-1.885l5.656-5.657c.521-.52 1.365-.52 1.886 0m30.17 0c.52-.52 1.365-.52 1.886 0l5.656 5.657a1.333 1.333 0 1 1-1.885 1.885l-5.657-5.656a1.334 1.334 0 0 1 0-1.886M55 106.333c.736 0 1.333.597 1.333 1.334v8a1.333 1.333 0 0 1-2.666 0v-8c0-.737.597-1.334 1.333-1.334\" clip-rule=\"evenodd\"><animateTransform attributeName=\"transform\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 55.0 85.0;360 55.0 85.0\"/></path></g></g></g></g></g><defs><clipPath id=\"time-morning__clip0_2045_38805\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath><clipPath id=\"time-morning__clip1_2045_38805\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "time-late-morning": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"time-late-morning__time-late-morning\" clip-path=\"url(#time-late-morning__clip0_1837_4699)\"><g id=\"time-late-morning__Time\" clip-path=\"url(#time-late-morning__clip1_1837_4699)\"><path id=\"time-late-morning__Label\" fill=\"#202939\" d=\"M54.686 92.035q1.7 1.598 1.7 4.862 0 3.094-1.36 4.794-1.343 1.683-3.927 1.683-1.785 0-2.975-.799-1.173-.816-1.564-2.278l2.924-.187q.374.969 1.632.969 1.037 0 1.58-.697.563-.714.68-2.295-1.053 1.258-2.923 1.258-1.92 0-3.111-1.139-1.207-1.156-1.207-3.043 0-1.989 1.36-3.247 1.343-1.24 3.553-1.241 2.227 0 3.638 1.36m-3.52 5.032q.885 0 1.429-.544t.595-1.462q-.05-.781-.493-1.275-.578-.663-1.564-.663-.934 0-1.462.561-.51.544-.51 1.411 0 .884.544 1.428.56.544 1.462.544m11.612 2.38h-4.845v-2.346h4.845zM70.144 103h-3.18v-7.565h-2.991V93.31h.51q1.31 0 2.074-.561.713-.527.935-1.717l.034-.136h2.618zm12.398 0h-9.588q0-1.615.697-2.703.698-1.054 2.55-2.329l1.87-1.326q.714-.493 1.003-.935a1.72 1.72 0 0 0 .306-1.003q0-.73-.442-1.139-.442-.425-1.207-.425-1.734 0-1.734 2.023v.255h-2.873v-.374q0-2.091 1.224-3.264t3.468-1.173q2.142 0 3.4 1.037 1.275 1.054 1.275 2.873 0 1.173-.612 2.108-.595.935-1.921 1.785l-2.091 1.326q-.595.39-.646.663h5.321z\"/><g id=\"time-late-morning__Horizon\"><path id=\"time-late-morning__Horizon_2\" stroke=\"#202939\" stroke-linecap=\"round\" stroke-width=\"4\" d=\"M37 83h54\"/></g><g id=\"time-late-morning__Mask group\"><mask id=\"time-late-morning__mask0_1837_4699\" width=\"96\" height=\"45\" x=\"16\" y=\"32\" maskUnits=\"userSpaceOnUse\" style=\"mask-type:alpha\"><rect id=\"time-late-morning__Mask\" width=\"96\" height=\"45\" x=\"16\" y=\"32\" fill=\"#000\"/></mask><g mask=\"url(#time-late-morning__mask0_1837_4699)\"><g id=\"time-late-morning__Sun\"><circle id=\"time-late-morning__Core\" cx=\"64\" cy=\"77\" r=\"12.5\" fill=\"url(#time-late-morning__paint0_linear_1837_4699)\" stroke=\"#f8af18\"/><g id=\"time-late-morning__Rays\"><path fill=\"#f8af18\" d=\"M62 47a2 2 0 1 1 4 0v9.333a2 2 0 1 1-4 0zM83.799 54.373a2 2 0 1 1 2.828 2.828l-6.6 6.6a2 2 0 0 1-2.828-2.829zM94 75a2 2 0 1 1 0 4h-9.333a2 2 0 1 1 0-4zM86.627 96.799a2 2 0 1 1-2.828 2.828l-6.6-6.6a2 2 0 0 1 2.829-2.828zM62 97.667a2 2 0 1 1 4 0V107a2 2 0 1 1-4 0zM47.972 90.2a2 2 0 0 1 2.829 2.828l-6.6 6.6a2 2 0 0 1-2.828-2.829zM43.333 75a2 2 0 1 1 0 4H34a2 2 0 1 1 0-4zM50.8 60.972a2 2 0 0 1-2.828 2.829l-6.6-6.6a2 2 0 1 1 2.829-2.828z\"/><animateTransform attributeName=\"transform\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 64.0 77.0;360 64.0 77.0\"/></g></g></g></g></g></g><defs><clipPath id=\"time-late-morning__clip0_1837_4699\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath><clipPath id=\"time-late-morning__clip1_1837_4699\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath><linearGradient id=\"time-late-morning__paint0_linear_1837_4699\" x1=\"64\" x2=\"64\" y1=\"64\" y2=\"90\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#fbbf24\"/><stop offset=\"1\" stop-color=\"#f8af18\"/></linearGradient></defs></svg>", "time-late-afternoon": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"time-late-afternoon__time-late-afternoon\" clip-path=\"url(#time-late-afternoon__clip0_1837_4715)\"><g id=\"time-late-afternoon__Time\"><path id=\"time-late-afternoon__Label\" fill=\"#202939\" d=\"M47.79 103h-3.18v-7.565H41.62V93.31h.51q1.31 0 2.074-.561.714-.527.935-1.717l.034-.136h2.618zm7.57.306q-2.074 0-3.4-.952-1.309-.953-1.547-2.703l3.026-.238q.153.68.646 1.054.51.357 1.258.357.918 0 1.445-.51.544-.526.544-1.377 0-.833-.544-1.343-.527-.527-1.445-.527-1.02 0-1.683.731l-2.856-.255 1.105-6.647h7.616v2.533h-5.321l-.391 2.074.051.034q.952-.697 2.448-.697 1.836 0 2.941 1.088 1.122 1.088 1.122 2.941 0 2.04-1.343 3.23-1.36 1.207-3.672 1.207m11.56-3.859h-4.845v-2.346h4.845zM74.286 103h-3.18v-7.565h-2.991V93.31h.51q1.31 0 2.074-.561.714-.527.935-1.717l.034-.136h2.618zm12.79-3.57q0 1.802-1.395 2.839t-3.79 1.037q-2.382 0-3.775-1.037-1.395-1.037-1.394-2.839 0-1.122.612-1.87.63-.765 1.751-1.037v-.051a2.68 2.68 0 0 1-1.326-.969 2.77 2.77 0 0 1-.476-1.598q0-1.547 1.207-2.414 1.225-.884 3.4-.884 2.193 0 3.417.884 1.224.867 1.224 2.414 0 .918-.493 1.615-.476.68-1.309.952v.051q1.122.289 1.734 1.037t.612 1.87m-5.169-3.757q.884 0 1.377-.391.51-.39.51-1.088 0-.68-.493-1.037-.493-.374-1.394-.374-1.904 0-1.904 1.411 0 .697.493 1.088.51.39 1.411.391m0 5.355q1.003 0 1.581-.442.578-.459.578-1.258t-.578-1.241q-.56-.459-1.58-.459-1.038 0-1.616.459-.578.442-.578 1.241t.578 1.258q.595.442 1.615.442\"/><g id=\"time-late-afternoon__Sun\"><circle id=\"time-late-afternoon__Core\" cx=\"64\" cy=\"56\" r=\"12.5\" fill=\"url(#time-late-afternoon__paint0_linear_1837_4715)\" stroke=\"#f8af18\"/><g id=\"time-late-afternoon__Rays\"><path fill=\"#f8af18\" d=\"M62 26a2 2 0 1 1 4 0v9.333a2 2 0 1 1-4 0zM83.799 33.373a2 2 0 1 1 2.828 2.828l-6.6 6.6a2 2 0 0 1-2.828-2.829zM94 54a2 2 0 1 1 0 4h-9.333a2 2 0 1 1 0-4zM86.627 75.799a2 2 0 1 1-2.828 2.828l-6.6-6.6a2 2 0 0 1 2.829-2.828zM62 76.667a2 2 0 1 1 4 0V86a2 2 0 1 1-4 0zM47.972 69.2a2 2 0 0 1 2.829 2.828l-6.6 6.6a2 2 0 1 1-2.828-2.829zM43.333 54a2 2 0 1 1 0 4H34a2 2 0 1 1 0-4zM50.8 39.972a2 2 0 0 1-2.828 2.829l-6.6-6.6a2 2 0 1 1 2.829-2.828z\"/><animateTransform attributeName=\"transform\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 64.0 56.0;360 64.0 56.0\"/></g></g></g></g><defs><linearGradient id=\"time-late-afternoon__paint0_linear_1837_4715\" x1=\"64\" x2=\"64\" y1=\"43\" y2=\"69\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#fbbf24\"/><stop offset=\"1\" stop-color=\"#f8af18\"/></linearGradient><clipPath id=\"time-late-afternoon__clip0_1837_4715\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "time-evening": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"time-evening__time-evening\" clip-path=\"url(#time-evening__clip0_2045_38807)\"><g id=\"time-evening__Time\" clip-path=\"url(#time-evening__clip1_2045_38807)\"><path id=\"time-evening__Label\" fill=\"#202939\" d=\"M47.79 103h-3.18v-7.565H41.62V93.31h.51q1.31 0 2.074-.561.714-.527.935-1.717l.034-.136h2.618zm12.789-3.57q0 1.802-1.394 2.839-1.395 1.037-3.791 1.037-2.38 0-3.774-1.037t-1.394-2.839q0-1.122.612-1.87.63-.765 1.751-1.037v-.051a2.68 2.68 0 0 1-1.326-.969 2.77 2.77 0 0 1-.476-1.598q0-1.547 1.207-2.414 1.224-.884 3.4-.884 2.193 0 3.417.884 1.224.867 1.224 2.414 0 .918-.493 1.615-.476.68-1.309.952v.051q1.122.289 1.734 1.037t.612 1.87m-5.168-3.757q.884 0 1.377-.391.51-.39.51-1.088 0-.68-.493-1.037-.493-.374-1.394-.374-1.904 0-1.904 1.411 0 .697.493 1.088.51.39 1.411.391m0 5.355q1.004 0 1.581-.442.578-.459.578-1.258t-.578-1.241q-.561-.459-1.581-.459-1.037 0-1.615.459-.578.442-.578 1.241t.578 1.258q.595.442 1.615.442m11.51-1.581h-4.846v-2.346h4.845zM78.4 103h-9.588q0-1.615.697-2.703.698-1.054 2.55-2.329l1.87-1.326q.714-.493 1.003-.935a1.72 1.72 0 0 0 .306-1.003q0-.73-.442-1.139-.442-.425-1.207-.425-1.734 0-1.734 2.023v.255h-2.873v-.374q0-2.091 1.224-3.264t3.468-1.173q2.142 0 3.4 1.037 1.275 1.054 1.275 2.873 0 1.173-.612 2.108-.595.935-1.921 1.785l-2.091 1.326q-.595.39-.646.663h5.32zm7.922 0h-3.179v-7.565h-2.992V93.31h.51q1.31 0 2.074-.561.714-.527.935-1.717l.034-.136h2.618z\"/><g id=\"time-evening__Horizon\"><path id=\"time-evening__Horizon_2\" stroke=\"#202939\" stroke-linecap=\"round\" stroke-width=\"4\" d=\"M37 83h54\"/></g><g id=\"time-evening__Mask group\"><mask id=\"time-evening__mask0_2045_38807\" width=\"96\" height=\"45\" x=\"16\" y=\"32\" maskUnits=\"userSpaceOnUse\" style=\"mask-type:alpha\"><rect id=\"time-evening__Mask\" width=\"96\" height=\"45\" x=\"16\" y=\"32\" fill=\"#000\"/></mask><g mask=\"url(#time-evening__mask0_2045_38807)\"><g id=\"time-evening__Sun\"><circle id=\"time-evening__Core\" cx=\"73\" cy=\"85\" r=\"11.5\" stroke=\"#f8af18\" stroke-width=\"3\"/><path id=\"time-evening__Rays\" fill=\"#f8af18\" fill-rule=\"evenodd\" d=\"M73 53c.736 0 1.333.597 1.333 1.333v8a1.333 1.333 0 1 1-2.666 0v-8c0-.736.597-1.333 1.333-1.333m-22.627 9.373c.52-.521 1.364-.521 1.885 0l5.657 5.656a1.333 1.333 0 1 1-1.886 1.886l-5.656-5.657a1.333 1.333 0 0 1 0-1.885m45.254 0c.521.52.521 1.364 0 1.885l-5.656 5.657a1.333 1.333 0 0 1-1.886-1.886l5.657-5.656c.52-.521 1.365-.521 1.885 0M41 85c0-.736.597-1.333 1.333-1.333h8a1.333 1.333 0 1 1 0 2.666h-8A1.333 1.333 0 0 1 41 85m53.333 0c0-.736.597-1.333 1.334-1.333h8a1.333 1.333 0 0 1 0 2.666h-8A1.333 1.333 0 0 1 94.333 85m-36.418 15.085c.52.521.52 1.365 0 1.886l-5.657 5.656a1.333 1.333 0 1 1-1.885-1.885l5.656-5.657c.521-.52 1.365-.52 1.886 0m30.17 0c.52-.52 1.365-.52 1.886 0l5.656 5.657a1.333 1.333 0 1 1-1.885 1.885l-5.657-5.656a1.334 1.334 0 0 1 0-1.886M73 106.333c.736 0 1.333.597 1.333 1.334v8a1.333 1.333 0 0 1-2.666 0v-8c0-.737.597-1.334 1.333-1.334\" clip-rule=\"evenodd\"><animateTransform attributeName=\"transform\" begin=\"0s\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 73.0 85.0;360 73.0 85.0\"/></path></g></g></g></g></g><defs><clipPath id=\"time-evening__clip0_2045_38807\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath><clipPath id=\"time-evening__clip1_2045_38807\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "time-late-evening": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"time-late-evening__time-late-evening\" clip-path=\"url(#time-late-evening__clip0_1837_4739)\"><g id=\"time-late-evening__Time\"><path id=\"time-late-evening__Label\" fill=\"#202939\" d=\"M50.028 103H40.44q0-1.615.697-2.703.698-1.054 2.55-2.329l1.87-1.326q.714-.493 1.003-.935a1.72 1.72 0 0 0 .306-1.003q0-.73-.442-1.139-.442-.425-1.207-.425-1.734 0-1.734 2.023v.255H40.61v-.374q0-2.091 1.224-3.264t3.468-1.173q2.142 0 3.4 1.037 1.275 1.054 1.275 2.873 0 1.173-.612 2.108-.595.935-1.921 1.785l-2.091 1.326q-.595.39-.646.663h5.32zm7.922 0h-3.179v-7.565h-2.992V93.31h.51q1.31 0 2.074-.561.714-.527.935-1.717l.034-.136h2.618zm7.094-3.553H60.2v-2.346h4.845zM76.524 103h-9.588q0-1.615.697-2.703.697-1.054 2.55-2.329l1.87-1.326q.714-.493 1.003-.935a1.72 1.72 0 0 0 .306-1.003q0-.73-.442-1.139-.442-.425-1.207-.425-1.734 0-1.734 2.023v.255h-2.873v-.374q0-2.091 1.224-3.264t3.468-1.173q2.142 0 3.4 1.037 1.275 1.054 1.275 2.873 0 1.173-.612 2.108-.595.935-1.921 1.785l-2.091 1.326q-.595.39-.646.663h5.32zm10.659-12.121v7.157l1.768-.034v2.397l-1.785-.051v2.669h-2.958v-2.669l-5.593.051v-2.754l5.474-6.766zm-6.171 7.157h3.196v-3.842h-.051z\"/><g id=\"time-late-evening__Moon\"><path id=\"time-late-evening__Moon_2\" fill=\"url(#time-late-evening__paint0_linear_1837_4739)\" stroke=\"#72b9d5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M61.253 38.587c-3.315 14.614 9.42 28.515 24.068 27.44C82.652 74.963 74.298 81.5 64.368 81.5 52.285 81.5 42.5 71.835 42.5 59.93c0-10.863 8.147-19.85 18.753-21.343\"/><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"rotate\" values=\"-6 63.9 60.0;6 63.9 60.0;-6 63.9 60.0\"/></g></g></g><defs><linearGradient id=\"time-late-evening__paint0_linear_1837_4739\" x1=\"64\" x2=\"64\" y1=\"38\" y2=\"82\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#86c3db\"/><stop offset=\"1\" stop-color=\"#72b9d5\"/></linearGradient><clipPath id=\"time-late-evening__clip0_1837_4739\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "time-late-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"time-late-night__time-late-night\" clip-path=\"url(#time-late-night__clip0_1837_4751)\"><g id=\"time-late-night__Time\"><path id=\"time-late-night__Label\" fill=\"#202939\" d=\"M57.791 96.472q1.224.22 1.904 1.02.68.782.68 1.955 0 1.683-1.275 2.788-1.292 1.088-3.587 1.088-2.397 0-3.706-1.19-1.291-1.19-1.377-3.281h2.907q.102 2.074 2.057 2.074.867 0 1.36-.425.51-.425.51-1.156 0-.748-.527-1.139-.527-.39-1.496-.391h-.85v-2.108h.901q.799 0 1.224-.357.442-.357.442-1.02t-.442-1.02q-.425-.375-1.224-.374-.782 0-1.19.391-.407.39-.476 1.275h-2.822q.17-3.995 4.59-3.995 2.091 0 3.264.918t1.173 2.346q0 .952-.544 1.649-.527.697-1.496.952m9.13 2.975h-4.846v-2.346h4.845zm7.484-4.811q1.938 0 3.128 1.139 1.207 1.155 1.207 3.06 0 1.989-1.36 3.247-1.36 1.24-3.57 1.241-2.227 0-3.638-1.36-1.683-1.598-1.683-4.879 0-3.094 1.343-4.777 1.36-1.7 3.927-1.7 1.785 0 2.958.816 1.19.8 1.598 2.278l-2.941.17q-.374-.969-1.632-.969-1.054 0-1.598.714-.527.698-.646 2.295 1.02-1.275 2.907-1.275m-2.244 5.576q.613.663 1.564.663t1.462-.578q.51-.595.51-1.411 0-.867-.561-1.411t-1.445-.544-1.428.544q-.544.527-.595 1.445.05.764.493 1.292\"/><g id=\"time-late-night__Moon\"><path id=\"time-late-night__Moon_2\" fill=\"url(#time-late-night__paint0_linear_1837_4751)\" stroke=\"#72b9d5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M61.253 38.587c-3.315 14.614 9.42 28.515 24.068 27.44C82.652 74.963 74.298 81.5 64.368 81.5 52.285 81.5 42.5 71.835 42.5 59.93c0-10.863 8.147-19.85 18.753-21.343\"/><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"rotate\" values=\"-6 63.9 60.0;6 63.9 60.0;-6 63.9 60.0\"/></g><g id=\"time-late-night__Sleepy\"><path id=\"time-late-night__Z\" fill=\"#202939\" d=\"m73.114 37.95-5.012 5.81h5.166V46h-8.54v-2.1l4.914-5.628h-4.578v-2.24h8.05z\"><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"1.5s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;4 -8\"/><animate attributeName=\"opacity\" begin=\"0s\" dur=\"1.5s\" keyTimes=\"0;0.1;0.6;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path><path id=\"time-late-night__Z_2\" fill=\"#202939\" d=\"m82.114 49.95-5.012 5.81h5.166V58h-8.54v-2.1l4.914-5.628h-4.578v-2.24h8.05z\"><animateTransform attributeName=\"transform\" begin=\"-0.75s\" calcMode=\"spline\" dur=\"1.5s\" keySplines=\".42 0 1 1\" repeatCount=\"indefinite\" type=\"translate\" values=\"0 0;4 -8\"/><animate attributeName=\"opacity\" begin=\"-0.75s\" dur=\"1.5s\" keyTimes=\"0;0.1;0.6;1\" repeatCount=\"indefinite\" values=\"0;1;1;0\"/></path></g></g></g><defs><linearGradient id=\"time-late-night__paint0_linear_1837_4751\" x1=\"64\" x2=\"64\" y1=\"38\" y2=\"82\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#86c3db\"/><stop offset=\"1\" stop-color=\"#72b9d5\"/></linearGradient><clipPath id=\"time-late-night__clip0_1837_4751\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "umbrella": "<svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 128 128\"><g id=\"umbrella__umbrella\" clip-path=\"url(#umbrella__clip0_1843_11480)\"><g id=\"umbrella__Umbrella\"><path id=\"umbrella__Umbrella Stick\" stroke=\"#71717a\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"3\" d=\"M55 91.561C55 94.139 56.365 97 59.5 97s4.5-2.86 4.5-5.439V32\"/><g id=\"umbrella__Umbrella Top\"><path id=\"umbrella__Vector\" fill=\"url(#umbrella__paint0_linear_1843_11480)\" stroke=\"#f1f5f9\" d=\"M64.384 32.919a44.43 44.43 0 0 1 7.042 7.001c3.677 4.615 6.994 10.913 5.957 17.908-.184.079-.369.16-.54.236-.266.117-.516.221-.762.297-.488.151-.912.179-1.326-.005-7.165-3.2-14.436-3.159-21.51 0-.414.184-.84.157-1.326.005a7 7 0 0 1-.762-.298c-.172-.076-.357-.159-.541-.238-1.036-6.994 2.28-13.293 5.958-17.907a44.4 44.4 0 0 1 7.042-7q.227-.177.383-.294.157.117.385.295Z\"/><path id=\"umbrella__Vector_2\" fill=\"url(#umbrella__paint1_linear_1843_11480)\" stroke=\"#dc2626\" d=\"M62.513 32.523a45.411 45.411 0 0 0-6.72 6.771c-3.651 4.581-7.085 10.946-6.242 18.116-6.397-2.347-12.736-2.614-19.149.137-1.026.44-2.032-.329-1.886-1.31 1.91-12.893 16.19-23.17 33.997-23.714Zm2.973 0c17.807.545 32.087 10.82 33.998 23.713.146.982-.86 1.751-1.886 1.31-6.358-2.727-12.803-2.435-19.15-.128.845-7.172-2.588-13.54-6.239-18.121a45.4 45.4 0 0 0-6.723-6.774Z\"/></g><animateTransform attributeName=\"transform\" begin=\"0s\" calcMode=\"spline\" dur=\"3s\" keySplines=\".42 0 .58 1; .42 0 .58 1\" repeatCount=\"indefinite\" type=\"rotate\" values=\"-6 64.0 64.5;6 64.0 64.5;-6 64.0 64.5\"/></g></g><defs><linearGradient id=\"umbrella__paint0_linear_1843_11480\" x1=\"64.079\" x2=\"64.079\" y1=\"32\" y2=\"59\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#f1f5f9\"/></linearGradient><linearGradient id=\"umbrella__paint1_linear_1843_11480\" x1=\"64\" x2=\"64\" y1=\"32\" y2=\"59\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#ef4444\"/><stop offset=\"1\" stop-color=\"#dc2626\"/></linearGradient><clipPath id=\"umbrella__clip0_1843_11480\"><rect width=\"128\" height=\"128\" fill=\"#fff\"/></clipPath></defs></svg>", "scarf": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\" preserveAspectRatio=\"xMidYMid meet\"><path d=\"M101.53 46.83c1.21-4.29 2.17-10.43 1.02-14.77c-1.61-6.11-3.85-7.03-3.85-7.03s.37-5.88-.97-9.17C92.34 2.6 57.05.71 44.25 8.35C31.56 15.93 28.93 33.2 28.55 41.3c-.39 8.1 6.49 17.28 14.89 23.24c4.9 3.48 14.65-5.55 18.89-7.27c-6.18-6.08-12.35-12.17-18.53-18.25c.72-4.21 2.42-8.47 6.19-11.42c6.81-5.33 35.25-6.07 34.55 4c-.31 4.46-14.03 22.51-21.86 31.6c0 0 .93 20.69-1.6 40.2c12.77 1.47 21 .81 31.75-.74c-.14-9.55.34-8.53.2-18.07c-.1-7.01-.25-14.22-3.07-20.67c-.21-.48-1.29-1.05-1.53-1.52c6.5-3.3 11.03-8.24 13.1-15.57z\" fill=\"#f44336\" /><path d=\"M43.62 29.81c.43-4.94.45-10.29 2.92-14.7c2.64-4.51 11.44-6.08 16.22-6.63c9.07-1.04 24.75.54 25.89 12.05c.4 4-4.11 11.08-4.11 11.08s-.46-2.38-1.81-3.07c-5.97-3.02-12.79-4.3-19.45-3.74c-11.87 1.2-17.11 5.54-19.72 17.23c-.2-4.07-.18-8.16.06-12.22z\" fill=\"#823b1f\" /><path d=\"M94.72 39.83c-1.52-.55-.23-2.5.25-3.58a41.626 41.626 0 0 0 3.42-17.64c.01.47 2.1 1.84 2.22 9.65c.06 3.9-1.54 8.08-4.08 11.05c-.34.38-1.12.82-1.81.52z\" fill=\"#823b1f\" /><path d=\"M49.73 48.37c-1.69-.71-7.71-6.02-9.83-8.62c-4.33-5.31-9.14-12.44-6.23-19.46c1.64 10.68 10.02 19.09 17.79 25.97c1.13.92-.22 2.74-1.73 2.11z\" fill=\"#823b1f\" /><path d=\"M95 118.67c-1.43-5.74-1.89-11.6-2.14-17.48c-10.44 1.55-21.1 1.98-31.57.69c-.99 6.12-.96 10.2-2.78 17.48c-.4 1.62-.76 3.09.68 3.75c.51.23 1.19.06 1.54-.39c2.54-3.18 1.47-9.78 3.39-10.05c3.12-.45.06 8.36.71 10.12c.54 1.48 2.35 1.52 3.01.08c.28-.58.34-1.24.4-1.88c.17-2.03.27-3.18.44-5.21c.09-1.05.11-3.12 1.89-3.09c1.4.02 1.24 2.17 1.28 3.39c.09 3.08-.75 5.98-.28 6.94c.57 1.17 1.98 1.25 2.66.63c1.93-2.35.89-6.22 1.29-9.08c.06-2.76 2.36-3.52 3.08-.68c.35 2.17.18 4.49.01 6.69c-.26 1.48.27 3.87 2.19 3.5c.92-.27 1.23-1.4 1.33-2.36c.25-2.47.08-4.97.19-7.45c-.01-.75.26-1.72 1.17-1.82c2.44-.28 1.96 4.17 2.25 7.79c.14 1.77.09 3.61 1.67 3.65c1.61.04 2.07-1.09 1.93-2.25c-.31-2.67-.96-5.22-.95-8.31c0-.43.21-.9.6-1.07c1.03-.38 1.7.82 1.89 1.68c.75 2.5 1.03 5.04 1.71 7.56c.29 1.05.95 2.36 2.02 2.17c1.97-.69.62-3.45.39-5z\" fill=\"#c62828\" /><path d=\"M63.45 90.38s5.39-13.83 7.81-27.49c1.32-7.48 3.81-13.59 6.74-18.64c-2.94-1.26-5.77-1.63-8.94-1.15c-1.41.21-2.8.6-4.23.71c-3.28.24-5.43-1.09-9.81-.44c-2.98.44-5.02 2.3-6.67 4.49c-1.66 2.19-2.72 4.75-3.69 7.32c-2.55 6.72-5.14 18.06-9.58 26.79c9.68 5.34 28.37 8.41 28.37 8.41z\" fill=\"#ff7555\" /><path d=\"M55.7 62.1c-1.05.22-1.72-1.04-1.69-1.78c.16-5.1 3.25-9.68 6.07-12.76c2.71-2.95 5.77-4.42 9.3-4.43c-2.6 1.39-4.76 3.4-6.72 5.76c-1.78 2.36-3.07 5.07-4.08 7.85c-.54 1.52-1.27 5.03-2.88 5.36z\" fill=\"#823b1f\" /><path d=\"M77.48 64.84c-1.7-1.88-2.08-4.81-2.02-7.44c.16-6.36 3.08-14.6 3.08-14.6c-.87.87-1.67 2.2-2.21 3.35a88.051 88.051 0 0 0-6.85 21.11c-3.21 14.59-6.5 25.63-7.95 30.3c-.11.35.87-.17 1.28-.79c5.47-8.3 7.41-15.5 10.91-24.7c.09-.25.19-.5.38-.69c.24-.25 11.08-3.47 16.95-10.48c-4.21 1.94-8.96 3.5-13.57 3.94z\" fill=\"#823b1f\" /><path d=\"M51.19 85.46c-5.95-1.13-10.2-2.44-15.11-5.49c0 0-4.04 8.04-13.67 13.17c-.41.22-1.77.76-1.41 2.09c.36 1.32 1.93 1.54 2.59 1.43c2.78-.46 4.85-2.65 6.88-4.52c.42-.39 1.45-.98 2.43-.59c.66.27.46 1.02-.08 1.63c-2.45 2.8-5.36 4.75-5.39 4.77c-.83.5-1.67 1.8-.2 2.61c2.84 1.57 6.15-1.83 9.14-5.76c.36-.47 1-1.06 2.04-.62c.84.36.56 1.52.1 2.18c-1.86 2.66-4.18 4.7-4.2 4.72c-.73.64-1.4 2.07-.08 2.87c1.32.81 3.69.24 7.58-6.19c.31-.51.95-1.49 2.12-1.4c1.04.08 1.34.77.72 2.11c-1.32 2.85-2.41 3.49-3.45 4.95c-1.19 1.67-.67 2.44-.01 3.14c.49.52 1.71.63 3.18-.77c.83-.79 1.65-2.74 3.53-5.79c.84-1.36 1.37-1.74 2.5-1.55c1.15.2.89 1.68.21 2.94c-1.21 2.24-2.79 4.28-2.89 4.39c-1.11 1.2-1 2.43-.25 3.03c.73.58 2.33.34 2.94-.43c.61-.77 1.21-.98 3.07-5.43c.69-1.65 1.22-3.1 2.26-3.13c1.51-.03 1.19 1.34.76 3.05c-.7 2.8-2.63 5.69-2.65 5.72c-.85 1.71-.74 2.83.41 3.18c1.5.45 2.74-.57 3.92-3.18c.19-.43 4.89-13.16 5.69-19.6c-.01.03-3.89-1.85-12.68-3.53z\" fill=\"#f44336\" /></svg>", "gloves": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-21.76 -21.76 171.52 171.52\" preserveAspectRatio=\"xMidYMid meet\" fill=\"#3e3737\" stroke=\"#3e3737\" stroke-width=\"1.28\">\n\n<g id=\"SVGRepo_bgCarrier\" stroke-width=\"0\" />\n\n<g id=\"SVGRepo_tracerCarrier\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#CCCCCC\" stroke-width=\"10.751999999999999\">\n\n <path d=\"M61 55.99c-.39 1.82-1.3 6.86-1.5 8.69c-.26 2.32-.22 5.44.04 7.95c.2 1.96 1.52 10.39 2.08 13.94c.15.95-.37 1.87-1.26 2.22c-2.87 1.16-9.69 3.66-19.13 5.47c-8.61 1.65-14.05 2.32-16.65 2.58c-1.04.1-1.99-.58-2.21-1.61c-1.24-5.71-5.39-24.15-10.31-37.67c-.63-1.73-7.57-22.37-7.57-22.37c-1.12-3.08-.34-6.07 2.59-7.27c3.01-1.24 5.23.17 6.36 2.84l4.61 12.39c.22.52.7 1.45 1.24 1.3c.58-.17.73-.68.58-1.25c-.99-3.89-5.05-16.67-5.53-19.12c-.66-3.39.36-6.24 3.47-7.05c3.11-.81 5.8 1.41 6.49 3.94c.69 2.53 5.62 19.67 5.62 19.67c.42 1.16 1.57.35 1.46-.26L27.2 17.5c-.82-4.79 1.7-7.69 4.86-7.82c2.54-.1 5.3 1.14 6.12 5.3l4.02 23.89c.28 1.05 1.23.97 1.14-.27l-1.36-20.62c-.28-4.88 1.76-6.43 4.33-6.59c3.85-.24 5.43 1.99 5.76 6.28c.17 2.23 1.83 19.14 1.83 19.14c.02.27.05.72.05.72c1.11-1.35 2.56-2.71 4.86-2.74c2.09-.03 3.78.43 4.79 4.31c.87 3.39-1.57 12.11-2.6 16.89z\" fill=\"#82aec0\"> </path> <path d=\"M47.77 55.79c-.42-6.23.23-17.77 5.96-20.5l.2 2.23c-3.49 4.81-4.51 18.91-4.58 20.86c-.07 1.96-1.33 1.1-1.58-2.59z\" fill=\"#2f7889\"> </path> <g fill=\"#2f7889\"> <path d=\"M28.85 96.3s-1.55-.19-2.35-2.34s-2.74-11.9-2.82-12.73c-.17-1.74.28-1.75.57-1.74c.38.02.83.6 1.28 2.45c.8 3.28 3.32 14.36 3.32 14.36z\"> </path> <path d=\"M36.61 95.08s-1.55-.19-2.35-2.34s-2.69-11.67-2.78-12.49c-.19-1.78.14-1.86.35-1.95c.4-.17.94.27 1.46 2.42c.79 3.28 3.32 14.36 3.32 14.36z\"> </path> <path d=\"M43.64 93.67s-1.55-.19-2.35-2.34c-.62-1.66-2.23-8.54-2.77-11.94c-.21-1.33-.03-2.38.55-2.39c.26-.01.67-.3 1.26 2.31c.73 3.29 3.31 14.36 3.31 14.36z\"> </path> <path d=\"M56.39 90.26s1.31-.84 1.11-3.12c-.16-1.76-1.63-8.69-2.58-12c-.16-.55-.66-1.77-1.32-1.6c-.66.17-.63.87-.32 2.32c.69 3.29 3.11 14.4 3.11 14.4z\"> </path> <path d=\"M49.06 92.34s1.31-.84 1.11-3.12c-.15-1.7-1.52-8.17-2.47-11.6c-.33-1.19-.51-2.22-1.35-2.23c-.72-.01-.71 1.14-.4 2.55c.29 1.41 3.11 14.4 3.11 14.4z\"> </path> </g> <g> <path d=\"M66.81 80.03c.38 1.82 1.24 6.87 1.44 8.7c.24 2.32.17 5.44-.11 7.95c-.21 1.84-1.44 9.38-2.07 13.22a2.92 2.92 0 0 0 1.81 3.21c3.18 1.27 9.66 3.6 18.41 5.34c8.27 1.65 14.07 1.91 17.1 1.89a2.954 2.954 0 0 0 2.88-2.39c1.16-6.06 4.63-22.95 9.49-35.96c.64-1.72 7.75-22.31 7.75-22.31c1.14-3.07.39-6.07-2.53-7.29c-3-1.26-5.23.13-6.39 2.79l-5.32 12.96c-.22.52-.62.68-.91.57c-.29-.11-.31-.41-.15-.99c1.02-3.88 5.01-17.58 5.51-20.02c.59-2.87-.48-5.54-3.58-6.38c-3.1-.83-5.68.9-6.39 3.43c-.71 2.53-5.73 20.88-5.73 20.88c-.16.62-1.36.42-1.11-.63l4.92-23.36c.75-4.63-1.06-7.05-4.32-7.67c-3.25-.62-5.91.86-6.72 5.49c0 0-4.23 23.54-4.38 24.18c-.19.77-1.36.66-1.17-.33l1.86-21.82c.09-4.44-2.25-5.97-5.12-6.01c-4.01-.05-5.61 2.81-5.95 6.73c-.19 2.23-1.98 19.41-1.98 19.41s-1.99-2.56-4.63-2.49c-1.26.03-4.33.67-4.54 4.85c-.17 2.96.94 11.27 1.93 16.05z\" fill=\"#82aec0\"> </path> <path d=\"M70.99 79.54c-.89-6.29.25-20.05.25-20.05c1.41.28 2.79 2.13 2.79 2.13L72.6 82.24s-1.03 1.4-1.61-2.7z\" fill=\"#2f7889\"> </path> <g fill=\"#2f7889\"> <path d=\"M71.85 114.52s-1.34-.79-1.23-3.08c.09-1.84 1.49-9.31 2.27-12.48c.45-1.84 1-1.77 1.24-1.74c.42.04.71.68.35 2.79c-.57 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M79.54 116.93s-1.34-.79-1.23-3.08c.09-1.84 1.46-9.29 2.27-12.46c.47-1.83 1.02-1.79 1.26-1.76c.41.06.67.52.33 2.79c-.52 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M86.45 118.48s-1.34-.79-1.23-3.08c.09-1.84 1.94-11.01 2.27-12.47c.33-1.46.65-2.01 1.17-1.93c.52.08.84.49.42 2.97c-.57 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M99.49 120.15s1.54-.26 2.25-2.43c.58-1.77 2.07-9.32 2.42-12.52c.08-.75.02-2.08-.46-2.2c-.4-.1-.89.03-1.4 2.68c-.62 3.32-2.81 14.47-2.81 14.47z\"> </path> <path d=\"M92.08 119.4s1.54-.26 2.25-2.43s2.32-12.42 2.38-13.25c.08-1.22-.28-1.55-.74-1.44c-.47.1-.8 1.3-1.07 2.66a4939.8 4939.8 0 0 0-2.82 14.46z\"> </path> </g> </g> </g>\n\n<g id=\"SVGRepo_iconCarrier\">\n\n <path d=\"M61 55.99c-.39 1.82-1.3 6.86-1.5 8.69c-.26 2.32-.22 5.44.04 7.95c.2 1.96 1.52 10.39 2.08 13.94c.15.95-.37 1.87-1.26 2.22c-2.87 1.16-9.69 3.66-19.13 5.47c-8.61 1.65-14.05 2.32-16.65 2.58c-1.04.1-1.99-.58-2.21-1.61c-1.24-5.71-5.39-24.15-10.31-37.67c-.63-1.73-7.57-22.37-7.57-22.37c-1.12-3.08-.34-6.07 2.59-7.27c3.01-1.24 5.23.17 6.36 2.84l4.61 12.39c.22.52.7 1.45 1.24 1.3c.58-.17.73-.68.58-1.25c-.99-3.89-5.05-16.67-5.53-19.12c-.66-3.39.36-6.24 3.47-7.05c3.11-.81 5.8 1.41 6.49 3.94c.69 2.53 5.62 19.67 5.62 19.67c.42 1.16 1.57.35 1.46-.26L27.2 17.5c-.82-4.79 1.7-7.69 4.86-7.82c2.54-.1 5.3 1.14 6.12 5.3l4.02 23.89c.28 1.05 1.23.97 1.14-.27l-1.36-20.62c-.28-4.88 1.76-6.43 4.33-6.59c3.85-.24 5.43 1.99 5.76 6.28c.17 2.23 1.83 19.14 1.83 19.14c.02.27.05.72.05.72c1.11-1.35 2.56-2.71 4.86-2.74c2.09-.03 3.78.43 4.79 4.31c.87 3.39-1.57 12.11-2.6 16.89z\" fill=\"#82aec0\"> </path> <path d=\"M47.77 55.79c-.42-6.23.23-17.77 5.96-20.5l.2 2.23c-3.49 4.81-4.51 18.91-4.58 20.86c-.07 1.96-1.33 1.1-1.58-2.59z\" fill=\"#2f7889\"> </path> <g fill=\"#2f7889\"> <path d=\"M28.85 96.3s-1.55-.19-2.35-2.34s-2.74-11.9-2.82-12.73c-.17-1.74.28-1.75.57-1.74c.38.02.83.6 1.28 2.45c.8 3.28 3.32 14.36 3.32 14.36z\"> </path> <path d=\"M36.61 95.08s-1.55-.19-2.35-2.34s-2.69-11.67-2.78-12.49c-.19-1.78.14-1.86.35-1.95c.4-.17.94.27 1.46 2.42c.79 3.28 3.32 14.36 3.32 14.36z\"> </path> <path d=\"M43.64 93.67s-1.55-.19-2.35-2.34c-.62-1.66-2.23-8.54-2.77-11.94c-.21-1.33-.03-2.38.55-2.39c.26-.01.67-.3 1.26 2.31c.73 3.29 3.31 14.36 3.31 14.36z\"> </path> <path d=\"M56.39 90.26s1.31-.84 1.11-3.12c-.16-1.76-1.63-8.69-2.58-12c-.16-.55-.66-1.77-1.32-1.6c-.66.17-.63.87-.32 2.32c.69 3.29 3.11 14.4 3.11 14.4z\"> </path> <path d=\"M49.06 92.34s1.31-.84 1.11-3.12c-.15-1.7-1.52-8.17-2.47-11.6c-.33-1.19-.51-2.22-1.35-2.23c-.72-.01-.71 1.14-.4 2.55c.29 1.41 3.11 14.4 3.11 14.4z\"> </path> </g> <g> <path d=\"M66.81 80.03c.38 1.82 1.24 6.87 1.44 8.7c.24 2.32.17 5.44-.11 7.95c-.21 1.84-1.44 9.38-2.07 13.22a2.92 2.92 0 0 0 1.81 3.21c3.18 1.27 9.66 3.6 18.41 5.34c8.27 1.65 14.07 1.91 17.1 1.89a2.954 2.954 0 0 0 2.88-2.39c1.16-6.06 4.63-22.95 9.49-35.96c.64-1.72 7.75-22.31 7.75-22.31c1.14-3.07.39-6.07-2.53-7.29c-3-1.26-5.23.13-6.39 2.79l-5.32 12.96c-.22.52-.62.68-.91.57c-.29-.11-.31-.41-.15-.99c1.02-3.88 5.01-17.58 5.51-20.02c.59-2.87-.48-5.54-3.58-6.38c-3.1-.83-5.68.9-6.39 3.43c-.71 2.53-5.73 20.88-5.73 20.88c-.16.62-1.36.42-1.11-.63l4.92-23.36c.75-4.63-1.06-7.05-4.32-7.67c-3.25-.62-5.91.86-6.72 5.49c0 0-4.23 23.54-4.38 24.18c-.19.77-1.36.66-1.17-.33l1.86-21.82c.09-4.44-2.25-5.97-5.12-6.01c-4.01-.05-5.61 2.81-5.95 6.73c-.19 2.23-1.98 19.41-1.98 19.41s-1.99-2.56-4.63-2.49c-1.26.03-4.33.67-4.54 4.85c-.17 2.96.94 11.27 1.93 16.05z\" fill=\"#82aec0\"> </path> <path d=\"M70.99 79.54c-.89-6.29.25-20.05.25-20.05c1.41.28 2.79 2.13 2.79 2.13L72.6 82.24s-1.03 1.4-1.61-2.7z\" fill=\"#2f7889\"> </path> <g fill=\"#2f7889\"> <path d=\"M71.85 114.52s-1.34-.79-1.23-3.08c.09-1.84 1.49-9.31 2.27-12.48c.45-1.84 1-1.77 1.24-1.74c.42.04.71.68.35 2.79c-.57 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M79.54 116.93s-1.34-.79-1.23-3.08c.09-1.84 1.46-9.29 2.27-12.46c.47-1.83 1.02-1.79 1.26-1.76c.41.06.67.52.33 2.79c-.52 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M86.45 118.48s-1.34-.79-1.23-3.08c.09-1.84 1.94-11.01 2.27-12.47c.33-1.46.65-2.01 1.17-1.93c.52.08.84.49.42 2.97c-.57 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M99.49 120.15s1.54-.26 2.25-2.43c.58-1.77 2.07-9.32 2.42-12.52c.08-.75.02-2.08-.46-2.2c-.4-.1-.89.03-1.4 2.68c-.62 3.32-2.81 14.47-2.81 14.47z\"> </path> <path d=\"M92.08 119.4s1.54-.26 2.25-2.43s2.32-12.42 2.38-13.25c.08-1.22-.28-1.55-.74-1.44c-.47.1-.8 1.3-1.07 2.66a4939.8 4939.8 0 0 0-2.82 14.46z\"> </path> </g> </g> </g>\n\n</svg>", "winter-clothes": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 128\"><svg viewBox=\"0 0 128 128\" preserveAspectRatio=\"xMidYMid meet\" x=\"0\" y=\"0\" width=\"128\" height=\"128\"><path d=\"M101.53 46.83c1.21-4.29 2.17-10.43 1.02-14.77c-1.61-6.11-3.85-7.03-3.85-7.03s.37-5.88-.97-9.17C92.34 2.6 57.05.71 44.25 8.35C31.56 15.93 28.93 33.2 28.55 41.3c-.39 8.1 6.49 17.28 14.89 23.24c4.9 3.48 14.65-5.55 18.89-7.27c-6.18-6.08-12.35-12.17-18.53-18.25c.72-4.21 2.42-8.47 6.19-11.42c6.81-5.33 35.25-6.07 34.55 4c-.31 4.46-14.03 22.51-21.86 31.6c0 0 .93 20.69-1.6 40.2c12.77 1.47 21 .81 31.75-.74c-.14-9.55.34-8.53.2-18.07c-.1-7.01-.25-14.22-3.07-20.67c-.21-.48-1.29-1.05-1.53-1.52c6.5-3.3 11.03-8.24 13.1-15.57z\" fill=\"#f44336\" /><path d=\"M43.62 29.81c.43-4.94.45-10.29 2.92-14.7c2.64-4.51 11.44-6.08 16.22-6.63c9.07-1.04 24.75.54 25.89 12.05c.4 4-4.11 11.08-4.11 11.08s-.46-2.38-1.81-3.07c-5.97-3.02-12.79-4.3-19.45-3.74c-11.87 1.2-17.11 5.54-19.72 17.23c-.2-4.07-.18-8.16.06-12.22z\" fill=\"#823b1f\" /><path d=\"M94.72 39.83c-1.52-.55-.23-2.5.25-3.58a41.626 41.626 0 0 0 3.42-17.64c.01.47 2.1 1.84 2.22 9.65c.06 3.9-1.54 8.08-4.08 11.05c-.34.38-1.12.82-1.81.52z\" fill=\"#823b1f\" /><path d=\"M49.73 48.37c-1.69-.71-7.71-6.02-9.83-8.62c-4.33-5.31-9.14-12.44-6.23-19.46c1.64 10.68 10.02 19.09 17.79 25.97c1.13.92-.22 2.74-1.73 2.11z\" fill=\"#823b1f\" /><path d=\"M95 118.67c-1.43-5.74-1.89-11.6-2.14-17.48c-10.44 1.55-21.1 1.98-31.57.69c-.99 6.12-.96 10.2-2.78 17.48c-.4 1.62-.76 3.09.68 3.75c.51.23 1.19.06 1.54-.39c2.54-3.18 1.47-9.78 3.39-10.05c3.12-.45.06 8.36.71 10.12c.54 1.48 2.35 1.52 3.01.08c.28-.58.34-1.24.4-1.88c.17-2.03.27-3.18.44-5.21c.09-1.05.11-3.12 1.89-3.09c1.4.02 1.24 2.17 1.28 3.39c.09 3.08-.75 5.98-.28 6.94c.57 1.17 1.98 1.25 2.66.63c1.93-2.35.89-6.22 1.29-9.08c.06-2.76 2.36-3.52 3.08-.68c.35 2.17.18 4.49.01 6.69c-.26 1.48.27 3.87 2.19 3.5c.92-.27 1.23-1.4 1.33-2.36c.25-2.47.08-4.97.19-7.45c-.01-.75.26-1.72 1.17-1.82c2.44-.28 1.96 4.17 2.25 7.79c.14 1.77.09 3.61 1.67 3.65c1.61.04 2.07-1.09 1.93-2.25c-.31-2.67-.96-5.22-.95-8.31c0-.43.21-.9.6-1.07c1.03-.38 1.7.82 1.89 1.68c.75 2.5 1.03 5.04 1.71 7.56c.29 1.05.95 2.36 2.02 2.17c1.97-.69.62-3.45.39-5z\" fill=\"#c62828\" /><path d=\"M63.45 90.38s5.39-13.83 7.81-27.49c1.32-7.48 3.81-13.59 6.74-18.64c-2.94-1.26-5.77-1.63-8.94-1.15c-1.41.21-2.8.6-4.23.71c-3.28.24-5.43-1.09-9.81-.44c-2.98.44-5.02 2.3-6.67 4.49c-1.66 2.19-2.72 4.75-3.69 7.32c-2.55 6.72-5.14 18.06-9.58 26.79c9.68 5.34 28.37 8.41 28.37 8.41z\" fill=\"#ff7555\" /><path d=\"M55.7 62.1c-1.05.22-1.72-1.04-1.69-1.78c.16-5.1 3.25-9.68 6.07-12.76c2.71-2.95 5.77-4.42 9.3-4.43c-2.6 1.39-4.76 3.4-6.72 5.76c-1.78 2.36-3.07 5.07-4.08 7.85c-.54 1.52-1.27 5.03-2.88 5.36z\" fill=\"#823b1f\" /><path d=\"M77.48 64.84c-1.7-1.88-2.08-4.81-2.02-7.44c.16-6.36 3.08-14.6 3.08-14.6c-.87.87-1.67 2.2-2.21 3.35a88.051 88.051 0 0 0-6.85 21.11c-3.21 14.59-6.5 25.63-7.95 30.3c-.11.35.87-.17 1.28-.79c5.47-8.3 7.41-15.5 10.91-24.7c.09-.25.19-.5.38-.69c.24-.25 11.08-3.47 16.95-10.48c-4.21 1.94-8.96 3.5-13.57 3.94z\" fill=\"#823b1f\" /><path d=\"M51.19 85.46c-5.95-1.13-10.2-2.44-15.11-5.49c0 0-4.04 8.04-13.67 13.17c-.41.22-1.77.76-1.41 2.09c.36 1.32 1.93 1.54 2.59 1.43c2.78-.46 4.85-2.65 6.88-4.52c.42-.39 1.45-.98 2.43-.59c.66.27.46 1.02-.08 1.63c-2.45 2.8-5.36 4.75-5.39 4.77c-.83.5-1.67 1.8-.2 2.61c2.84 1.57 6.15-1.83 9.14-5.76c.36-.47 1-1.06 2.04-.62c.84.36.56 1.52.1 2.18c-1.86 2.66-4.18 4.7-4.2 4.72c-.73.64-1.4 2.07-.08 2.87c1.32.81 3.69.24 7.58-6.19c.31-.51.95-1.49 2.12-1.4c1.04.08 1.34.77.72 2.11c-1.32 2.85-2.41 3.49-3.45 4.95c-1.19 1.67-.67 2.44-.01 3.14c.49.52 1.71.63 3.18-.77c.83-.79 1.65-2.74 3.53-5.79c.84-1.36 1.37-1.74 2.5-1.55c1.15.2.89 1.68.21 2.94c-1.21 2.24-2.79 4.28-2.89 4.39c-1.11 1.2-1 2.43-.25 3.03c.73.58 2.33.34 2.94-.43c.61-.77 1.21-.98 3.07-5.43c.69-1.65 1.22-3.1 2.26-3.13c1.51-.03 1.19 1.34.76 3.05c-.7 2.8-2.63 5.69-2.65 5.72c-.85 1.71-.74 2.83.41 3.18c1.5.45 2.74-.57 3.92-3.18c.19-.43 4.89-13.16 5.69-19.6c-.01.03-3.89-1.85-12.68-3.53z\" fill=\"#f44336\" /></svg><svg viewBox=\"-21.76 -21.76 171.52 171.52\" preserveAspectRatio=\"xMidYMid meet\" fill=\"#3e3737\" stroke=\"#3e3737\" stroke-width=\"1.28\" x=\"128\" y=\"0\" width=\"128\" height=\"128\">\n\n<g id=\"SVGRepo_bgCarrier\" stroke-width=\"0\" />\n\n<g id=\"SVGRepo_tracerCarrier\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#CCCCCC\" stroke-width=\"10.751999999999999\">\n\n <path d=\"M61 55.99c-.39 1.82-1.3 6.86-1.5 8.69c-.26 2.32-.22 5.44.04 7.95c.2 1.96 1.52 10.39 2.08 13.94c.15.95-.37 1.87-1.26 2.22c-2.87 1.16-9.69 3.66-19.13 5.47c-8.61 1.65-14.05 2.32-16.65 2.58c-1.04.1-1.99-.58-2.21-1.61c-1.24-5.71-5.39-24.15-10.31-37.67c-.63-1.73-7.57-22.37-7.57-22.37c-1.12-3.08-.34-6.07 2.59-7.27c3.01-1.24 5.23.17 6.36 2.84l4.61 12.39c.22.52.7 1.45 1.24 1.3c.58-.17.73-.68.58-1.25c-.99-3.89-5.05-16.67-5.53-19.12c-.66-3.39.36-6.24 3.47-7.05c3.11-.81 5.8 1.41 6.49 3.94c.69 2.53 5.62 19.67 5.62 19.67c.42 1.16 1.57.35 1.46-.26L27.2 17.5c-.82-4.79 1.7-7.69 4.86-7.82c2.54-.1 5.3 1.14 6.12 5.3l4.02 23.89c.28 1.05 1.23.97 1.14-.27l-1.36-20.62c-.28-4.88 1.76-6.43 4.33-6.59c3.85-.24 5.43 1.99 5.76 6.28c.17 2.23 1.83 19.14 1.83 19.14c.02.27.05.72.05.72c1.11-1.35 2.56-2.71 4.86-2.74c2.09-.03 3.78.43 4.79 4.31c.87 3.39-1.57 12.11-2.6 16.89z\" fill=\"#82aec0\"> </path> <path d=\"M47.77 55.79c-.42-6.23.23-17.77 5.96-20.5l.2 2.23c-3.49 4.81-4.51 18.91-4.58 20.86c-.07 1.96-1.33 1.1-1.58-2.59z\" fill=\"#2f7889\"> </path> <g fill=\"#2f7889\"> <path d=\"M28.85 96.3s-1.55-.19-2.35-2.34s-2.74-11.9-2.82-12.73c-.17-1.74.28-1.75.57-1.74c.38.02.83.6 1.28 2.45c.8 3.28 3.32 14.36 3.32 14.36z\"> </path> <path d=\"M36.61 95.08s-1.55-.19-2.35-2.34s-2.69-11.67-2.78-12.49c-.19-1.78.14-1.86.35-1.95c.4-.17.94.27 1.46 2.42c.79 3.28 3.32 14.36 3.32 14.36z\"> </path> <path d=\"M43.64 93.67s-1.55-.19-2.35-2.34c-.62-1.66-2.23-8.54-2.77-11.94c-.21-1.33-.03-2.38.55-2.39c.26-.01.67-.3 1.26 2.31c.73 3.29 3.31 14.36 3.31 14.36z\"> </path> <path d=\"M56.39 90.26s1.31-.84 1.11-3.12c-.16-1.76-1.63-8.69-2.58-12c-.16-.55-.66-1.77-1.32-1.6c-.66.17-.63.87-.32 2.32c.69 3.29 3.11 14.4 3.11 14.4z\"> </path> <path d=\"M49.06 92.34s1.31-.84 1.11-3.12c-.15-1.7-1.52-8.17-2.47-11.6c-.33-1.19-.51-2.22-1.35-2.23c-.72-.01-.71 1.14-.4 2.55c.29 1.41 3.11 14.4 3.11 14.4z\"> </path> </g> <g> <path d=\"M66.81 80.03c.38 1.82 1.24 6.87 1.44 8.7c.24 2.32.17 5.44-.11 7.95c-.21 1.84-1.44 9.38-2.07 13.22a2.92 2.92 0 0 0 1.81 3.21c3.18 1.27 9.66 3.6 18.41 5.34c8.27 1.65 14.07 1.91 17.1 1.89a2.954 2.954 0 0 0 2.88-2.39c1.16-6.06 4.63-22.95 9.49-35.96c.64-1.72 7.75-22.31 7.75-22.31c1.14-3.07.39-6.07-2.53-7.29c-3-1.26-5.23.13-6.39 2.79l-5.32 12.96c-.22.52-.62.68-.91.57c-.29-.11-.31-.41-.15-.99c1.02-3.88 5.01-17.58 5.51-20.02c.59-2.87-.48-5.54-3.58-6.38c-3.1-.83-5.68.9-6.39 3.43c-.71 2.53-5.73 20.88-5.73 20.88c-.16.62-1.36.42-1.11-.63l4.92-23.36c.75-4.63-1.06-7.05-4.32-7.67c-3.25-.62-5.91.86-6.72 5.49c0 0-4.23 23.54-4.38 24.18c-.19.77-1.36.66-1.17-.33l1.86-21.82c.09-4.44-2.25-5.97-5.12-6.01c-4.01-.05-5.61 2.81-5.95 6.73c-.19 2.23-1.98 19.41-1.98 19.41s-1.99-2.56-4.63-2.49c-1.26.03-4.33.67-4.54 4.85c-.17 2.96.94 11.27 1.93 16.05z\" fill=\"#82aec0\"> </path> <path d=\"M70.99 79.54c-.89-6.29.25-20.05.25-20.05c1.41.28 2.79 2.13 2.79 2.13L72.6 82.24s-1.03 1.4-1.61-2.7z\" fill=\"#2f7889\"> </path> <g fill=\"#2f7889\"> <path d=\"M71.85 114.52s-1.34-.79-1.23-3.08c.09-1.84 1.49-9.31 2.27-12.48c.45-1.84 1-1.77 1.24-1.74c.42.04.71.68.35 2.79c-.57 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M79.54 116.93s-1.34-.79-1.23-3.08c.09-1.84 1.46-9.29 2.27-12.46c.47-1.83 1.02-1.79 1.26-1.76c.41.06.67.52.33 2.79c-.52 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M86.45 118.48s-1.34-.79-1.23-3.08c.09-1.84 1.94-11.01 2.27-12.47c.33-1.46.65-2.01 1.17-1.93c.52.08.84.49.42 2.97c-.57 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M99.49 120.15s1.54-.26 2.25-2.43c.58-1.77 2.07-9.32 2.42-12.52c.08-.75.02-2.08-.46-2.2c-.4-.1-.89.03-1.4 2.68c-.62 3.32-2.81 14.47-2.81 14.47z\"> </path> <path d=\"M92.08 119.4s1.54-.26 2.25-2.43s2.32-12.42 2.38-13.25c.08-1.22-.28-1.55-.74-1.44c-.47.1-.8 1.3-1.07 2.66a4939.8 4939.8 0 0 0-2.82 14.46z\"> </path> </g> </g> </g>\n\n<g id=\"SVGRepo_iconCarrier\">\n\n <path d=\"M61 55.99c-.39 1.82-1.3 6.86-1.5 8.69c-.26 2.32-.22 5.44.04 7.95c.2 1.96 1.52 10.39 2.08 13.94c.15.95-.37 1.87-1.26 2.22c-2.87 1.16-9.69 3.66-19.13 5.47c-8.61 1.65-14.05 2.32-16.65 2.58c-1.04.1-1.99-.58-2.21-1.61c-1.24-5.71-5.39-24.15-10.31-37.67c-.63-1.73-7.57-22.37-7.57-22.37c-1.12-3.08-.34-6.07 2.59-7.27c3.01-1.24 5.23.17 6.36 2.84l4.61 12.39c.22.52.7 1.45 1.24 1.3c.58-.17.73-.68.58-1.25c-.99-3.89-5.05-16.67-5.53-19.12c-.66-3.39.36-6.24 3.47-7.05c3.11-.81 5.8 1.41 6.49 3.94c.69 2.53 5.62 19.67 5.62 19.67c.42 1.16 1.57.35 1.46-.26L27.2 17.5c-.82-4.79 1.7-7.69 4.86-7.82c2.54-.1 5.3 1.14 6.12 5.3l4.02 23.89c.28 1.05 1.23.97 1.14-.27l-1.36-20.62c-.28-4.88 1.76-6.43 4.33-6.59c3.85-.24 5.43 1.99 5.76 6.28c.17 2.23 1.83 19.14 1.83 19.14c.02.27.05.72.05.72c1.11-1.35 2.56-2.71 4.86-2.74c2.09-.03 3.78.43 4.79 4.31c.87 3.39-1.57 12.11-2.6 16.89z\" fill=\"#82aec0\"> </path> <path d=\"M47.77 55.79c-.42-6.23.23-17.77 5.96-20.5l.2 2.23c-3.49 4.81-4.51 18.91-4.58 20.86c-.07 1.96-1.33 1.1-1.58-2.59z\" fill=\"#2f7889\"> </path> <g fill=\"#2f7889\"> <path d=\"M28.85 96.3s-1.55-.19-2.35-2.34s-2.74-11.9-2.82-12.73c-.17-1.74.28-1.75.57-1.74c.38.02.83.6 1.28 2.45c.8 3.28 3.32 14.36 3.32 14.36z\"> </path> <path d=\"M36.61 95.08s-1.55-.19-2.35-2.34s-2.69-11.67-2.78-12.49c-.19-1.78.14-1.86.35-1.95c.4-.17.94.27 1.46 2.42c.79 3.28 3.32 14.36 3.32 14.36z\"> </path> <path d=\"M43.64 93.67s-1.55-.19-2.35-2.34c-.62-1.66-2.23-8.54-2.77-11.94c-.21-1.33-.03-2.38.55-2.39c.26-.01.67-.3 1.26 2.31c.73 3.29 3.31 14.36 3.31 14.36z\"> </path> <path d=\"M56.39 90.26s1.31-.84 1.11-3.12c-.16-1.76-1.63-8.69-2.58-12c-.16-.55-.66-1.77-1.32-1.6c-.66.17-.63.87-.32 2.32c.69 3.29 3.11 14.4 3.11 14.4z\"> </path> <path d=\"M49.06 92.34s1.31-.84 1.11-3.12c-.15-1.7-1.52-8.17-2.47-11.6c-.33-1.19-.51-2.22-1.35-2.23c-.72-.01-.71 1.14-.4 2.55c.29 1.41 3.11 14.4 3.11 14.4z\"> </path> </g> <g> <path d=\"M66.81 80.03c.38 1.82 1.24 6.87 1.44 8.7c.24 2.32.17 5.44-.11 7.95c-.21 1.84-1.44 9.38-2.07 13.22a2.92 2.92 0 0 0 1.81 3.21c3.18 1.27 9.66 3.6 18.41 5.34c8.27 1.65 14.07 1.91 17.1 1.89a2.954 2.954 0 0 0 2.88-2.39c1.16-6.06 4.63-22.95 9.49-35.96c.64-1.72 7.75-22.31 7.75-22.31c1.14-3.07.39-6.07-2.53-7.29c-3-1.26-5.23.13-6.39 2.79l-5.32 12.96c-.22.52-.62.68-.91.57c-.29-.11-.31-.41-.15-.99c1.02-3.88 5.01-17.58 5.51-20.02c.59-2.87-.48-5.54-3.58-6.38c-3.1-.83-5.68.9-6.39 3.43c-.71 2.53-5.73 20.88-5.73 20.88c-.16.62-1.36.42-1.11-.63l4.92-23.36c.75-4.63-1.06-7.05-4.32-7.67c-3.25-.62-5.91.86-6.72 5.49c0 0-4.23 23.54-4.38 24.18c-.19.77-1.36.66-1.17-.33l1.86-21.82c.09-4.44-2.25-5.97-5.12-6.01c-4.01-.05-5.61 2.81-5.95 6.73c-.19 2.23-1.98 19.41-1.98 19.41s-1.99-2.56-4.63-2.49c-1.26.03-4.33.67-4.54 4.85c-.17 2.96.94 11.27 1.93 16.05z\" fill=\"#82aec0\"> </path> <path d=\"M70.99 79.54c-.89-6.29.25-20.05.25-20.05c1.41.28 2.79 2.13 2.79 2.13L72.6 82.24s-1.03 1.4-1.61-2.7z\" fill=\"#2f7889\"> </path> <g fill=\"#2f7889\"> <path d=\"M71.85 114.52s-1.34-.79-1.23-3.08c.09-1.84 1.49-9.31 2.27-12.48c.45-1.84 1-1.77 1.24-1.74c.42.04.71.68.35 2.79c-.57 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M79.54 116.93s-1.34-.79-1.23-3.08c.09-1.84 1.46-9.29 2.27-12.46c.47-1.83 1.02-1.79 1.26-1.76c.41.06.67.52.33 2.79c-.52 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M86.45 118.48s-1.34-.79-1.23-3.08c.09-1.84 1.94-11.01 2.27-12.47c.33-1.46.65-2.01 1.17-1.93c.52.08.84.49.42 2.97c-.57 3.34-2.63 14.51-2.63 14.51z\"> </path> <path d=\"M99.49 120.15s1.54-.26 2.25-2.43c.58-1.77 2.07-9.32 2.42-12.52c.08-.75.02-2.08-.46-2.2c-.4-.1-.89.03-1.4 2.68c-.62 3.32-2.81 14.47-2.81 14.47z\"> </path> <path d=\"M92.08 119.4s1.54-.26 2.25-2.43s2.32-12.42 2.38-13.25c.08-1.22-.28-1.55-.74-1.44c-.47.1-.8 1.3-1.07 2.66a4939.8 4939.8 0 0 0-2.82 14.46z\"> </path> </g> </g> </g>\n\n</svg></svg>", "sunscreen": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 500 500\" xml:space=\"preserve\">\n\n<g id=\"sunblock\">\n\n<path d=\"M187.67,389.75h124.67v52.28c0,13.86-11.24,25.1-25.1,25.1h-74.47c-13.86,0-25.1-11.24-25.1-25.1V389.75z\" fill=\"#F0E3CE\" />\n\n<g>\n\n<path d=\"M312.4,389.75H187.74c-3.03,0-5.59-2.25-5.98-5.26L138.52,46.91c-0.95-7.45,4.85-14.05,12.37-14.05h198.23    c7.51,0,13.32,6.59,12.37,14.05l-43.11,337.58C317.99,387.5,315.43,389.75,312.4,389.75z\" fill=\"#FF9000\" />\n\n<g>\n\n<g>\n\n<path d=\"M249.96,162.62c-18.48,0-33.51-15.03-33.51-33.51s15.03-33.51,33.51-33.51s33.51,15.03,33.51,33.51      S268.44,162.62,249.96,162.62z M249.96,98.59c-16.82,0-30.51,13.69-30.51,30.51s13.69,30.51,30.51,30.51      s30.51-13.69,30.51-30.51S266.78,98.59,249.96,98.59z\" fill=\"#FFE940\" />\n\n</g>\n\n<g>\n\n<g>\n\n<path d=\"M254.83,86.38h-9.74c-1.58,0-3-0.82-3.79-2.19c-0.79-1.37-0.79-3,0-4.37l4.87-8.43       c0.79-1.37,2.21-2.19,3.79-2.19s3,0.82,3.79,2.19l4.87,8.43c0.79,1.37,0.79,3,0,4.37C257.83,85.56,256.41,86.38,254.83,86.38z        M249.96,72.2c-0.24,0-0.83,0.07-1.19,0.69l-4.87,8.43c-0.36,0.62-0.12,1.17,0,1.37s0.47,0.69,1.19,0.69h9.74       c0.72,0,1.07-0.48,1.19-0.69s0.36-0.75,0-1.37l-4.87-8.43C250.79,72.27,250.2,72.2,249.96,72.2z\" fill=\"#FFE940\" />\n\n</g>\n\n<g>\n\n<path d=\"M284.13,101.02c-1.06,0-2.09-0.39-2.91-1.13l-7.24-6.51c-1.18-1.06-1.68-2.61-1.35-4.16       c0.33-1.55,1.42-2.76,2.92-3.25l9.26-3.01c1.51-0.49,3.1-0.15,4.28,0.91c1.18,1.06,1.68,2.61,1.35,4.16l-2.02,9.52       c-0.33,1.55-1.42,2.76-2.92,3.25C285.05,100.95,284.59,101.02,284.13,101.02z M286.18,85.74c-0.13,0-0.28,0.02-0.44,0.07       l-9.26,3.01c-0.68,0.22-0.87,0.79-0.92,1.02s-0.11,0.83,0.43,1.31l7.24,6.51c0.53,0.48,1.12,0.36,1.34,0.29       c0.23-0.07,0.77-0.32,0.92-1.02l2.02-9.52c0.15-0.7-0.25-1.15-0.42-1.31C286.95,85.97,286.63,85.74,286.18,85.74z\" fill=\"#FFE940\" />\n\n</g>\n\n<g>\n\n<path d=\"M297.23,130.77c-0.55,0-1.11-0.11-1.65-0.32c-1.47-0.59-2.47-1.88-2.69-3.45l-1.35-9.64       c-0.22-1.57,0.39-3.08,1.64-4.06c1.25-0.97,2.87-1.2,4.33-0.61l9.03,3.65c1.46,0.59,2.47,1.88,2.69,3.45       c0.22,1.57-0.39,3.08-1.64,4.06h0l-7.67,5.99C299.12,130.46,298.18,130.77,297.23,130.77z M295.85,115.37       c-0.4,0-0.71,0.19-0.84,0.3c-0.19,0.15-0.61,0.56-0.51,1.27l1.35,9.64c0.1,0.71,0.62,0.99,0.85,1.08       c0.22,0.09,0.8,0.25,1.36-0.19l7.67-5.99c0.56-0.44,0.55-1.04,0.51-1.27c-0.03-0.24-0.18-0.81-0.84-1.08l-9.03-3.65       C296.19,115.4,296.01,115.37,295.85,115.37z\" fill=\"#FFE940\" />\n\n</g>\n\n<g>\n\n<path d=\"M296.87,163.14c-0.09,0-0.17,0-0.26-0.01l-9.72-0.56c-1.58-0.09-2.95-0.99-3.66-2.4       c-0.71-1.41-0.62-3.04,0.25-4.37l5.35-8.14c0.87-1.32,2.33-2.05,3.91-1.97c1.58,0.09,2.95,0.99,3.66,2.4l4.38,8.7       c0.71,1.41,0.62,3.04-0.25,4.37C299.69,162.42,298.34,163.14,296.87,163.14z M292.48,148.7c-0.27,0-0.79,0.08-1.15,0.62       l-5.35,8.14c-0.39,0.6-0.19,1.16-0.08,1.37c0.11,0.21,0.43,0.71,1.15,0.75l9.72,0.56c0.73,0.04,1.1-0.42,1.23-0.62       c0.13-0.2,0.4-0.73,0.08-1.37l-4.38-8.7c-0.32-0.64-0.91-0.74-1.15-0.75C292.54,148.7,292.51,148.7,292.48,148.7z\" fill=\"#FFE940\" />\n\n</g>\n\n<g>\n\n<path d=\"M270.3,184.86c-0.98,0-1.93-0.33-2.73-0.97l-7.58-6.11c-1.23-0.99-1.82-2.52-1.58-4.08       c0.24-1.56,1.27-2.84,2.74-3.41l9.08-3.51c1.47-0.57,3.09-0.32,4.32,0.67c1.23,0.99,1.82,2.52,1.58,4.08l-1.5,9.62       c-0.24,1.56-1.27,2.84-2.74,3.41C271.37,184.77,270.83,184.86,270.3,184.86z M271.81,169.48c-0.15,0-0.32,0.03-0.5,0.1       l-9.08,3.51c-0.67,0.26-0.82,0.83-0.86,1.07c-0.04,0.24-0.06,0.83,0.5,1.28l7.58,6.11c0.56,0.45,1.14,0.3,1.36,0.21       c0.22-0.09,0.75-0.36,0.86-1.07l1.5-9.62c0.11-0.71-0.31-1.13-0.5-1.28C272.53,169.68,272.23,169.48,271.81,169.48z\" fill=\"#FFE940\" />\n\n</g>\n\n<g>\n\n<path d=\"M215.3,101.31c-0.46,0-0.92-0.07-1.37-0.22c-1.5-0.49-2.6-1.71-2.93-3.25l-2.02-9.53       c-0.33-1.55,0.18-3.1,1.35-4.16s2.77-1.4,4.28-0.91l9.26,3.01c1.5,0.49,2.6,1.71,2.92,3.25c0.33,1.55-0.18,3.1-1.35,4.16       l-7.24,6.51C217.38,100.93,216.36,101.31,215.3,101.31z M213.25,86.03c-0.45,0-0.77,0.23-0.91,0.36       c-0.18,0.16-0.57,0.61-0.42,1.31l2.02,9.53c0.15,0.7,0.69,0.95,0.92,1.02c0.23,0.07,0.81,0.19,1.34-0.28l7.24-6.51       c0.53-0.48,0.47-1.07,0.42-1.31s-0.24-0.8-0.92-1.02l-9.26-3.01C213.53,86.05,213.38,86.03,213.25,86.03z\" fill=\"#FFE940\" />\n\n</g>\n\n<g>\n\n<path d=\"M202.69,131.1c-0.98,0-1.93-0.33-2.73-0.97l-7.58-6.11c-1.23-0.99-1.82-2.52-1.58-4.08       c0.24-1.56,1.27-2.84,2.74-3.41l9.08-3.51c1.47-0.57,3.09-0.32,4.32,0.67c1.23,0.99,1.82,2.52,1.58,4.08l-1.5,9.62       c-0.24,1.56-1.27,2.84-2.74,3.41C203.76,131,203.22,131.1,202.69,131.1z M204.21,115.72c-0.15,0-0.32,0.03-0.5,0.1l-9.08,3.51       c-0.67,0.26-0.82,0.83-0.86,1.07c-0.04,0.24-0.06,0.83,0.5,1.28l7.58,6.11c0.56,0.45,1.14,0.3,1.36,0.21       c0.22-0.09,0.75-0.36,0.86-1.07l1.5-9.62c0.11-0.71-0.31-1.13-0.5-1.28C204.92,115.92,204.62,115.72,204.21,115.72z\" fill=\"#FFE940\" />\n\n</g>\n\n<g>\n\n<path d=\"M202.68,162.34c-1.5,0-2.87-0.75-3.68-2.02c-0.85-1.33-0.92-2.97-0.19-4.37l4.49-8.64       c0.73-1.4,2.11-2.28,3.69-2.35c1.58-0.07,3.03,0.69,3.88,2.02l5.23,8.21c0.85,1.33,0.92,2.97,0.19,4.37       c-0.73,1.4-2.11,2.28-3.69,2.35l-9.73,0.43C202.81,162.34,202.74,162.34,202.68,162.34z M207.18,147.96c-0.02,0-0.04,0-0.06,0       c-0.24,0.01-0.83,0.1-1.16,0.74l-4.49,8.64c-0.33,0.64-0.07,1.17,0.06,1.37c0.13,0.2,0.47,0.66,1.22,0.63l9.73-0.43       c0.71-0.03,1.05-0.53,1.16-0.74c0.11-0.21,0.32-0.77-0.06-1.37l-5.23-8.21C207.98,148.04,207.45,147.96,207.18,147.96z\" fill=\"#FFE940\" />\n\n</g>\n\n<g>\n\n<path d=\"M233.46,186.21c-0.46,0-0.92-0.07-1.37-0.22c-1.5-0.49-2.6-1.71-2.92-3.25l-2.02-9.53       c-0.33-1.55,0.18-3.1,1.36-4.16c1.17-1.06,2.77-1.4,4.28-0.91l9.26,3.01c1.5,0.49,2.6,1.71,2.92,3.25       c0.33,1.55-0.18,3.1-1.35,4.16l-7.24,6.51C235.55,185.83,234.52,186.21,233.46,186.21z M231.42,170.93       c-0.45,0-0.77,0.23-0.91,0.36c-0.18,0.16-0.57,0.61-0.43,1.31l2.02,9.53c0.15,0.7,0.69,0.95,0.92,1.02       c0.23,0.07,0.81,0.19,1.34-0.28l7.24-6.51c0.53-0.48,0.47-1.07,0.42-1.31s-0.24-0.8-0.92-1.02l-9.26-3.01       C231.7,170.95,231.55,170.93,231.42,170.93z\" fill=\"#FFE940\" />\n\n</g>\n\n</g>\n\n</g>\n\n</g>\n\n</g>\n\n</svg>"};
let svgInstanceId = 0;

const state = {
  busy: false,
  current: null,
  unit: readStorage(UNIT_KEY, "celsius") === "fahrenheit" ? "fahrenheit" : "celsius",
  recent: [],
  effectsEnabled: readStorage(EFFECTS_KEY,
    !(typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches)) !== false,
};

function weatherIconName(code, isDay = true, wind = 0) {
  const mood = weatherMood(code);
  if (mood === "rain" && wind >= 55) return "umbrella-wind-alt";
  if (mood === "rain" && wind >= 35) return "umbrella-wind";
  if (mood === "clear") return isDay ? "sun-day" : "moon";
  if ([1, 2].includes(code)) return isDay ? "claud-sun-day" : "cloud-night";
  if (mood === "clouds") return "claudy";
  if (mood === "rain") return isDay && [80, 81].includes(code) ? "rain-sun-day" : "rain";
  if (mood === "snow") return "snow";
  if (mood === "storm") return "thunderstorms";
  return mood === "fog" ? "fog" : "unknown";
}

function windIconName(kmh) {
  if (!Number.isFinite(kmh)) return "wind";
  const knots = Math.round(kmh / 1.852);
  if (knots >= 64) return "wind-beaufort-12";
  return knots >= 11 && knots <= 16 ? "wind-beaufort-4" : "wind";
}

function renderSvg(container, name) {
  const svg = new DOMParser().parseFromString(SVG_ICONS[name] || SVG_ICONS.unknown, "image/svg+xml").documentElement;
  const prefix = "weather-svg-" + (++svgInstanceId) + "-";
  const nodes = [svg, ...svg.querySelectorAll("*")];
  const ids = new Map();
  nodes.forEach((node) => {
    if (node.hasAttribute("id")) ids.set(node.getAttribute("id"), prefix + ids.size);
  });
  nodes.forEach((node) => {
    [...node.attributes].forEach((attribute) => {
      let value = attribute.value.replace(/url\(#([^)]*)\)/g, (match, id) => ids.has(id) ? "url(#" + ids.get(id) + ")" : match);
      if (attribute.name === "id") value = ids.get(value);
      if (attribute.localName === "href" && value.startsWith("#") && ids.has(value.slice(1))) value = "#" + ids.get(value.slice(1));
      node.setAttribute(attribute.name, value);
    });
  });
  svg.classList.add("weather-svg");
  if (name.startsWith("wind")) svg.classList.add("wind-svg");
  svg.setAttribute("data-icon", name);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  container.replaceChildren(svg);
}

function syncSvgMotion() {
  document.querySelectorAll("svg.weather-svg").forEach((svg) => {
    if (typeof svg.pauseAnimations !== "function") return;
    if (state.effectsEnabled && svg.getAttribute("data-static") !== "true") svg.unpauseAnimations();
    else {
      if (svg.getCurrentTime() < .05) svg.setCurrentTime(1);
      svg.pauseAnimations();
    }
  });
}

// Local time and weekly summary
function localClock(data, instant = new Date()) {
  try {
    if (typeof data.timezone === "string") {
      const parts = new Intl.DateTimeFormat("en-GB", { timeZone: data.timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(instant);
      return { hour: Number(parts.find((x) => x.type === "hour").value), minute: Number(parts.find((x) => x.type === "minute").value) };
    }
  } catch {                                                                                       }
  const time = data.current.time.split("T")[1];
  return { hour: Number(time.slice(0, 2)), minute: Number(time.slice(3, 5)) };
}

function timeIcon(hour) {
  if (hour < 6) return { icon: "time-late-night", label: "نیمه‌شب" };
  if (hour < 9) return { icon: "time-morning", label: "صبح" };
  if (hour < 12) return { icon: "time-late-morning", label: "پیش از ظهر" };
  if (hour < 15) return { icon: "sun-day", label: "ظهر" };
  if (hour < 18) return { icon: "time-late-afternoon", label: "بعدازظهر" };
  if (hour < 21) return { icon: "time-evening", label: "عصر" };
  return { icon: "time-late-evening", label: "شب" };
}

function renderTimeBadge() {
  if (!state.current) return;
  const clock = localClock(state.current.data);
  const info = timeIcon(clock.hour);
  if (elements.timeBadge.getAttribute("data-time-icon") !== info.icon) {
    renderSvg(elements.timeBadge, info.icon);
    elements.timeBadge.setAttribute("data-time-icon", info.icon);
    syncSvgMotion();
  }
  const time = String(clock.hour).padStart(2, "0") + ":" + String(clock.minute).padStart(2, "0");
  const label = info.label + " · ساعت " + time.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[digit]) + " به وقت " + state.current.city.name;
  elements.timeBadge.title = label;
  elements.timeBadge.setAttribute("aria-label", label);
}

function weeklyExtremes(daily) {
  const highs = daily.temperature_2m_max.slice(0, 7);
  const lows = daily.temperature_2m_min.slice(0, 7);
  const validHigh = highs.filter(Number.isFinite);
  const validLow = lows.filter(Number.isFinite);
  return { warm: validHigh.length ? highs.indexOf(Math.max(...validHigh)) : -1,
    cold: validLow.length ? lows.lastIndexOf(Math.min(...validLow)) : -1 };
}

function weeklyMean(data, field) {
  const hourly = data.hourly;
  if (!hourly || !Array.isArray(hourly.time) || !Array.isArray(hourly[field])) return null;
  const dates = data.daily.time.slice(0, 7);
  const counts = new Map(dates.map((date) => [date, 0]));
  const values = [];
  let invalid = false;
  hourly.time.forEach((time, index) => {
    if (typeof time !== "string" || !counts.has(time.slice(0, 10))) return;
    const value = hourly[field][index];
    if (!Number.isFinite(value)) invalid = true;
    else { values.push(value); counts.set(time.slice(0, 10), counts.get(time.slice(0, 10)) + 1); }
  });
  if (invalid || [...counts.values()].some((count) => count < 23 || count > 25)) return null;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function weekdayLabel(date) {
  return forecastDate(date).toLocaleDateString("fa-IR", { weekday: "long", timeZone: "UTC" });
}

function weatherRecommendations(data) {
  const d = data.daily;
  const days = d.time.slice(0, 7).map((date, index) => ({ index, name: weekdayLabel(date), code: d.weather_code[index], probability: d.precipitation_probability_max[index], low: d.temperature_2m_min[index], uv: d.uv_index_max?.[index] }));
  const tips = [];
  const snowCodes = [71, 73, 75, 77, 85, 86];
  const rainy = days.filter((day) => !snowCodes.includes(day.code) && Number.isFinite(day.probability) && day.probability >= 60).sort((a, b) => b.probability - a.probability)[0];
  if (rainy) tips.push({ icon: "umbrella", text: rainy.name + " احتمال بارش بالاست؛ اگه بیرون می‌ری، چترت یادت نره." });
  const sunny = days.filter((day) => Number.isFinite(day.uv) && day.uv >= 3).sort((a, b) => b.uv - a.uv)[0];
  if (sunny) tips.push({ icon: "sunscreen", text: sunny.name + " شاخص UV به " + formatNumber(sunny.uv, 1) + " می‌رسه؛ اگه حوالی ظهر بیرون می‌ری، ضدآفتاب رو یادت نره." });
  const snowy = days.filter((day) => snowCodes.includes(day.code)).sort((a, b) => (a.low ?? Infinity) - (b.low ?? Infinity))[0];
  if (snowy) tips.push({ icon: "winter-clothes", text: snowy.name + " احتمال هوای برفی داریم؛ شال و کلاهت رو برای بیرون رفتن بردار." });
  else {
    const cold = days.filter((day) => Number.isFinite(day.low) && day.low <= 5).sort((a, b) => a.low - b.low)[0];
    if (cold) tips.push({ icon: "winter-clothes", text: cold.name + " کمینهٔ دما " + formatTemperature(cold.low) + " پیش‌بینی شده؛ برای ساعت‌های سرد، لباس گرمت یادت نره." });
  }
  return tips.length ? tips : [{ text: "قبل از بیرون رفتن، یک نگاه دوباره به پیش‌بینی همون روز بنداز." }];
}

function renderWeeklyInsights() {
  const data = state.current.data;
  const meanTemperature = weeklyMean(data, "temperature_2m");
  const meanHumidity = weeklyMean(data, "relative_humidity_2m");
  elements.meanTemperature.textContent = formatTemperature(meanTemperature);
  elements.meanHumidity.textContent = Number.isFinite(meanHumidity) ? formatNumber(meanHumidity) + "٪" : "—";
  elements.meanTemperature.title = Number.isFinite(meanTemperature) ? "میانگین پیش‌بینی ساعتی هفت روز" : "دادهٔ ساعتی کافی موجود نیست";
  elements.meanHumidity.title = Number.isFinite(meanHumidity) ? "میانگین پیش‌بینی ساعتی هفت روز" : "دادهٔ ساعتی کافی موجود نیست";
  elements.tips.replaceChildren();
  weatherRecommendations(data).forEach((tip) => {
    const item = makeElement("li", "weather-tip" + (tip.icon ? " has-icon" : ""));
    if (tip.icon) {
      const icon = makeElement("span", "tip-icon" + (tip.icon === "winter-clothes" ? " tip-icon-winter" : ""));
      icon.setAttribute("aria-hidden", "true");
      renderSvg(icon, tip.icon);
      icon.querySelector("svg").setAttribute("data-static", "true");
      item.append(icon);
    }
    item.append(makeElement("p", "", tip.text));
    elements.tips.append(item);
  });
  elements.insights.hidden = false;
}

function resetSearch() {
  if (state.busy) return;
  clearWeather();
  state.recent = [];
  try { localStorage.removeItem(RECENT_KEY); } catch {                                                                   }
  renderRecentCities();
  elements.results.replaceChildren();
  elements.resultsSection.hidden = true;
  elements.input.value = "";
  elements.input.setAttribute("aria-invalid", "false");
  setPageView("search");
  showMessage("نام شهر جدید رو وارد کن.");
  elements.input.focus();
  document.defaultView?.scrollTo({ top: 0, behavior: state.effectsEnabled ? "smooth" : "auto" });
}

// Page state and effects
function setPageView(view) {
  elements.sky.setAttribute("data-view", view);
}

function weatherMood(code) {
  if ([95, 96, 99].includes(code)) return "storm";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
  if ([45, 48].includes(code)) return "fog";
  if ([1, 2, 3].includes(code)) return "clouds";
  return code === 0 ? "clear" : "cosmic";
}

function initializeAtmosphere() {
  for (let index = 0; index < 36; index += 1) {
    elements.rainLayer.append(makeElement("span", "raindrop"));
    if (index < 24) elements.snowLayer.append(makeElement("span", "snowflake"));
  }
  renderEffectsPreference();
  elements.effectsToggle.addEventListener("click", toggleEffects);
}

function renderAtmosphere(current) {
  elements.sky.setAttribute("data-weather", current ? weatherMood(current.weather_code) : "cosmic");
  if (current) elements.sky.setAttribute("data-time", current.is_day === 1 ? "day" : "night");

  const speed = current && Number.isFinite(current.wind_speed_10m) ? current.wind_speed_10m : 0;
  elements.sky.setAttribute("data-wind", speed >= 35 ? "strong" : speed >= 20 ? "breezy" : "calm");
}

function toggleEffects() {
  state.effectsEnabled = !state.effectsEnabled;
  writeStorage(EFFECTS_KEY, state.effectsEnabled);
  renderEffectsPreference();
}

function renderEffectsPreference() {
  elements.sky.setAttribute("data-effects", state.effectsEnabled ? "on" : "off");
  elements.effectsToggle.setAttribute("aria-pressed", String(state.effectsEnabled));
  elements.effectsLabel.textContent = state.effectsEnabled ? "افکت روشن" : "افکت خاموش";
  syncSvgMotion();
  elements.effectsToggle.title = state.effectsEnabled ? "خاموش‌کردن افکت‌های متحرک هوا" : "روشن‌کردن افکت‌های متحرک هوا";
}

// Storage
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isValidCity(city) {
  return city && typeof city.name === "string" && city.name.trim().length > 0
    && Number.isFinite(city.latitude) && Math.abs(city.latitude) <= 90
    && Number.isFinite(city.longitude) && Math.abs(city.longitude) <= 180;
}

function cleanCity(city) {
  return {
    name: city.name.trim(),
    admin1: typeof city.admin1 === "string" ? city.admin1 : "استان نامشخص",
    country: typeof city.country === "string" ? city.country : "کشور نامشخص",
    latitude: city.latitude,
    longitude: city.longitude,
  };
}

function cacheKey(city) {
  return CACHE_PREFIX + city.latitude.toFixed(5) + "," + city.longitude.toFixed(5);
}

function isWeatherNumber(value) {
  return value === null || Number.isFinite(value);
}

function isValidWeather(data) {
  const currentFields = ["temperature_2m", "apparent_temperature", "relative_humidity_2m", "wind_speed_10m", "weather_code"];
  const dailyFields = ["weather_code", "temperature_2m_max", "temperature_2m_min", "precipitation_probability_max"];
  return Boolean(data && data.current && data.daily
    && typeof data.current.time === "string"
    && !Number.isNaN(Date.parse(data.current.time))
    && [0, 1].includes(data.current.is_day)
    && currentFields.every((field) => isWeatherNumber(data.current[field]))
    && Array.isArray(data.daily.time) && data.daily.time.length >= 7
    && data.daily.time.slice(0, 7).every((date) => typeof date === "string"
      && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date + "T12:00:00Z")))
    && dailyFields.every((field) => Array.isArray(data.daily[field])
      && data.daily[field].length >= 7 && data.daily[field].slice(0, 7).every(isWeatherNumber)));
}

function readForecastCache(city) {
  const cached = readStorage(cacheKey(city), null);
  if (!cached || cached.version !== 2 || !Number.isFinite(cached.receivedAt)
    || cached.receivedAt <= 0 || cached.receivedAt > Date.now() || !isValidWeather(cached.data)) {
    return null;
  }
  return cached;
}

function showMessage(text, kind = "info") {
  elements.message.className = "message message-" + kind;
  elements.messageText.textContent = text;
}

function setBusy(busy) {
  state.busy = busy;
  elements.form.setAttribute("aria-busy", String(busy));
  elements.searchButton.disabled = busy;
  elements.resetButton.disabled = busy;
  elements.input.disabled = busy;
  elements.searchButtonText.textContent = busy ? "در حال دریافت…" : "جست‌وجوی شهر";
  document.querySelectorAll(".recent-button, .city-result").forEach((button) => {
    button.disabled = busy;
  });
}

// API requests
async function fetchJSON(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    if (data.error) throw new Error("API error");
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

async function findCities(name) {
  const params = new URLSearchParams({ name, count: "5", language: "fa" });
  const data = await fetchJSON(SEARCH_URL + "?" + params);
  if (data.results === undefined) return [];
  if (!Array.isArray(data.results)) throw new Error("Invalid search response");
  return data.results.filter(isValidCity).map(cleanCity);
}

async function fetchForecast(city) {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max",
    hourly: "temperature_2m,relative_humidity_2m",
    timezone: "auto",
    forecast_days: "7",
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
  });
  const data = await fetchJSON(FORECAST_URL + "?" + params);
  if (!isValidWeather(data)) throw new Error("Invalid forecast response");
  return data;
}

function describeWeather(code, isDay = true) {
  const weather = WEATHER_GROUPS.find((group) => group.codes.includes(code));
  if (!weather) return { description: "نامشخص", icon: "❔" };
  return { description: weather.description, icon: code === 0 && !isDay ? "🌙" : weather.icon };
}

function formatNumber(value, digits = 0) {
  return Number.isFinite(value)
    ? new Intl.NumberFormat("fa-IR", { maximumFractionDigits: digits }).format(value)
    : "—";
}

function formatTemperature(celsius) {
  if (!Number.isFinite(celsius)) return "—";
  const value = state.unit === "fahrenheit" ? celsius * 9 / 5 + 32 : celsius;
  return formatNumber(value) + (state.unit === "fahrenheit" ? "°F" : "°C");
}

function forecastDate(date) {
  return new Date(date + "T12:00:00Z");
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderCityResults(cities) {
  setPageView("choosing");
  elements.results.replaceChildren();
  cities.forEach((city) => {
    const item = makeElement("li");
    const button = makeElement("button", "city-result");
    button.type = "button";
    const label = makeElement("span");
    label.append(makeElement("strong", "", city.name), makeElement("small", "", city.admin1 + "، " + city.country));
    const arrow = makeElement("span", "result-arrow", "‹");
    arrow.setAttribute("aria-hidden", "true");
    button.append(label, arrow);
    button.addEventListener("click", () => loadCity(city));
    item.append(button);
    elements.results.append(item);
  });
  elements.resultsSection.hidden = false;
  elements.resultsTitle.focus();
}

// Weather display
function renderCurrentWeather() {
  const { city, data } = state.current;
  const current = data.current;
  const isDay = current.is_day === 1;
  const weather = describeWeather(current.weather_code, isDay);
  renderAtmosphere(current);
  elements.city.textContent = city.name;
  elements.location.textContent = city.admin1 + "، " + city.country;
  elements.weatherCard.classList.toggle("is-night", !isDay);
  elements.dayLabel.textContent = isDay ? "روز" : "شب";
  elements.temperature.textContent = formatTemperature(current.temperature_2m);
  elements.apparent.textContent = formatTemperature(current.apparent_temperature);
  elements.humidity.textContent = Number.isFinite(current.relative_humidity_2m) ? formatNumber(current.relative_humidity_2m) + "٪" : "—";
  elements.wind.textContent = formatNumber(current.wind_speed_10m, 1);
  renderSvg(elements.icon, weatherIconName(current.weather_code, isDay, current.wind_speed_10m));
  renderSvg(elements.windSymbol, windIconName(current.wind_speed_10m));
  elements.description.textContent = weather.description;
  const parts = current.time.split("T");
  const date = forecastDate(parts[0]).toLocaleDateString("fa-IR", { day: "numeric", month: "long", timeZone: "UTC" });
  const time = (parts[1] || "").slice(0, 5).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[digit]);
  elements.observationTime.textContent = "زمان دادهٔ هوا: " + date + "، ساعت " + time + " به وقت محلی شهر";
  elements.weatherSection.hidden = false;
  renderTimeBadge();
  syncSvgMotion();
}

function renderForecast() {
  const { city, data, source } = state.current;
  const daily = data.daily;
  elements.forecastCards.replaceChildren();
  const extremes = weeklyExtremes(daily);
  elements.forecastLocation.textContent = city.name + "، " + city.country;
  daily.time.slice(0, 7).forEach((dateString, index) => {
    const date = forecastDate(dateString);
    const weekday = date.toLocaleDateString("fa-IR", { weekday: "long", timeZone: "UTC" });
    const weather = describeWeather(daily.weather_code[index]);
    const card = makeElement("article", "forecast-card" + (index === 0 ? " is-today" : ""));

    const title = index === 0 && source !== "stale" ? "امروز" : weekday;
    const flags = makeElement("div", "forecast-flags");
    if (index === extremes.warm) flags.append(makeElement("span", "forecast-flag flag-warm", "گرم‌ترین"));
    if (index === extremes.cold) flags.append(makeElement("span", "forecast-flag flag-cold", "سردترین"));
    card.append(flags, makeElement("h3", "", title));
    card.append(makeElement("p", "forecast-date", date.toLocaleDateString("fa-IR", { day: "numeric", month: "long", timeZone: "UTC" })));
    const icon = makeElement("p", "forecast-icon");
    renderSvg(icon, weatherIconName(daily.weather_code[index], true));
    icon.setAttribute("aria-hidden", "true");
    card.append(icon, makeElement("p", "forecast-description", weather.description));
    const temperatures = makeElement("div", "forecast-temperatures");
    const high = makeElement("bdi", "temperature-high", formatTemperature(daily.temperature_2m_max[index]));
    const low = makeElement("bdi", "temperature-low", formatTemperature(daily.temperature_2m_min[index]));
    high.setAttribute("aria-label", "بیشترین دما " + high.textContent);
    low.setAttribute("aria-label", "کمترین دما " + low.textContent);
    high.title = "بیشترین دما";
    low.title = "کمترین دما";
    temperatures.append(high, low);
    const rain = daily.precipitation_probability_max[index];
    card.append(temperatures, makeElement("p", "forecast-rain", "احتمال بارش: " + (Number.isFinite(rain) ? formatNumber(rain) + "٪" : "نامشخص")));
    elements.forecastCards.append(card);
  });
  elements.forecastSection.hidden = false;
  renderWeeklyInsights();
  syncSvgMotion();
}

function renderCacheInfo() {
  if (!state.current) return;
  const { receivedAt, source } = state.current;
  const minutes = Math.max(0, Math.floor((Date.now() - receivedAt) / 60000));
  const age = minutes === 0 ? "کمتر از یک دقیقه پیش" : formatNumber(minutes) + " دقیقه پیش";
  const prefix = source === "stale" ? "دادهٔ قدیمی از حافظهٔ موقت" : source === "cache" ? "از حافظهٔ موقت" : "دریافت از سرویس";
  elements.cacheInfo.textContent = prefix + " · دریافت‌شده " + age;
  elements.cacheInfo.classList.toggle("is-stale", source === "stale");
}

function updateUnit(unit) {
  state.unit = unit;
  const stored = writeStorage(UNIT_KEY, unit);
  renderUnitButtons();
  if (state.current) {
    renderCurrentWeather();
    renderForecast();
  }
  if (!stored) showMessage("واحد دما تغییر کرد، اما مرورگر اجازهٔ ذخیرهٔ این انتخاب را نمی‌دهد.", "warning");
}

function renderUnitButtons() {
  elements.unitButtons.forEach((button) => {
    const selected = button.dataset.unit === state.unit;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function restoreRecentCities() {
  const saved = readStorage(RECENT_KEY, []);
  const seen = new Set();
  state.recent = Array.isArray(saved) ? saved.filter(isValidCity).map(cleanCity).filter((city) => {
    const key = cacheKey(city);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 5) : [];
  renderRecentCities();
}

function renderRecentCities() {
  elements.recentCities.replaceChildren();
  state.recent.forEach((city) => {
    const button = makeElement("button", "recent-button", city.name);
    button.type = "button";
    button.title = city.name + "، " + city.admin1 + "، " + city.country;
    button.setAttribute("aria-label", "هوای " + button.title);
    button.disabled = state.busy;
    button.addEventListener("click", () => loadCity(city));
    elements.recentCities.append(button);
  });
  elements.recentSection.hidden = state.recent.length === 0;
}

function rememberCity(city) {
  state.recent = [city, ...state.recent.filter((item) => cacheKey(item) !== cacheKey(city))].slice(0, 5);
  const stored = writeStorage(RECENT_KEY, state.recent);
  renderRecentCities();
  return stored;
}

function clearWeather() {
  state.current = null;
  elements.weatherSection.hidden = true;
  elements.forecastSection.hidden = true;
  elements.insights.hidden = true;
  elements.timeBadge.replaceChildren();
  elements.timeBadge.removeAttribute("data-time-icon");
  renderAtmosphere(null);
}

function displayWeather(city, cached, source) {
  setPageView("weather");
  state.current = { city, data: cached.data, receivedAt: cached.receivedAt, source };
  elements.input.value = city.name;
  renderCurrentWeather();
  renderForecast();
  renderCacheInfo();
  elements.city.focus({ preventScroll: true });
  document.defaultView?.scrollTo({ top: 0, behavior: state.effectsEnabled ? "smooth" : "auto" });
}

// Search and events
async function loadCity(city) {
  if (state.busy || !isValidCity(city)) return;
  setBusy(true);
  setPageView("choosing");
  elements.resultsSection.hidden = true;
  clearWeather();
  const cached = readForecastCache(city);
  try {
    if (cached && Date.now() - cached.receivedAt < CACHE_LIFETIME) {
      displayWeather(city, cached, "cache");
      const recentStored = rememberCity(city);
      showMessage(recentStored ? "هوای " + city.name + " از حافظهٔ موقت نمایش داده شد." : "هوا نمایش داده شد؛ ذخیرهٔ شهرهای اخیر در این مرورگر ممکن نیست.", recentStored ? "success" : "warning");
      return;
    }
    showMessage("در حال دریافت وضعیت هوای " + city.name + "…");
    const data = await fetchForecast(city);
    const entry = { version: 2, receivedAt: Date.now(), data };
    const cachedSuccessfully = writeStorage(cacheKey(city), entry);
    displayWeather(city, entry, "network");
    const recentStored = rememberCity(city);
    showMessage(cachedSuccessfully && recentStored ? "وضعیت هوای " + city.name + " به‌روز شد." : "هوا دریافت شد؛ ذخیره‌سازی در مرورگر ممکن نیست و کش یا شهرهای اخیر پس از بستن صفحه باقی نمی‌ماند.", cachedSuccessfully && recentStored ? "success" : "warning");
  } catch (error) {
    if (cached) {
      displayWeather(city, cached, "stale");
      rememberCity(city);
      showMessage("ارتباط با سرویس برقرار نشد. دادهٔ قدیمی همین شهر از حافظهٔ موقت نمایش داده شده و ممکن است با هوای فعلی متفاوت باشد.", "warning");
    } else {
      showMessage(error.name === "AbortError" ? "زمان دریافت پاسخ تمام شد. اتصال اینترنت را بررسی کن و دوباره جست‌وجو کن." : "دریافت وضعیت هوا ممکن نشد. اتصال اینترنت یا دسترسی به سرویس را بررسی کن و دوباره تلاش کن.", "error");
    }
  } finally {
    setBusy(false);
  }
}

async function handleSearch(event) {
  event.preventDefault();
  if (state.busy) return;
  const name = elements.input.value.trim();
  elements.input.setAttribute("aria-invalid", "false");
  if (!name) {
    showMessage("لطفاً نام شهر را وارد کن.", "error");
    elements.input.setAttribute("aria-invalid", "true");
    elements.input.focus();
    return;
  }
  setBusy(true);
  setPageView("choosing");
  clearWeather();
  elements.resultsSection.hidden = true;
  showMessage("در حال جست‌وجوی شهر…");
  let singleCity = null;
  try {
    const cities = await findCities(name);
    if (cities.length === 0) {
      showMessage("شهری با این نام پیدا نشد. نام شهر را بررسی کن یا املای انگلیسی آن را امتحان کن.", "error");
    } else if (cities.length === 1) {
      singleCity = cities[0];
    } else {
      renderCityResults(cities);
      showMessage("چند شهر پیدا شد؛ شهر مورد نظرت را انتخاب کن.");
    }
  } catch (error) {
    showMessage(error.name === "AbortError" ? "زمان جست‌وجوی شهر تمام شد. دوباره تلاش کن." : "جست‌وجوی شهر ممکن نشد. اتصال اینترنت را بررسی کن؛ اگر شهر را قبلاً دیده‌ای، می‌توانی از دکمهٔ شهرهای اخیر استفاده کنی.", "error");
  } finally {
    setBusy(false);
  }
  if (singleCity) await loadCity(singleCity);
}

function initialize() {
  renderSvg(document.getElementById("summary-temperature-icon"), "thermometer");
  renderSvg(elements.temperatureSymbol, "thermometer");
  renderSvg(elements.humiditySymbol, "droplet");
  initializeAtmosphere();
  renderUnitButtons();
  restoreRecentCities();
  elements.form.addEventListener("submit", handleSearch);
  elements.resetButton.addEventListener("click", resetSearch);
  setInterval(renderTimeBadge, 60000);
  elements.unitButtons.forEach((button) => {
    button.addEventListener("click", () => updateUnit(button.dataset.unit));
  });
}

initialize();
