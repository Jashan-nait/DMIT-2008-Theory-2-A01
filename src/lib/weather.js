function toTitleCase(value = "") {
  return value.replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
}

export function getWeatherLocationFromProfile(profile) {
  const customLocation = profile?.weather?.location?.trim();
  if (customLocation) return customLocation;
  const timeZone = profile?.timeZone?.zone;
  if (timeZone && timeZone.includes("/")) {
    const city = timeZone.split("/").pop().replace(/_/g, " ");
    if (city) return city;
  }
  return profile?.contacts?.location?.trim() || "Edmonton";
}

export async function getWeatherForProfile(profile, apiKey) {
  const location = getWeatherLocationFromProfile(profile);
  if (!apiKey) {
    return { location, error: "Add your weather API key in local environment settings to show live weather." };
  }
  const weatherUrl = new URL("https://api.openweathermap.org/data/2.5/weather");
  weatherUrl.searchParams.set("q", location);
  weatherUrl.searchParams.set("units", "metric");
  weatherUrl.searchParams.set("appid", apiKey);
  try {
    const response = await fetch(weatherUrl.toString());
    if (!response.ok) throw new Error("OpenWeather request failed");
    const data = await response.json();
    const current = data?.weather?.[0] || {};
    return {
      location: [data?.name, data?.sys?.country].filter(Boolean).join(", ") || location,
      temperatureC: data?.main?.temp ?? null,
      description: toTitleCase(current.description || ""),
      iconUrl: current.icon ? "https://openweathermap.org/img/wn/" + current.icon + "@2x.png" : null,
    };
  } catch {
    return { location, error: "Unable to load current weather right now." };
  }
}
