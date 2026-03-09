const API_KEY = "YOUR_API_KEY_HERE";

function WeatherApp(){

this.cityInput = document.getElementById("city-input");
this.searchBtn = document.getElementById("search-btn");
this.weatherContainer = document.getElementById("weather-container");
this.forecastContainer = document.getElementById("forecast-container");

this.recentContainer = document.getElementById("recent-searches");
this.clearBtn = document.getElementById("clear-history");

this.recentSearches = [];

}

WeatherApp.prototype.init = function(){

this.searchBtn.addEventListener(
"click",
this.handleSearch.bind(this)
);

this.clearBtn.addEventListener(
"click",
this.clearHistory.bind(this)
);

this.loadRecentSearches();
this.loadLastCity();
this.showWelcome();

};

WeatherApp.prototype.showWelcome = function(){

this.weatherContainer.innerHTML =
"<p>Search a city to see weather information.</p>";

};

/* SEARCH */

WeatherApp.prototype.handleSearch = function(){

const city = this.cityInput.value.trim();

if(city==="") return;

this.getWeather(city);

};

/* WEATHER API */

WeatherApp.prototype.getWeather = async function(city){

this.weatherContainer.innerHTML="Loading...";

try{

const weatherURL =
`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

const forecastURL =
`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;

const [weatherRes,forecastRes] =
await Promise.all([
fetch(weatherURL),
fetch(forecastURL)
]);

if(!weatherRes.ok) throw new Error("City not found");

const weatherData = await weatherRes.json();
const forecastData = await forecastRes.json();

this.displayWeather(weatherData);

const processed =
this.processForecastData(forecastData.list);

this.displayForecast(processed);

this.saveRecentSearch(city);

localStorage.setItem("lastCity",city);

}catch(err){

this.weatherContainer.innerHTML = err.message;

}

};

/* DISPLAY CURRENT WEATHER */

WeatherApp.prototype.displayWeather = function(data){

const html = `
<div class="weather-card">
<h2>${data.name}</h2>
<img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
<p><b>${data.main.temp}°C</b></p>
<p>${data.weather[0].description}</p>
</div>
`;

this.weatherContainer.innerHTML = html;

};

/* FORECAST PROCESSING */

WeatherApp.prototype.processForecastData = function(list){

const filtered = list.filter(item =>
item.dt_txt.includes("12:00:00")
);

return filtered.slice(0,5);

};

WeatherApp.prototype.displayForecast = function(data){

this.forecastContainer.innerHTML="";

data.forEach(day=>{

const date = new Date(day.dt_txt);

const dayName =
date.toLocaleDateString("en-US",{weekday:"short"});

const card = `
<div class="forecast-card">
<h4>${dayName}</h4>
<img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
<p>${day.main.temp}°C</p>
<p>${day.weather[0].description}</p>
</div>
`;

this.forecastContainer.innerHTML += card;

});

};

/* LOCAL STORAGE */

WeatherApp.prototype.loadRecentSearches = function(){

const saved =
JSON.parse(localStorage.getItem("recentSearches"));

if(saved) this.recentSearches = saved;

this.displayRecentSearches();

};

WeatherApp.prototype.saveRecentSearch = function(city){

city = city.charAt(0).toUpperCase() + city.slice(1);

this.recentSearches =
this.recentSearches.filter(c => c!==city);

this.recentSearches.unshift(city);

if(this.recentSearches.length>5)
this.recentSearches.pop();

localStorage.setItem(
"recentSearches",
JSON.stringify(this.recentSearches)
);

this.displayRecentSearches();

};

WeatherApp.prototype.displayRecentSearches = function(){

this.recentContainer.innerHTML="";

this.recentSearches.forEach(function(city){

const btn = document.createElement("button");

btn.textContent = city;

btn.className="recent-btn";

btn.addEventListener(
"click",
this.getWeather.bind(this,city)
);

this.recentContainer.appendChild(btn);

}.bind(this));

};

/* AUTO LOAD LAST CITY */

WeatherApp.prototype.loadLastCity = function(){

const lastCity =
localStorage.getItem("lastCity");

if(lastCity){

this.getWeather(lastCity);

}

};

/* CLEAR HISTORY */

WeatherApp.prototype.clearHistory = function(){

localStorage.removeItem("recentSearches");

this.recentSearches=[];

this.displayRecentSearches();

};

/* APP START */

const app = new WeatherApp();
app.init();