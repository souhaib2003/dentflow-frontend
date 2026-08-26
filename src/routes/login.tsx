
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import LoginForm from "@/features/auth/components/LoginForm";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const demoEmail = "doctor@dentflow.test";
  const demoPassword = "Dentflow123!";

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

          {/* Demo Banner */}
          <div className="mb-5 w-full rounded-2xl border border-blue-200 bg-blue-50 p-4 shadow-sm">

            {/* Banner Header */}
            <div className="mb-3 flex items-center gap-2">

              <span className="text-sm font-semibold text-blue-900">
                🚀 Try DentFlow Demo
              </span>

              <span
                className="
                  rounded-full
                  bg-blue-100
                  px-2
                  py-0.5
                  text-[10px]
                  font-semibold
                  text-blue-700
                "
              >
                DEMO
              </span>

            </div>

            <p className="mb-3 text-xs leading-relaxed text-blue-700">
              Explore DentFlow and experience the platform using our
              demo account.
            </p>

            {/* Credentials */}
            <div className="mb-3 rounded-xl bg-white p-3 shadow-sm">

              <div className="flex items-center justify-between gap-3">

                <span className="text-xs text-muted-foreground">
                  Email
                </span>

                <span className="text-xs font-medium text-foreground">
                  {demoEmail}
                </span>

              </div>

              <div className="mt-2 flex items-center justify-between gap-3">

                <span className="text-xs text-muted-foreground">
                  Password
                </span>

                <span className="text-xs font-medium text-foreground">
                  {demoPassword}
                </span>

              </div>

            </div>

            {/* Development Notice */}
            <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3">

              <div className="flex items-start gap-2">

                <span className="text-base">
                  🚧
                </span>

                <div>

                  <p className="text-xs font-semibold text-amber-900">
                    Demo in Progress
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-amber-800">
                    DentFlow is currently under active development.
                    Some features are still being refined, but you can
                    already explore the main workflow and experience
                    the platform using the demo account.
                  </p>

                  <p className="mt-2 text-xs font-medium text-amber-900">
                    Your feedback is welcome.
                  </p>

                </div>

              </div>

            </div>

          </div>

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
