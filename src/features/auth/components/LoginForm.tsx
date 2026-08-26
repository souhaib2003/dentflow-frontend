
import { motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import api from "@/lib/api";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  // Demo account
  const [email, setEmail] = useState("doctor@dentflow.test");
  const [password, setPassword] = useState("Dentflow123!");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      console.log("User logged:", user);

      setTimeout(() => {
        window.location.href = "/";
      }, 600);

    } catch (error: any) {

      setError(
        error.response?.data?.message ||
        "Invalid email or password"
      );

      setLoading(false);
    }
  };

  const handleSubmit = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    handleLogin();
  };

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 30,
        scale: 0.96,
        filter: "blur(6px)",
      }}

      animate={{
        opacity: loading ? 0 : 1,
        y: loading ? -40 : 0,
        scale: loading ? 0.95 : 1,
        filter: loading
          ? "blur(8px)"
          : "blur(0px)",
      }}

      transition={{
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      }}

      className="
        rounded-2xl
        border
        border-border/60
        bg-white/90
        p-8
        shadow-[0_20px_50px_rgba(0,0,0,0.08)]
        backdrop-blur
      "
    >

      <form onSubmit={handleSubmit}>

        <div className="space-y-6">

          {/* Header */}
          <div>

            <h2
              className="
                text-2xl
                font-semibold
                tracking-tight
                text-gray-900
              "
            >
              Sign in to your account
            </h2>

            <p
              className="
                mt-2
                text-sm
                text-muted-foreground
              "
            >
              Welcome back. Please enter your details.
            </p>

          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{
                opacity: 0,
                y: -10,
              }}

              animate={{
                opacity: 1,
                y: 0,
              }}

              className="
                rounded-lg
                bg-red-50
                px-3
                py-2
                text-sm
                text-red-600
              "
            >
              {error}
            </motion.div>
          )}

          {/* Email */}
          <div className="space-y-2">

            <Label
              className="
                text-sm
                font-medium
                text-gray-700
              "
            >
              Email
            </Label>

            <Input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="doctor@clinic.com"
              autoComplete="email"
              className="
                h-12
                rounded-xl
                border-border
                transition-all
                duration-300
                hover:border-primary/40
                hover:shadow-md
                focus:border-primary
                focus:ring-4
                focus:ring-primary/10
              "
            />

          </div>

          {/* Password */}
          <div className="space-y-2">

            <div className="flex items-center justify-between">

              <Label
                className="
                  text-sm
                  font-medium
                  text-gray-700
                "
              >
                Password
              </Label>

              <button
                type="button"
                className="
                  text-sm
                  font-medium
                  text-primary
                  transition
                  hover:underline
                "
              >
                Forgot password?
              </button>

            </div>

            <div className="relative">

              <Input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                placeholder="••••••••"
                autoComplete="current-password"
                className="
                  h-12
                  rounded-xl
                  pr-12
                  border-border
                  transition-all
                  duration-300
                  hover:border-primary/40
                  hover:shadow-md
                  focus:border-primary
                  focus:ring-4
                  focus:ring-primary/10
                "
              />

              {/* Show / Hide password */}
              <button
                type="button"
                onClick={() =>
                  setShowPassword(
                    !showPassword
                  )
                }
                className="
                  absolute
                  right-3
                  top-1/2
                  -translate-y-1/2
                  text-muted-foreground
                  transition
                  hover:scale-110
                  hover:text-primary
                "
              >

                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}

              </button>

            </div>

          </div>

          {/* Remember me */}
          <div className="flex items-center gap-2">

            <input
              type="checkbox"
              className="
                h-4
                w-4
                rounded
                border-border
                transition-all
                duration-200
                hover:scale-110
                checked:scale-105
                checked:accent-primary
              "
            />

            <span
              className="
                text-sm
                text-gray-600
              "
            >
              Remember me
            </span>

          </div>

          {/* Sign In */}
          <Button
            type="submit"
            disabled={loading}
            className="
              h-12
              w-full
              rounded-xl
              bg-primary
              text-base
              font-medium
              transition-all
              duration-300
              hover:-translate-y-1
              hover:shadow-xl
              active:scale-95
              disabled:opacity-70
            "
          >

            {loading ? (
              <span className="flex items-center gap-2">

                <span
                  className="
                    h-4
                    w-4
                    animate-spin
                    rounded-full
                    border-2
                    border-white/40
                    border-t-white
                  "
                />

                Signing in...

              </span>
            ) : (
              "Sign In"
            )}

          </Button>

        </div>

      </form>

    </motion.div>
  );
}
