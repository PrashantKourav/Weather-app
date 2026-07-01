//accessing the elements by id
const cityInput = document.getElementById("cityName");

const searchBtn = document.getElementById("searchBtn");

const weatherResult = document.getElementById("weatherResult");

let currentUnit = "metric";

const apiKey = "1ce4a8b9d00912f03017d27b2fadc3b8";


cityInput.addEventListener("keypress", (e)=> {
    if(e.key === "Enter") {
        searchBtn.click();
    }
});

//function to save search history
function saveSearch(city) {
    city = city.toLowerCase();
    let searches = JSON.parse(localStorage.getItem("recentSearches")) || [];

    if(!searches.includes(city)) {
        searches.push(city);
    }

    localStorage.setItem("recentSearches", JSON.stringify(searches));
}

//function to show search history
function showRecentSearches() {
    let searches = JSON.parse(localStorage.getItem("recentSearches")) || [];

    const recentDiv = document.getElementById("recentSearches");

    recentDiv.innerHTML = "";

    searches.slice(-5).reverse().forEach(city => {
        recentDiv.innerHTML += `<button class="recent-btn">${city}</button>`;
    });

    document.querySelectorAll(".recent-btn").forEach(button => {
        button.addEventListener("click", () => {
            getWeather(button.textContent);
        });
    });
}

//function to change the background color as per the condition
function changeBackground(condition) {
  if(document.body.classList.contains("dark-mode")) return;

           if(condition === "Clear") {
            document.body.style.background = "linear-gradient(135deg, #f6d365, #fda085)";
        } else if(condition === "Rain") {
            document.body.style.background = "linear-gradient(135deg, #4b79a1, #283e51)";
        } else if(condition === "Clouds") {
            document.body.style.background = "linear-gradient(135deg, #bdc3c7, #2c3e50)";
        }
    }

    //function for weather emoji
 function getWeatherEmoji(condition) {
       if(condition === "Clear") {
            return "☀️";
        } 
        
        if(condition === "Clouds") {
            return "☁️";
        } 

        if(condition === "Rain") {
            return "🌧️";
        } 

        if(condition === "Thunderstorm") {
            return "⛈️";
        } 

        if(condition === "Snow") {
            return "❄️";
        } 

        return "🌍";
 }

 //function to display the weather on screen like temp, condition, date, time .
    function displayWeather(data) {
         const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

        const date = new Date();

        const currentdate = date.toLocaleDateString();
        const currentTime = date.toLocaleTimeString();

        const sunrise = new Date(data.sys.sunrise*1000).toLocaleTimeString();
        const sunset = new Date(data.sys.sunset*1000).toLocaleTimeString();

        const emoji = getWeatherEmoji(data.weather[0].main);

        weatherResult.innerHTML = `<h2>${data.name}</h2>
        
          <div style="font-size : 100px">${emoji}</div>

        <p>${currentdate}</p>
        <p>${currentTime}</p>

        <p>Tempreture : ${data.main.temp}°${currentUnit==="metric" ? "C" : "F"}</p>

        <p>Feels like : ${data.main.feels_like}°${currentUnit==="metric" ? "C" : "F"}</p>

        <p>Humidity : ${data.main.humidity}%</p>

        <p>Wind Speed : ${data.wind.speed} m/s</p>

        <p>🌅 Sunrise : ${sunrise}</p>

        <p>🌇 Sunset : ${sunset}</p>

        <p>${data.weather[0].description}</p>`;

    }

    //function to get 5 day forecast
    async function getForecast(city) {
        const forecastContainer = document.getElementById("forecastContainer");

     const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${currentUnit}`;
   
     try {
        const response = await fetch(url);
        const data = await response.json();

        forecastContainer.innerHTML = "";

        document.getElementById("forecastHeading").style.display = "block";

        const dailyForecast = data.list.filter(item =>
                item.dt_txt.includes("12:00:00")
        );

        dailyForecast.slice(0, 5).forEach(day => {
            const icon = `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;

            forecastContainer.innerHTML += `
                <div class="forecast-card">

                <h4>${new Date(day.dt_txt).toLocaleDateString()}</h4>   
                
                <img src="${icon}">
                
                <p>${day.main.temp}°${currentUnit==="metric" ? "C" : "F"}</p>

                <p>${day.weather[0].main}</p>
                </div>`;
        });
     }
         catch(error) {
            console.log(error);
         }
    }

    //function to get hourly forecast
    async function getHourlyForecast(city) {
        const hourly = document.getElementById("hourlyForecast");
    
        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${currentUnit}`;

        try {
            const response = await fetch(url);

            const data = await response.json();

            hourly.innerHTML = "";

            document.getElementById("hourlyHeading").style.display = "block";

            data.list.slice(0, 8).forEach(item => {
                const time = new Date(item.dt_txt).toLocaleTimeString([], {
                    hour : "2-digit",
                    minute : "2-digit"
                });

                hourly.innerHTML += `
                <div class="hour-card">
                  <p>${time}</p>

                  <p>${item.main.temp}°${currentUnit==="metric" ? "C" : "F"}</p>

                  </div>;`
            });
        }
        catch {
            console.log(error);
        }
    }

//function to get AQI to check the pollution level
    async function getAQI(lat, lon) {
        const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

        try {
            const response = await fetch(url);

            const data = await response.json();

            const aqi = data.list[0].main.aqi;

            const aqiContainer = document.getElementById("aqiContainer");

            const quality = [
            "",
            "Good 🟢",
            "Fair 🟡",
            "Moderate 🟠",
            "Poor 🔴",
            "Very Poor ⚫"
        ];

        aqiContainer.innerHTML = `AQI : ${quality[aqi]}`;
        }
          catch(error) {
            console.log(error);
          }
    }

    //function to get weather and display weather, forecast and horly forecast
async function getWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${currentUnit}`;

    try {
       // weatherResult.innerHTML = `<p>Loading...</p>`;
        document.getElementById("loader").style.display = "block";

        const response = await fetch(url);

        const data = await response.json();

         document.getElementById("loader").style.display = "none";

        if(data.cod == "404") {
            weatherResult.innerHTML = `<p>City not found</p>`;

            document.getElementById("forecastHeading").style.display = "none";
            document.getElementById("forecastContainer").innerHTML = "";
            return;
        }

        saveSearch(city);

        localStorage.setItem("lastCity", city);

        showRecentSearches();

        const condition = data.weather[0].main;
        changeBackground(condition);

       displayWeather(data);

       getAQI(data.coord.lat, data.coord.lon);   

       getForecast(city);

       getHourlyForecast(city);

    } 
      catch(error) {
         document.getElementById("loader").style.display = "none";
        weatherResult.innerHTML = `<p>Something went wrong. Check your connection</p>`;
    }
}

