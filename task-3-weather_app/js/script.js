// ============================================
// WEATHERLY - SMART WEATHER APPLICATION
// API: Open-Meteo
// ============================================


// ============================================
// 1. DOM ELEMENTS
// ============================================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const locationBtn = document.getElementById("locationBtn");
const unitToggle = document.getElementById("unitToggle");

const cityName = document.getElementById("cityName");
const currentDate = document.getElementById("currentDate");

const temperature = document.getElementById("temperature");
const feelsLike = document.getElementById("feelsLike");
const weatherDescription = document.getElementById("weatherDescription");
const weatherIcon = document.getElementById("weatherIcon");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");

const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const forecastContainer = document.getElementById("forecastContainer");

const errorMessage = document.getElementById("errorMessage");
const loading = document.getElementById("loading");

const currentWeatherCard = document.querySelector(".current-weather");


// ============================================
// 2. APPLICATION STATE
// ============================================

let weatherData = null;
let currentLocation = null;

let isFahrenheit = false;
let requestNumber = 0;


// ============================================
// 3. API CONFIGURATION
// ============================================

const GEO_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";


// ============================================
// 4. WEATHER CONDITION MAPPING
// ============================================

function getWeatherInfo(code, isDay = 1) {

    const night = isDay === 0 ? "n" : "d";

    const conditions = {

        0: ["Clear Sky", `01${night}`, "sunny"],

        1: ["Mainly Clear", `02${night}`, "sunny"],

        2: ["Partly Cloudy", `03${night}`, "cloudy"],

        3: ["Overcast", `04${night}`, "cloudy"],

        45: ["Fog", `50${night}`, "foggy"],

        48: ["Depositing Rime Fog", `50${night}`, "foggy"],

        51: ["Light Drizzle", `09${night}`, "rainy"],

        53: ["Moderate Drizzle", `09${night}`, "rainy"],

        55: ["Dense Drizzle", `09${night}`, "rainy"],

        61: ["Slight Rain", `10${night}`, "rainy"],

        63: ["Moderate Rain", `10${night}`, "rainy"],

        65: ["Heavy Rain", `09${night}`, "rainy"],

        71: ["Slight Snow", `13${night}`, "snowy"],

        73: ["Moderate Snow", `13${night}`, "snowy"],

        75: ["Heavy Snow", `13${night}`, "snowy"],

        80: ["Rain Showers", `09${night}`, "rainy"],

        81: ["Moderate Showers", `09${night}`, "rainy"],

        82: ["Heavy Showers", `09${night}`, "rainy"],

        95: ["Thunderstorm", `11${night}`, "stormy"],

        96: ["Thunderstorm with Hail", `11${night}`, "stormy"],

        99: ["Heavy Thunderstorm", `11${night}`, "stormy"]

    };

    return conditions[code] || ["Unknown Weather", `01${night}`, "cloudy"];
}


// ============================================
// 5. TEMPERATURE CONVERSION
// ============================================

function convertTemperature(celsius) {

    if (isFahrenheit) {

        return Math.round((celsius * 9 / 5) + 32);

    }

    return Math.round(celsius);
}


function temperatureUnit() {

    return isFahrenheit ? "°F" : "°C";

}


// ============================================
// 6. LOADING ANIMATION
// ============================================

function showLoading() {

    loading.style.display = "block";

    errorMessage.style.display = "none";

    cityName.textContent = "Loading...";

    temperature.textContent = "--";

    feelsLike.textContent = "--";

    weatherDescription.textContent = "Fetching weather...";

    forecastContainer.innerHTML = "";

}


function hideLoading() {

    loading.style.display = "none";

}


// ============================================
// 7. ERROR HANDLING
// ============================================

function showError(message) {

    errorMessage.textContent = message;

    errorMessage.style.display = "block";

}


// ============================================
// 8. SEARCH CITY
// ============================================

