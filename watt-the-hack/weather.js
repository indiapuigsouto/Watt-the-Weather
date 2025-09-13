async function getWeather() {
  const city = document.getElementById("city").value.trim();
  if (!city) {
    document.getElementById("result").innerText = "Please enter a city.";
    return;
  }

  const showTemp = document.getElementById("temperature").checked;
  const showWind = document.getElementById("wind").checked;
  const showHumidity = document.getElementById("humidity").checked;

  try {

    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      document.getElementById("result").innerText = "City not found.";
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];


    const hourlyParams = [];
    if (showTemp) hourlyParams.push("temperature_2m");
    if (showWind) hourlyParams.push("windspeed_10m");
    if (showHumidity) hourlyParams.push("relativehumidity_2m");

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=${hourlyParams.join(",")}`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();

    let output = `<h3>${name}, ${country}</h3>`;

    if (showTemp && weatherData.hourly.temperature_2m) {
      output += `<p>Temperature: ${weatherData.hourly.temperature_2m[0]}°C</p>`;
    }
    if (showWind && weatherData.hourly.windspeed_10m) {
      output += `<p>Windspeed: ${weatherData.hourly.windspeed_10m[0]} km/h</p>`;
    }
    if (showHumidity && weatherData.hourly.relativehumidity_2m) {
      output += `<p>Humidity: ${weatherData.hourly.relativehumidity_2m[0]}%</p>`;
    }

    document.getElementById("result").innerHTML = output;

  } catch (error) {
    console.error(error);
    document.getElementById("result").innerText = "Error fetching weather data.";
  }
}
