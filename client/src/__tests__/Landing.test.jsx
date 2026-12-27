import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Landing from "../pages/Landing.jsx";
import Mascot from "../components/Mascot.jsx";

describe("Landing page", () => {
  const setup = () => render(<MemoryRouter><Landing /></MemoryRouter>);

  it("shows the main headline", () => {
    setup();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Split your savings. Spark your goals.");
  });

  it("links to login and register", () => {
    setup();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Sign up" })).toHaveAttribute("href", "/register");
    expect(screen.getByRole("link", { name: "Get started free" })).toHaveAttribute("href", "/register");
    expect(screen.getByRole("link", { name: "I have an account" })).toHaveAttribute("href", "/login");
  });

  it("shows the three feature cards", () => {
    setup();
    expect(screen.getByText("Smart split")).toBeInTheDocument();
    expect(screen.getByText("Instant transfer")).toBeInTheDocument();
    expect(screen.getByText("Clear history")).toBeInTheDocument();
  });

  it("shows the coin mascot with the three mini coins", () => {
    setup();
    expect(screen.getByRole("img", { name: /coin mascot/i })).toBeInTheDocument();
    expect(screen.getByText("Needs")).toBeInTheDocument();
    expect(screen.getByText("Wants")).toBeInTheDocument();
    expect(screen.getByText("Savings")).toBeInTheDocument();
  });
});

describe("Mascot component", () => {
  it("renders the percentages of the default scheme", () => {
    render(<Mascot />);
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText("30%")).toBeInTheDocument();
    expect(screen.getByText("20%")).toBeInTheDocument();
  });
});
