
const API_KEY = "1c0b8a36854a890be3b915ed06325cfe";

let units = "metric";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const status = document.getElementById("status");
const result = document.getElementById("result");
const place = document.getElementById("place");
const temp = document.getElementById("temp");
const desc = document.getElementById("desc");
const feels = document.getElementById("feels");
const hum = document.getElementById("hum");
const wind = document.getElementById("wind");
const iconArea = document.getElementById("iconArea");
const toggleUnit = document.getElementById("toggleUnit");

let lastQuery = null;

function setStatus(msg, err=false){
  status.textContent = msg;
  status.style.color = err ? "#ff7b7b" : "#d6d2d2ff";
}

function showLoader(){
  iconArea.innerHTML = `<div class="loader"></div>`;
}

function formatTemp(v){
  return Math.round(v) + (units === "metric" ? "°C" : "°F");
}

async function fetchWeather(query){
  lastQuery = query;
  result.hidden = true;
  setStatus("Loading...");
  showLoader();

  try {
    const url =
      typeof query === "string"
        ? `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${API_KEY}&units=${units}`
        : `https://api.openweathermap.org/data/2.5/weather?lat=${query.lat}&lon=${query.lon}&appid=${API_KEY}&units=${units}`;

    const res = await fetch(url);

    if(!res.ok) throw new Error("City not found or API key inactive");

    const data = await res.json();

    place.textContent = `${data.name}, ${data.sys.country}`;
    temp.textContent = formatTemp(data.main.temp);
    desc.textContent = data.weather[0].description;
    feels.textContent = formatTemp(data.main.feels_like);
    hum.textContent = data.main.humidity + "%";
    wind.textContent = (data.wind.speed * 3.6).toFixed(1) + " km/h";

    iconArea.innerHTML =
      `<img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" width="90">`;

    result.hidden = false;
    setStatus("Updated: " + new Date().toLocaleTimeString());
  }
  catch(err){
    setStatus(err.message, true);
  }
}

searchBtn.onclick = () => {
  const city = cityInput.value.trim();
  if(!city) return setStatus("Please enter a city name.", true);
  fetchWeather(city);
};

cityInput.onkeydown = e => { if(e.key === "Enter") searchBtn.click(); };

geoBtn.onclick = () => {
  setStatus("Getting your location...");
  navigator.geolocation.getCurrentPosition(
    pos => fetchWeather({lat: pos.coords.latitude, lon: pos.coords.longitude}),
    () => setStatus("Unable to get location.", true)
  );
};

toggleUnit.onclick = () => {
  units = units === "metric" ? "imperial" : "metric";
  toggleUnit.textContent = units === "metric" ? "Show °F" : "Show °C";
  if(lastQuery) fetchWeather(lastQuery);
};
