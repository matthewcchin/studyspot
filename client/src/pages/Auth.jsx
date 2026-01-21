import { useState } from "react";

const Auth = ({ onAuth }) => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = mode === "login" ? { email: form.email, password: form.password } : form;
    const result = await onAuth({ mode, payload });
    if (result.error) {
      setMessage(result.error);
    }
  };

  return (
    <div className="page">
      <section className="section auth-section">
        <div className="auth-panel">
          <div className="auth-header">
            <h2>{mode === "login" ? "Welcome back" : "Create your atlas"}</h2>
            <p className="subhead">
              {mode === "login"
                ? "Sign in to save spots and add new reviews."
                : "Join the community of remote workers and students."}
            </p>
          </div>
          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "register" && (
              <label>
                Name
                <input
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  required
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                required
              />
            </label>
            {message && <p className="status">{message}</p>}
            <button type="submit" className="primary">
              {mode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>
          <button
            type="button"
            className="ghost"
            onClick={() => {
              setMode((prev) => (prev === "login" ? "register" : "login"));
              setMessage(null);
            }}
          >
            {mode === "login" ? "Need an account? Register" : "Already a member? Sign in"}
          </button>
        </div>
      </section>
    </div>
  );
};

export default Auth;
