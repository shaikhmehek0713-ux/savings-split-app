import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Login from "../pages/Login.jsx";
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
const setup = () => render(<MemoryRouter><Login /></MemoryRouter>);

describe("Login page", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the form and a link to register", () => {
    setup();
    expect(screen.getByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/register");
  });

  it("shows errors when the form is empty", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Log In" }));
    expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("rejects an invalid email", async () => {
    setup();
    await userEvent.type(field("email"), "abc");
    await userEvent.type(field("password"), "secret1");
    await userEvent.click(screen.getByRole("button", { name: "Log In" }));
    expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("logs in and goes to the dashboard", async () => {
    api.post.mockResolvedValue({ data: { token: "T123", user: { name: "Test User" } } });
    setup();
    await userEvent.type(field("email"), "test@example.com");
    await userEvent.type(field("password"), "secret1");
    await userEvent.click(screen.getByRole("button", { name: "Log In" }));
    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith("/auth/login", { email: "test@example.com", password: "secret1" })
    );
    expect(mocks.login).toHaveBeenCalledWith("T123", { name: "Test User" });
    expect(mocks.navigate).toHaveBeenCalledWith("/");
  });

  it("shows the server error when the login fails", async () => {
    api.post.mockRejectedValue(new Error("Invalid email or password"));
    setup();
    await userEvent.type(field("email"), "test@example.com");
    await userEvent.type(field("password"), "wrongpass");
    await userEvent.click(screen.getByRole("button", { name: "Log In" }));
    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
