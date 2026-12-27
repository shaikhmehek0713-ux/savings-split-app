import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Layout from "../components/Layout.jsx";

const auth = vi.hoisted(() => ({ user: { name: "Test User" }, logout: vi.fn() }));
vi.mock("../AuthContext.jsx", () => ({ useAuth: () => auth }));

const setup = (path = "/") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<p>Home content</p>} />
          <Route path="/split" element={<p>Split content</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe("Layout component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.user = { name: "Test User" };
    delete document.documentElement.dataset.theme;
  });

  it("shows the brand and the user's name", () => {
    setup();
    expect(screen.getByText("Savings Split")).toBeInTheDocument();
    expect(screen.getByText("Welcome back, Test User")).toBeInTheDocument();
  });

  it("falls back to 'User' when there is no name", () => {
    auth.user = null;
    setup();
    expect(screen.getByText("Welcome back, User")).toBeInTheDocument();
  });

  it("shows the four navigation links", () => {
    setup();
    expect(screen.getByRole("link", { name: /Home/ })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /Split/ })).toHaveAttribute("href", "/split");
    expect(screen.getByRole("link", { name: /Transfer/ })).toHaveAttribute("href", "/transfer");
    expect(screen.getByRole("link", { name: /History/ })).toHaveAttribute("href", "/history");
  });

  it("shows the page content and marks the current link", () => {
    setup("/split");
    expect(screen.getByText("Split content")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Split/ })).toHaveClass("selected");
    expect(screen.getByRole("link", { name: /Home/ })).not.toHaveClass("selected");
  });

  it("switches page when a link is clicked", async () => {
    setup();
    await userEvent.click(screen.getByRole("link", { name: /Split/ }));
    expect(screen.getByText("Split content")).toBeInTheDocument();
  });

  it("calls logout when the logout button is clicked", async () => {
    setup();
    await userEvent.click(screen.getByText("↗"));
    expect(auth.logout).toHaveBeenCalledTimes(1);
  });

  it("toggles between light and dark theme", async () => {
    document.documentElement.dataset.theme = "dark";
    setup();
    await userEvent.click(screen.getByText("◐"));
    expect(document.documentElement.dataset.theme).toBe("light");
    await userEvent.click(screen.getByText("◐"));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("uses the system theme when none is chosen yet", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    setup();
    await userEvent.click(screen.getByText("◐"));
    expect(document.documentElement.dataset.theme).toBe("light");
    vi.unstubAllGlobals();
  });
});
