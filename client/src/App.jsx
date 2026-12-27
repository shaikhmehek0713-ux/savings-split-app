import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Split from "./pages/Split";
import Transfer from "./pages/Transfer";
import History from "./pages/History";
import Landing from "./pages/Landing";

import Layout from "./components/Layout";

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/welcome"
        element={user ? <Navigate to="/" replace /> : <Landing />}
      />

      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <Register />}
      />

      <Route
        path="/"
        element={user ? <Layout /> : <Navigate to="/welcome" replace />}
      >
        <Route index element={<Home />} />
        <Route path="split" element={<Split />} />
        <Route path="transfer" element={<Transfer />} />
        <Route path="history" element={<History />} />
      </Route>

      <Route
        path="*"
        element={<Navigate to={user ? "/" : "/welcome"} replace />}
      />
    </Routes>
  );
}

export default App;