import { useState } from "react";
import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  ArrowRight,
  AtSign,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();

  const {
    register,
    user,
  } = useAuth();

  const [form, setForm] = useState({
    name: "",
    username: "",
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
    setForm((previousForm) => ({
      ...previousForm,
      [event.target.name]:
        event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      await register({
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      navigate("/", {
        replace: true,
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="nexus-auth-page register-page">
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
              Find your circle
            </span>

            <h1>
              Connect freely.
              <br />
              Share boldly.
              <br />
              Truly <span>belong.</span>
            </h1>

            <p>
              Create your profile, share your
              moments, and build meaningful
              connections on Nexus.
            </p>
          </div>

          <div className="auth-feature-list">
            <div>
              <span>01</span>
              <p>Create your identity</p>
            </div>

            <div>
              <span>02</span>
              <p>Discover new people</p>
            </div>

            <div>
              <span>03</span>
              <p>Share your story</p>
            </div>
          </div>
        </div>
      </section>

      <section className="nexus-auth-form-section">
        <form
          className="nexus-auth-card register-card"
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
              Join the community
            </span>

            <h2>Create your account</h2>

            <p>
              Build your profile and start
              connecting in a few seconds.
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

          <div className="auth-form-grid">
            <div className="auth-form-group">
              <label htmlFor="name">
                Full name
              </label>

              <div className="auth-input-wrapper">
                <UserRound size={19} />

                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="auth-form-group">
              <label htmlFor="username">
                Username
              </label>

              <div className="auth-input-wrapper">
                <AtSign size={19} />

                <input
                  id="username"
                  type="text"
                  name="username"
                  placeholder="yourusername"
                  value={form.username}
                  onChange={handleChange}
                  autoComplete="username"
                  required
                />
              </div>
            </div>
          </div>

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
                value={form.email}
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
                placeholder="Create a secure password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={6}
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
                ? "Creating account..."
                : "Create account"}
            </span>

            {!loading && (
              <ArrowRight size={19} />
            )}
          </button>

          <div className="auth-switch-text">
            <span>
              Already have an account?
            </span>

            <Link to="/login">
              Sign in
            </Link>
          </div>

          <p className="auth-terms">
            By creating an account, you agree
            to the Nexus community guidelines.
          </p>
        </form>
      </section>
    </main>
  );
}

export default Register;