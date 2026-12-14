import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // true while waiting for server
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      login(data);
    } catch (err) {
      if (err.response) {
        // Server replied with a message (wrong password etc.)
        setError(err.response.data?.message || "Something went wrong");
      } else {
        // No reply at all = server is asleep
        setError("Server is waking up, Wait 30-50 seconds, then press Login again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card" onSubmit={handleSubmit}>
        <h2>Welcome back!</h2>
        {error && <p className="error">{error}</p>}
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Login"}
        </button>
        {loading && <small>First login can take up to 50 seconds ⏳</small>}
        <p>New here? <Link to="/register">Create account</Link></p>
      </form>
    </div>
  );
}