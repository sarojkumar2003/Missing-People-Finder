import { useState } from "react";
import forgotImage from "../../assets/images/Forgot.png";

export default function ForgotPassword() {

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Password reset request for:", email);

    setMessage("If this email exists, a reset link has been sent.");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">

      <div className="grid md:grid-cols-2 shadow-lg rounded-xl overflow-hidden max-w-5xl w-full">

        {/* Left Image */}
        <div className="hidden md:flex items-center justify-center p-6">

          <img
            src={forgotImage}
            alt="Forgot Password Illustration"
            className="w-full max-w-lg object-contain"
          />

        </div>

        {/* Form Section */}
        <div className="p-8 bg-white">

          <h2 className="text-2xl font-bold text-center mb-6 text-purple-700">
            Forgot Password
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email Input */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Email Address
              </label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition"
            >
              Send Reset Link
            </button>

          </form>

          {/* Success Message */}
          {message && (
            <p className="text-green-600 text-sm mt-4 text-center">
              {message}
            </p>
          )}

        </div>

      </div>

    </div>
  );
}