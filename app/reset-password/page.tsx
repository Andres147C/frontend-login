import ResetPasswordForm from "@/components/reset-password-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default function Page() {
  return <ResetPasswordForm />;
}
