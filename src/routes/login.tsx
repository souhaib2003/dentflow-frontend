import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import LoginForm from "@/features/auth/components/LoginForm";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-6">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-white" />

        {/* Blue glow */}
        <div
          className="
            absolute
            -left-40
            top-20
            h-[450px]
            w-[450px]
            rounded-full
            bg-blue-400/30
            blur-[120px]
          "
        />

        {/* Cyan glow */}
        <div
          className="
            absolute
            -right-40
            top-0
            h-[500px]
            w-[500px]
            rounded-full
            bg-cyan-300/30
            blur-[120px]
          "
        />

        {/* Violet glow */}
        <div
          className="
            absolute
            bottom-[-150px]
            left-1/2
            h-[450px]
            w-[450px]
            -translate-x-1/2
            rounded-full
            bg-violet-300/25
            blur-[120px]
          "
        />
      </div>

      {/* Header */}
      <div className="absolute left-0 top-0 z-20 w-full px-8 py-6">
        <div className="flex items-center gap-3">
          <div
            className="
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-xl
              bg-primary
              text-xl
              text-white
              shadow-lg
            "
          >
            🦷
          </div>

          <span className="text-xl font-semibold tracking-tight">
            DentFlow
          </span>
        </div>
      </div>

      {/* Divider */}
      <div className="absolute left-0 top-20 z-20 h-px w-full bg-border/60" />

      {/* Login */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-20 w-full max-w-md translate-y-10"
      >
        <div className="flex min-h-screen flex-col items-center justify-start pt-20">
          {/* Login Form */}
          <LoginForm />

          {/* Footer */}
          <p className="mt-8 text-center text-sm text-muted-foreground">
            © 2026 DentFlow. All rights reserved.
          </p>
        </div>
      </motion.div>
    </div>
  );
}