async function searchCity(city) {

    const params = new URLSearchParams({

        name: city,

        count: 1,

        language: "en",

        format: "json"

    });

    const response = await fetch(`${GEO_API}?${params}`);

    if (!response.ok) {

        throw new Error("Unable to connect to location service.");

    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {

        throw new Error("City not found. Please enter a valid city name.");

    }

    return data.results[0];

}


// ============================================
// 9. FETCH WEATHER DATA
// ============================================

async function getWeather(latitude, longitude) {

    const params = new URLSearchParams({

        latitude: latitude,

        longitude: longitude,

        current: [

            "temperature_2m",

            "relative_humidity_2m",

            "apparent_temperature",

            "is_day",

            "weather_code",

            "surface_pressure",

            "wind_speed_10m",

            "visibility"

        ].join(","),

        daily: [

            "weather_code",

            "temperature_2m_max",

            "temperature_2m_min",

            "sunrise",

            "sunset",

            "precipitation_probability_max"

        ].join(","),

        timezone: "auto",

        forecast_days: "6",

        wind_speed_unit: "kmh"

    });


    const response = await fetch(`${WEATHER_API}?${params}`);

    if (!response.ok) {

        throw new Error("Unable to fetch weather information.");

    }

    return await response.json();

}


// ============================================
// 10. UPDATE WEATHER BACKGROUND
// ============================================

function updateWeatherBackground(code) {

    const weatherInfo = getWeatherInfo(code);

    const weatherClass = weatherInfo[2];

    currentWeatherCard.className = "current-weather";

    currentWeatherCard.classList.add(weatherClass);

}


// ============================================
// 11. FORMAT TIME
// ============================================

function formatTime(time) {

    if (!time) return "--:--";

    const date = new Date(time);

    return date.toLocaleTimeString("en-IN", {

        hour: "2-digit",

        minute: "2-digit",

        hour12: true

    });

}


// ============================================
// 12. DISPLAY CURRENT WEATHER
// ============================================

function displayCurrentWeather(data, location) {

    const current = data.current;

    const weatherInfo = getWeatherInfo(

        current.weather_code,

        current.is_day

    );


    // City information

    cityName.textContent = location.name;


    if (location.admin1) {

        cityName.textContent += `, ${location.admin1}`;

    }


    if (location.country) {

        cityName.textContent += `, ${location.country}`;

    }


    // Date

    const date = new Date();


    currentDate.textContent = date.toLocaleDateString("en-IN", {

        weekday: "long",

        day: "numeric",

        month: "long",

        year: "numeric"

    });


    // Temperature

    temperature.textContent =

        `${convertTemperature(current.temperature_2m)}${temperatureUnit()}`;


    feelsLike.textContent =

        `${convertTemperature(current.apparent_temperature)}${temperatureUnit()}`;


    // Weather description

    weatherDescription.textContent = weatherInfo[0];


    // Weather icon

    weatherIcon.src =

        `https://openweathermap.org/img/wn/${weatherInfo[1]}@2x.png`;

    weatherIcon.alt = weatherInfo[0];


    // Weather highlights

    humidity.textContent =

        `${current.relative_humidity_2m}%`;


    windSpeed.textContent =

        `${current.wind_speed_10m} km/h`;


    pressure.textContent =

        `${Math.round(current.surface_pressure)} hPa`;


    visibility.textContent =

        `${(current.visibility / 1000).toFixed(1)} km`;


    // Sunrise and sunset

    sunrise.textContent =

        formatTime(data.daily.sunrise[0]);


    sunset.textContent =

        formatTime(data.daily.sunset[0]);


    // Dynamic background

    updateWeatherBackground(current.weather_code);

}


// ============================================
// 13. DISPLAY FIVE DAY FORECAST
// ============================================

function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const daily = data.daily;


    for (let i = 1; i <= 5; i++) {

        const date = new Date(daily.time[i] + "T00:00:00");

        const dayName = date.toLocaleDateString("en-IN", {

            weekday: "short"

        });


        const weatherInfo = getWeatherInfo(

            daily.weather_code[i]

        );


        const maxTemp = convertTemperature(

            daily.temperature_2m_max[i]

        );


        const minTemp = convertTemperature(

            daily.temperature_2m_min[i]

        );


        const rainChance =

            daily.precipitation_probability_max[i];


        // Create forecast card

        const card = document.createElement("div");

        card.className = "forecast-card";


        const day = document.createElement("p");

        day.className = "day";

        day.textContent = dayName;


        const icon = document.createElement("img");

        icon.src =

            `https://openweathermap.org/img/wn/${weatherInfo[1]}@2x.png`;

        icon.alt = weatherInfo[0];


        const temp = document.createElement("h3");

        temp.textContent =

            `${maxTemp}° / ${minTemp}°`;


        const condition = document.createElement("p");

        condition.textContent = weatherInfo[0];


        const rain = document.createElement("p");

        rain.className = "rain-chance";

        rain.textContent =

            rainChance === null

                ? "Rain: N/A"

                : `Rain: ${rainChance}%`;


        card.append(

            day,

            icon,

            temp,

            condition,

            rain

        );


        forecastContainer.appendChild(card);

    }

}


