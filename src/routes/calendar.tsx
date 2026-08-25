import { createFileRoute } from "@tanstack/react-router";
import { Redirect } from "@/components/dental/Redirect";

export const Route = createFileRoute("/calendar")({
  component: () => <Redirect to="/appointments" />,
});
