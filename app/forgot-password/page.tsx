import ForgotPasswordForm from "@/components/forgot-password-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function Page() {
  return <ForgotPasswordForm />;
}
