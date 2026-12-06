import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/msw/server";
import { getWeatherForProfile, getWeatherLocationFromProfile } from "./weather";

const profile = { timeZone: { zone: "America/Edmonton" } };

describe("weather location", () => {
  it("uses a custom location first", () => {
    expect(getWeatherLocationFromProfile({ ...profile, weather: { location: " Tokyo " } })).toBe("Tokyo");
  });
  it("uses the time zone city", () => {
    expect(getWeatherLocationFromProfile({ timeZone: { zone: "America/Los_Angeles" } })).toBe("Los Angeles");
  });
  it("falls back to the contact location", () => {
    expect(getWeatherLocationFromProfile({ contacts: { location: "Rome" } })).toBe("Rome");
  });
});

describe("weather loading", () => {
  it("explains when the API key is missing", async () => {
    expect(await getWeatherForProfile(profile, "")).toEqual({ location: "Edmonton", error: "Add your weather API key in local environment settings to show live weather." });
  });
  it("requests metric weather and formats the response", async () => {
    server.use(http.get("https://api.openweathermap.org/data/2.5/weather", ({ request }) => {
      const url = new URL(request.url);
      expect(url.searchParams.get("q")).toBe("Edmonton");
      expect(url.searchParams.get("units")).toBe("metric");
      expect(url.searchParams.get("appid")).toBe("test-key");
      return HttpResponse.json({ name: "Edmonton", sys: { country: "CA" }, main: { temp: 7.4 }, weather: [{ description: "moderate rain", icon: "10d" }] });
    }));
    expect(await getWeatherForProfile(profile, "test-key")).toEqual({ location: "Edmonton, CA", temperatureC: 7.4, description: "Moderate Rain", iconUrl: "https://openweathermap.org/img/wn/10d@2x.png" });
  });
  it("shows a friendly message when the service fails", async () => {
    server.use(http.get("https://api.openweathermap.org/data/2.5/weather", () => new HttpResponse(null, { status: 500 })));
    expect(await getWeatherForProfile(profile, "test-key")).toEqual({ location: "Edmonton", error: "Unable to load current weather right now." });
  });
});
