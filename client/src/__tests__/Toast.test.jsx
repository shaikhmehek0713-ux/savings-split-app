import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Toast from "../components/Toast.jsx";

describe("Toast component", () => {
  it("renders nothing when there is no message", () => {
    const { container } = render(<Toast toast={null} onClose={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows a success message", () => {
    render(<Toast toast={{ type: "success", text: "Split done" }} onClose={() => {}} />);
    expect(screen.getByText("Split done")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveClass("success");
  });

  it("shows an error message", () => {
    render(<Toast toast={{ type: "error", text: "Something failed" }} onClose={() => {}} />);
    expect(screen.getByRole("status")).toHaveClass("error");
  });

  it("calls onClose when the close button is clicked", async () => {
    const onClose = vi.fn();
    render(<Toast toast={{ type: "success", text: "Hi" }} onClose={onClose} />);
    await userEvent.click(screen.getByLabelText("Close message"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