searchBtn.addEventListener("click", () => {
    const city = cityInput.value;

    if(city.trim() === "") {
        weatherResult.innerHTML = `<p>please enter city name</p>`;
        return;
    }

    getWeather(city);
});

document.getElementById("clearHistory").addEventListener("click", () => {
    localStorage.removeItem("recentSearches");
    showRecentSearches();
});

//function to get the weather of our current location
document.getElementById("locationBtn").addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(
        async(position) => {
            try {
                const lat = position.coords.latitude;

                const lon = position.coords.longitude;

                const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${currentUnit}`;

                const response = await fetch(url);

                const data = await response.json();

                changeBackground(data.weather[0].main);

                displayWeather(data);

            }
             catch(error) {
                weatherResult.innerHTML = `<p>Something went wrong</p>`;
            }
        },
        (error) => {
            weatherResult.innerHTML = `<p>Location access denied.</p>`;
        }
    );
});

const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");

      if(document.body.classList.contains("dark-mode")) {
          themeBtn.textContent = "☀️Light Mode";
      }else {
        themeBtn.textContent = "🌙Dark Mode";
      }
});

document.getElementById("unitBtn").addEventListener("click", ()=> {
    if(currentUnit === "metric") {
        currentUnit = "imperial";
        unitBtn.textContent = "°C";
    }else {
        currentUnit = "metric";
        unitBtn.textContent = "°F";
    }

    const lastCity = localStorage.getItem("lastCity");
      if(lastCity) {
        getWeather(lastCity);
        }

});

const lastCity = localStorage.getItem("lastCity");
  if(lastCity) {
    getWeather(lastCity);
  }

  showRecentSearches();

