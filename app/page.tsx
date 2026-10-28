import LoginForm from "@/components/login-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function Page() {
  return <LoginForm />;
}
