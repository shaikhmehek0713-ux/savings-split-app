import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Register from "../pages/Register.jsx";
import api from "../api";

const mocks = vi.hoisted(() => ({ login: vi.fn(), navigate: vi.fn() }));

vi.mock("../api", () => ({
  default: { post: vi.fn() },
  errMsg: (e) => e.message,
}));
vi.mock("../AuthContext.jsx", () => ({ useAuth: () => ({ login: mocks.login }) }));
vi.mock("react-router-dom", async (original) => ({
  ...(await original()),
  useNavigate: () => mocks.navigate,
}));

const field = (name) => document.querySelector(`input[name="${name}"]`);
const setup = () => render(<MemoryRouter><Register /></MemoryRouter>);

describe("Register page", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the form and a link to login", () => {
    setup();
    expect(screen.getByRole("heading", { name: "Create your account" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
  });

  it("shows errors for an empty form", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Create Account" }));
    expect(screen.getByText("Enter your name")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
    expect(screen.getByText("At least 6 characters")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("rejects a short password", async () => {
    setup();
    await userEvent.type(field("name"), "Test User");
    await userEvent.type(field("email"), "test@example.com");
    await userEvent.type(field("password"), "123");
    await userEvent.click(screen.getByRole("button", { name: "Create Account" }));
    expect(screen.getByText("At least 6 characters")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("registers, logs in and goes to the dashboard", async () => {
    api.post
      .mockResolvedValueOnce({ data: { id: "1" } })
      .mockResolvedValueOnce({ data: { token: "T123", user: { name: "Test User" } } });
    setup();
    await userEvent.type(field("name"), "Test User");
    await userEvent.type(field("email"), "test@example.com");
    await userEvent.type(field("password"), "secret1");
    await userEvent.click(screen.getByRole("button", { name: "Create Account" }));
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/"));
    expect(api.post).toHaveBeenNthCalledWith(1, "/auth/register", {
      name: "Test User", email: "test@example.com", password: "secret1",
    });
    expect(api.post).toHaveBeenNthCalledWith(2, "/auth/login", { email: "test@example.com", password: "secret1" });
    expect(mocks.login).toHaveBeenCalledWith("T123", { name: "Test User" });
  });

  it("shows the server error when the email is already registered", async () => {
    api.post.mockRejectedValue(new Error("Email already registered"));
    setup();
    await userEvent.type(field("name"), "Test User");
    await userEvent.type(field("email"), "test@example.com");
    await userEvent.type(field("password"), "secret1");
    await userEvent.click(screen.getByRole("button", { name: "Create Account" }));
    expect(await screen.findByText("Email already registered")).toBeInTheDocument();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
