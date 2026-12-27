import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Split from "../pages/Split.jsx";
import api from "../api";

vi.mock("../api", () => ({
  default: { get: vi.fn(), post: vi.fn() },
  errMsg: (e) => e.message,
}));

describe("Split page", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the live preview for the 50-30-20 scheme (rounding adds up exactly)", async () => {
    render(<Split />);
    await userEvent.type(screen.getByPlaceholderText("Enter amount"), "999.99");
    expect(screen.getByText("₹499.99")).toBeInTheDocument();
    expect(screen.getByText("₹299.99")).toBeInTheDocument();
    expect(screen.getByText("₹200.01")).toBeInTheDocument();
  });

  it("updates the preview when another scheme is chosen", async () => {
    render(<Split />);
    await userEvent.type(screen.getByPlaceholderText("Enter amount"), "999.99");
    await userEvent.click(screen.getByRole("button", { name: /70-20-10/ }));
    expect(screen.getByText("₹699.99")).toBeInTheDocument();
    expect(screen.getByText("₹199.99")).toBeInTheDocument();
    expect(screen.getByText("₹100.01")).toBeInTheDocument();
  });

  it("fills the amount when a quick chip is clicked", async () => {
    render(<Split />);
    await userEvent.click(screen.getByRole("button", { name: "₹1,000" }));
    expect(screen.getByPlaceholderText("Enter amount")).toHaveValue(1000);
  });

  it("shows a validation error when the amount is empty", async () => {
    render(<Split />);
    await userEvent.click(screen.getByRole("button", { name: "Split Money" }));
    expect(screen.getByText("Please enter an amount above 0.")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("rejects more than 2 decimal places", async () => {
    render(<Split />);
    await userEvent.type(screen.getByPlaceholderText("Enter amount"), "10.123");
    await userEvent.click(screen.getByRole("button", { name: "Split Money" }));
    expect(screen.getByText("Use at most 2 decimal places.")).toBeInTheDocument();
  });

  it("sends the right data to the API and shows a success message", async () => {
    api.post.mockResolvedValue({ data: [] });
    render(<Split />);
    await userEvent.type(screen.getByPlaceholderText("Enter amount"), "500");
    await userEvent.click(screen.getByRole("button", { name: "Split Money" }));
    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith("/accounts/split", { scheme: "50-30-20", amount: 500 })
    );
    expect(await screen.findByText(/split with 50-30-20/)).toBeInTheDocument();
  });

  it("shows an error message when the API fails", async () => {
    api.post.mockRejectedValue(new Error("Unknown scheme"));
    render(<Split />);
    await userEvent.type(screen.getByPlaceholderText("Enter amount"), "500");
    await userEvent.click(screen.getByRole("button", { name: "Split Money" }));
    expect(await screen.findByText("Unknown scheme")).toBeInTheDocument();
  });
});
