import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import History from "../pages/History.jsx";
import api from "../api";

vi.mock("../api", () => ({
  default: { get: vi.fn() },
  errMsg: (e) => e.message,
}));

const now = new Date().toISOString();
const transactions = [
  { id: "1", account: "Savings", type: "split", amount: 200.01, date: now },
  { id: "2", account: "Wants", type: "transfer", amount: 100, date: now },
  { id: "3", account: "Needs", type: "transfer", amount: -100, date: now },
];

describe("History page", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lists the transactions and totals", async () => {
    api.get.mockResolvedValue({ data: transactions });
    render(<History />);
    expect(await screen.findByText("Transaction History")).toBeInTheDocument();
    expect(screen.getByText("+₹200.01")).toBeInTheDocument();
    expect(screen.getByText("-₹100.00")).toBeInTheDocument();
    expect(screen.getByText("Today")).toBeInTheDocument();
  });

  it("filters by transaction type", async () => {
    api.get.mockResolvedValue({ data: transactions });
    render(<History />);
    await screen.findByText("Transaction History");
    await userEvent.click(screen.getByRole("button", { name: "Splits" }));
    expect(screen.getByText("+₹200.01")).toBeInTheDocument();
    expect(screen.queryByText("-₹100.00")).not.toBeInTheDocument();
  });

  it("searches by account name", async () => {
    api.get.mockResolvedValue({ data: transactions });
    render(<History />);
    await screen.findByText("Transaction History");
    await userEvent.type(screen.getByPlaceholderText(/Search/), "wants");
    expect(screen.getByText("+₹100.00")).toBeInTheDocument();
    expect(screen.queryByText("+₹200.01")).not.toBeInTheDocument();
  });

  it("shows a friendly message when nothing matches", async () => {
    api.get.mockResolvedValue({ data: transactions });
    render(<History />);
    await screen.findByText("Transaction History");
    await userEvent.type(screen.getByPlaceholderText(/Search/), "zzz");
    expect(screen.getByText("No matching transactions")).toBeInTheDocument();
  });

  it("shows an empty state with no transactions", async () => {
    api.get.mockResolvedValue({ data: [] });
    render(<History />);
    expect(await screen.findByText("No transactions yet")).toBeInTheDocument();
  });

  it("shows an error when the API fails", async () => {
    api.get.mockRejectedValue(new Error("Cannot reach the server"));
    render(<History />);
    expect(await screen.findByText("Cannot reach the server")).toBeInTheDocument();
  });
});
