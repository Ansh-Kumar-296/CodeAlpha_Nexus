import { useState } from "react";
import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login, user } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (event) => {
    setFormData((previousData) => ({
      ...previousData,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      navigate("/", {
        replace: true,
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to login"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="nexus-auth-page">
      <section className="nexus-auth-visual">
        <div className="auth-glow auth-glow-one" />
        <div className="auth-glow auth-glow-two" />

        <div className="auth-visual-content">
          <Link
            to="/"
            className="auth-brand"
          >
            <img
              src="/logo.png"
              alt="Nexus logo"
            />

            <div>
              <strong>Nexus</strong>
              <span>
                Connect. Share. Belong.
              </span>
            </div>
          </Link>

          <div className="auth-visual-copy">
            <span className="auth-eyebrow">
              Welcome back
            </span>

            <h1>
              Your people.
              <br />
              Your stories.
              <br />
              Your <span>space.</span>
            </h1>

            <p>
              Sign in and continue sharing
              moments, discovering people, and
              staying connected.
            </p>
          </div>

          <div className="auth-visual-footer">
            <div className="auth-community-stack">
              <span>A</span>
              <span>N</span>
              <span>S</span>
              <span>+</span>
            </div>

            <p>
              Join the Nexus community
            </p>
          </div>
        </div>
      </section>

      <section className="nexus-auth-form-section">
        <form
          className="nexus-auth-card"
          onSubmit={handleSubmit}
        >
          <div className="auth-mobile-brand">
            <img
              src="/logo.png"
              alt="Nexus logo"
            />

            <div>
              <strong>Nexus</strong>
              <span>
                Connect. Share. Belong.
              </span>
            </div>
          </div>

          <div className="auth-heading">
            <span className="auth-heading-label">
              Welcome back
            </span>

            <h2>Sign in to Nexus</h2>

            <p>
              Enter your details to continue
              to your account.
            </p>
          </div>

          {error && (
            <div
              className="auth-error-message"
              role="alert"
            >
              {error}
            </div>
          )}

          <div className="auth-form-group">
            <label htmlFor="email">
              Email address
            </label>

            <div className="auth-input-wrapper">
              <Mail size={19} />

              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="auth-form-group">
            <label htmlFor="password">
              Password
            </label>

            <div className="auth-input-wrapper">
              <LockKeyhole size={19} />

              <input
                id="password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(
                    (previous) => !previous
                  )
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="nexus-auth-submit"
            disabled={loading}
          >
            <span>
              {loading
                ? "Signing in..."
                : "Sign in"}
            </span>

            {!loading && (
              <ArrowRight size={19} />
            )}
          </button>

          <div className="auth-switch-text">
            <span>
              New to Nexus?
            </span>

            <Link to="/register">
              Create an account
            </Link>
          </div>

          <p className="auth-terms">
            By continuing, you agree to the
            Nexus community guidelines.
          </p>
        </form>
      </section>
    </main>
  );
}

export default Login;