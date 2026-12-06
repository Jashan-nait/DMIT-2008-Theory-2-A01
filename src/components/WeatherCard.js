import Card from "./Card";
import Image from "next/image";

export default function WeatherCard({ weather }) {
  const hasWeather = weather && typeof weather.temperatureC === "number" && Boolean(weather.description);
  return (
    <Card colSpan="md:col-span-1" rowSpan="md:row-span-2" title="Current weather">
      <div className="flex h-full flex-col justify-between gap-4">
        <p className="text-xs text-neutral-400">{weather?.location || "Location unavailable"}</p>
        {hasWeather ? (
          <div className="flex items-center gap-3">
            {weather.iconUrl && <Image src={weather.iconUrl} alt={weather.description} width={64} height={64} unoptimized className="h-16 w-16 object-contain" />}
            <div>
              <p className="text-3xl leading-none font-serif">{Math.round(weather.temperatureC)}°C</p>
              <p className="text-sm font-light text-neutral-300">{weather.description}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm font-light text-neutral-300">{weather?.error || "Weather data unavailable."}</p>
        )}
      </div>
    </Card>
  );
}
