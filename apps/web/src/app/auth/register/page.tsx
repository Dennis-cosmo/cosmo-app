import { Metadata } from "next";
import RegisterPageContent from "../../../components/auth/RegisterPageContent";

export const metadata: Metadata = {
  title: "Registro | Cosmo",
  description: "Crea una nueva cuenta en Cosmo",
};

export default function RegisterPage() {
  return <RegisterPageContent />;
}
