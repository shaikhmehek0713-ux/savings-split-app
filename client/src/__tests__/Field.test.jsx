import { render, screen } from "@testing-library/react";
import Field from "../components/Field.jsx";

describe("Field component", () => {
  it("shows the label and the input", () => {
    render(<Field label="Email" name="email" placeholder="you@example.com" />);
    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("you@example.com")).toBeInTheDocument();
  });

  it("shows an error message when there is one", () => {
    render(<Field label="Email" error="Enter a valid email" />);
    expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
  });

  it("shows no error message when there is none", () => {
    render(<Field label="Email" />);
    expect(screen.queryByText("Enter a valid email")).not.toBeInTheDocument();
  });
});
