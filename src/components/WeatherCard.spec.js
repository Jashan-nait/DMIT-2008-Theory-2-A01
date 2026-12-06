import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import WeatherCard from "./WeatherCard";

vi.mock("./Card", () => ({ default: ({ title, children }) => createElement("section", null, createElement("h2", null, title), children) }));

it("displays the location, rounded temperature, description and icon", () => {
  render(createElement(WeatherCard, { weather: { location: "Edmonton, CA", temperatureC: 12.7, description: "Moderate Rain", iconUrl: "https://openweathermap.org/img/wn/10d@2x.png" } }));
  expect(screen.getByRole("heading", { name: "Current weather" })).toBeInTheDocument();
  expect(screen.getByText("Edmonton, CA")).toBeInTheDocument();
  expect(screen.getByText("13°C")).toBeInTheDocument();
  expect(screen.getByText("Moderate Rain")).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Moderate Rain" })).toHaveAttribute("src", "https://openweathermap.org/img/wn/10d@2x.png");
});

it("displays the weather error without an icon", () => {
  render(createElement(WeatherCard, { weather: { location: "Edmonton", error: "Unable to load current weather right now." } }));
  expect(screen.getByText("Edmonton")).toBeInTheDocument();
  expect(screen.getByText("Unable to load current weather right now.")).toBeInTheDocument();
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});