// ============================================
// 14. MAIN WEATHER FUNCTION
// ============================================

async function fetchWeather(city) {

    if (!city || !city.trim()) {

        showError("Please enter a city name.");

        return;

    }


    const currentRequest = ++requestNumber;


    try {

        showLoading();


        // Find city coordinates

        const location = await searchCity(city);


        // Fetch weather

        const data = await getWeather(

            location.latitude,

            location.longitude

        );


        // Ignore older requests

        if (currentRequest !== requestNumber) return;


        // Save application data

        weatherData = data;

        currentLocation = location;


        // Display weather

        displayCurrentWeather(data, location);

        displayForecast(data);


        errorMessage.style.display = "none";


    }

    catch (error) {

        if (currentRequest !== requestNumber) return;

        console.error("Weather Error:", error);

        showError(error.message);

    }

    finally {

        if (currentRequest === requestNumber) {

            hideLoading();

        }

    }

}


// ============================================
// 15. CELSIUS / FAHRENHEIT TOGGLE
// ============================================

unitToggle.addEventListener("click", () => {

    if (!weatherData || !currentLocation) return;


    isFahrenheit = !isFahrenheit;


    unitToggle.textContent = isFahrenheit

        ? "Switch to °C"

        : "Switch to °F";


    displayCurrentWeather(weatherData, currentLocation);

    displayForecast(weatherData);

});


// ============================================
// 16. CURRENT LOCATION DETECTION
// ============================================

locationBtn.addEventListener("click", () => {


    if (!navigator.geolocation) {

        showError("Geolocation is not supported by your browser.");

        return;

    }


    showLoading();


    navigator.geolocation.getCurrentPosition(

        async (position) => {

            const currentRequest = ++requestNumber;


            try {

                const latitude = position.coords.latitude;

                const longitude = position.coords.longitude;


                // Fetch weather using current coordinates

                const data = await getWeather(latitude, longitude);


                if (currentRequest !== requestNumber) return;


                const location = {

                    name: "Your Current Location",

                    admin1: "",

                    country: ""

                };


                weatherData = data;

                currentLocation = location;


                displayCurrentWeather(data, location);

                displayForecast(data);


                errorMessage.style.display = "none";

            }

            catch (error) {

                if (currentRequest !== requestNumber) return;

                showError(error.message);

            }

            finally {

                if (currentRequest === requestNumber) {

                    hideLoading();

                }

            }

        },


        (error) => {

            hideLoading();


            let message = "Unable to detect your location.";


            if (error.code === 1) {

                message = "Location permission denied. Please allow location access.";

            }

            else if (error.code === 2) {

                message = "Your current location is unavailable.";

            }

            else if (error.code === 3) {

                message = "Location request timed out. Please try again.";

            }


            showError(message);

        },

        {

            enableHighAccuracy: true,

            timeout: 10000,

            maximumAge: 60000

        }

    );

});


// ============================================
// 17. SEARCH BUTTON
// ============================================

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    fetchWeather(city);

});


// ============================================
// 18. ENTER KEY SEARCH
// ============================================

cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        fetchWeather(cityInput.value.trim());

    }

});


// ============================================
// 19. INITIAL WEATHER
// ============================================

fetchWeather("Pune");


// ============================================
// END OF WEATHERLY APPLICATION
// ============================================ 