import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Home from "../pages/Home.jsx";
import api from "../api";

vi.mock("../api", () => ({
  default: { get: vi.fn() },
  errMsg: (e) => e.message,
}));
vi.mock("../AuthContext.jsx", () => ({ useAuth: () => ({ user: { name: "Test User" } }) }));

const accounts = [
  { id: "1", name: "Needs", percentage: 50, balance: 899.98, accountNumber: "SV1" },
  { id: "2", name: "Wants", percentage: 30, balance: 699.98, accountNumber: "SV2" },
  { id: "3", name: "Savings", percentage: 20, balance: 400.02, accountNumber: "SV3" },
];

describe("Home page", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.unstubAllGlobals());

  it("greets the user and shows all three accounts", async () => {
    api.get.mockImplementation((url) =>
      Promise.resolve({ data: url.includes("accounts") ? accounts : [] })
    );
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(await screen.findByText(/Test/)).toBeInTheDocument();
    expect(screen.getByText("Needs")).toBeInTheDocument();
    expect(screen.getByText("Wants")).toBeInTheDocument();
    expect(screen.getByText("Savings")).toBeInTheDocument();
  });

  it("counts up to the total balance", async () => {
    /* Make the animation finish at once, so the test does not depend on timing */
    vi.stubGlobal("requestAnimationFrame", (cb) => setTimeout(() => cb(performance.now() + 5000), 0));
    vi.stubGlobal("cancelAnimationFrame", (id) => clearTimeout(id));

    api.get.mockImplementation((url) =>
      Promise.resolve({ data: url.includes("accounts") ? accounts : [] })
    );
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(await screen.findByText("₹1,999.98", {}, { timeout: 8000 })).toBeInTheDocument();
  });

  it("shows an empty message when there are no accounts", async () => {
    api.get.mockResolvedValue({ data: [] });
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(await screen.findByText("No savings accounts yet")).toBeInTheDocument();
  });

  it("shows an error when the API fails", async () => {
    api.get.mockRejectedValue(new Error("Cannot reach the server"));
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(await screen.findByText("Cannot reach the server")).toBeInTheDocument();
  });
});