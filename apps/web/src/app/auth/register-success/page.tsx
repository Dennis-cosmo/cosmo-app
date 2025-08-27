"use client";

import IconPrincipal from "../../../components/logos/IconPrincipal";
import LogoPrincipal from "../../../components/logos/LogoPrincipal";
import { Button } from "../../../components/ui/Button";
import { useTranslation } from "../../../hooks/useTranslation";

export default function RegisterSuccessPage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex items-center justify-center bg-pure-white dark:bg-deep-space">
      <div className="w-full max-w-md text-center">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center">
            <IconPrincipal width={48} height={48} />
            <LogoPrincipal width={120} height={30} className="ml-2" />
          </div>
        </div>

        <div className="bg-pure-white dark:bg-cosmo-400 rounded-lg shadow-card p-8 mb-6">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-lime-accent/20 flex items-center justify-center">
              <svg
                className="h-8 w-8 text-eco-green"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>

          <h1 className="text-3xl font-bold mb-4">
            {t("auth.register_success.title")}
          </h1>
          <p className="text-grey-stone mb-6">
            {t("auth.register_success.description")}
          </p>

          <Button asChild href="/auth/login" variant="primary" size="lg">
            {t("auth.register_success.login_button")}
          </Button>
        </div>

        <p className="text-grey-stone">
          {t("auth.register_success.support_text")}{" "}
          <a href="#" className="text-eco-green hover:text-lime-accent">
            {t("auth.register_success.support_link")}
          </a>
        </p>
      </div>
    </div>
  );
}
