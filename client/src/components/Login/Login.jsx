import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../../api";
import { useAuth } from "../../Context/AuthContext";

const Login = ({
  setShowLogin,
  currState,
  setLoginState,
  setUser,
  onLoginSuccess,
  setPendingAction,
}) => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Reset form fields
  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
  };

  // Close login popup
  const handleClose = () => {
    resetForm();
    setMessage("");
    setPendingAction?.(null);
    setShowLogin(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      // Registration
      if (currState === "register") {
        const data = await registerUser(name, email, password);

        setMessage(data.message || "Registration successful!");

        resetForm();
        setLoginState("login");

        return;
      }

      // Login API
      const data = await loginUser(email, password);

      if (!data.token) {
        throw new Error("Login token was not received");
      }

      // Update AuthContext
      login(data.token);

      // Save user details
      localStorage.setItem("user", JSON.stringify(data.user));

      setUser(data.user);

      // Clear form
      resetForm();

      // Close popup
      setShowLogin(false);

      // Continue original action
      const actionContinued = onLoginSuccess?.();

      // Open dashboard if no pending action
      if (!actionContinued) {
        navigate("/user-dashboard");
      }

    } catch (error) {
      console.error("Authentication error:", error);
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#6B4B50]/50 backdrop-blur-sm flex items-center justify-center z-50 p-3 overflow-y-auto">

      {/* Login / Register Popup */}

      <div className="relative bg-[#FFF9F6] w-[420px] max-w-full max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl p-7 mx-auto border border-[#F0D6DE] max-[824px]:w-[350px] max-[824px]:p-5 max-[400px]:w-full max-[400px]:p-4">

        {/* Close Button */}

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close login popup"
          className="absolute top-3 right-4 text-2xl text-[#9F5B69] hover:text-[#C9828F] transition"
        >
          &times;
        </button>

        {/* Brand Name */}

        <h1 className="text-[#C9828F] font-semibold cursive text-3xl font-[Allura] text-center">
          CuddleLoops ♡
        </h1>

        <p className="text-[#9F5B69] text-[10px] tracking-[2px] text-center mt-1 mb-3">
          LITTLE LOOPS, LOTS OF LOVE.
        </p>

        <div className="login-container">

          {/* Welcome Message */}

          <p className="text-[#C9828F] text-base pb-2 text-center">
            {currState === "login"
              ? "Welcome back, lovely! ♡"
              : "Join our little handmade world!"}
          </p>

          {/* Form Heading */}

          <h1 className="text-[#4A3835] text-xl font-bold mb-3 border-b-2 border-[#EBCBD4] p-1">
            {currState === "login"
              ? "Login to Your Account"
              : "Create Your Account"}
          </h1>

          {/* Form */}

          <form
            onSubmit={handleSubmit}
            className="login-form flex flex-col"
            autoComplete={currState === "register" ? "off" : "on"}
          >

            {/* Name Field */}

            {currState === "register" && (
              <div className="user-input flex flex-col mb-2">

                <label
                  htmlFor="name"
                  className="text-[#4A3835] text-sm mb-1"
                >
                  Your Name
                </label>

                <input
                  type="text"
                  id="name"
                  name="name"
                  autoComplete="name"
                  placeholder="Enter your name"
                  onChange={(e) => setName(e.target.value)}
                  value={name}
                  required
                  className="bg-[#F9E9EE] p-1.5 rounded-lg border border-[#EBCBD4] outline-none focus:border-[#C9828F] transition text-sm"
                />

              </div>
            )}

            {/* Email Field */}

            <div className="user-input flex flex-col mb-2">

              <label
                htmlFor="email"
                className="text-[#4A3835] text-sm mb-1"
              >
                Email Address
              </label>

              <input
                type="email"
                id="email"
                name="email"
                autoComplete={
                  currState === "register" ? "off" : "username"
                }
                placeholder="Enter your email"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                required
                className="bg-[#F9E9EE] p-1.5 rounded-lg border border-[#EBCBD4] outline-none focus:border-[#C9828F] transition text-sm"
              />

            </div>

            {/* Password Field */}

            <div className="user-input flex flex-col mb-2">

              <label
                htmlFor="password"
                className="text-[#4A3835] text-sm mb-1"
              >
                Password
              </label>

              <input
                type="password"
                id="password"
                name="password"
                autoComplete={
                  currState === "register"
                    ? "new-password"
                    : "current-password"
                }
                placeholder="Enter your password"
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                required
                className="bg-[#F9E9EE] p-1.5 rounded-lg border border-[#EBCBD4] outline-none focus:border-[#C9828F] transition text-sm"
              />

            </div>

            {/* Submit Button */}

            <button
              className="bg-[#C9828F] text-white mx-2 rounded-full px-6 py-2 mt-3 text-sm font-semibold hover:bg-[#9F5B69] transition-all duration-300 hover:-translate-y-1 border border-[#D8A6B2] disabled:opacity-60 disabled:cursor-not-allowed"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : currState === "login"
                  ? "Login ♡"
                  : "Create Account ♡"}
            </button>

          </form>

          {/* Message */}

          {message && (
            <p
              role="status"
              className="text-[#9F5B69] text-sm text-center mt-2"
            >
              {message}
            </p>
          )}

          {/* Registration Terms */}

          {currState === "register" && (
            <div className="login-condition flex flex-row gap-2 py-2 text-[#9F5B69] items-start text-xs">

              <input
                type="checkbox"
                id="terms"
                required
                className="mt-1 accent-[#C9828F] shrink-0"
              />

              <label htmlFor="terms">
                By continuing, I agree to the terms of use and privacy policy.
              </label>

            </div>
          )}

          {/* Switch Login / Register */}

          <div className="statement py-2 text-[#9F5B69] text-sm">

            {currState === "login" ? (

              <p>
                New to CuddleLoops?{" "}

                <span
                  onClick={() => {
                    resetForm();
                    setMessage("");
                    setLoginState("register");
                  }}
                  className="cursor-pointer font-semibold hover:text-[#493139] underline underline-offset-2"
                >
                  Create an account
                </span>
              </p>

            ) : (

              <p>
                Already part of our little world?{" "}

                <span
                  onClick={() => {
                    resetForm();
                    setMessage("");
                    setLoginState("login");
                  }}
                  className="cursor-pointer font-semibold hover:text-[#493139] underline underline-offset-2"
                >
                  Login here
                </span>
              </p>

            )}

          </div>

          {/* Bottom Message */}

          <p className="text-center text-[11px] text-[#B0888E] mt-1">
            Made with love, just for you. ♡
          </p>

        </div>
      </div>
    </div>
  );
};

export default Login;