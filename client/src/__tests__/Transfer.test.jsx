import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Transfer from "../pages/Transfer.jsx";
import api from "../api";

vi.mock("../api", () => ({
  default: { get: vi.fn(), post: vi.fn() },
  errMsg: (e) => e.message,
}));

const accounts = [
  { id: "1", name: "Needs", balance: 899.98 },
  { id: "2", name: "Wants", balance: 699.98 },
  { id: "3", name: "Savings", balance: 400.02 },
];

const setup = async () => {
  api.get.mockResolvedValue({ data: accounts });
  render(<MemoryRouter><Transfer /></MemoryRouter>);
  await screen.findByText("From");
};

describe("Transfer page", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows all the accounts to choose from", async () => {
    await setup();
    expect(screen.getAllByText("Needs")).toHaveLength(2);
    expect(screen.getAllByText("Savings")).toHaveLength(2);
  });

  it("asks the user to choose accounts before transferring", async () => {
    await setup();
    await userEvent.click(screen.getByRole("button", { name: "Transfer Money" }));
    expect(screen.getByText("Please choose both accounts.")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("warns when the amount is more than the balance", async () => {
    await setup();
    const [fromNeeds] = screen.getAllByRole("button", { name: /Needs/ });
    await userEvent.click(fromNeeds);
    const toButtons = screen.getAllByRole("button", { name: /Wants/ });
    await userEvent.click(toButtons[1]);
    await userEvent.type(screen.getByPlaceholderText("Enter amount"), "5000");
    expect(screen.getAllByText("Not enough balance in Needs.").length).toBeGreaterThan(0);
  });

  it("sends the transfer to the API", async () => {
    api.post.mockResolvedValue({ data: [] });
    await setup();
    await userEvent.click(screen.getAllByRole("button", { name: /Needs/ })[0]);
    await userEvent.click(screen.getAllByRole("button", { name: /Wants/ })[1]);
    await userEvent.click(screen.getByRole("button", { name: "₹100" }));
    await userEvent.click(screen.getByRole("button", { name: "Transfer Money" }));
    expect(api.post).toHaveBeenCalledWith("/accounts/transfer", {
      fromAccountId: "1",
      toAccountId: "2",
      amount: 100,
    });
  });
});
