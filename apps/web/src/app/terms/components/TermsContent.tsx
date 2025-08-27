"use client";

import { useTranslation } from "../../../hooks/useTranslation";

export function TermsContent() {
  const { t } = useTranslation();

  return (
    <div className="text-gray-200 space-y-6">
      <p className="text-base text-white">{t("terms.content.intro")}</p>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("terms.content.definitions.title")}
        </h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong className="text-white">
              {t("terms.content.definitions.platform")}
            </strong>{" "}
            {t("terms.content.definitions.platform_desc")}
          </li>
          <li>
            <strong className="text-white">
              {t("terms.content.definitions.user")}
            </strong>{" "}
            {t("terms.content.definitions.user_desc")}
          </li>
          <li>
            <strong className="text-white">
              {t("terms.content.definitions.content")}
            </strong>{" "}
            {t("terms.content.definitions.content_desc")}
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("terms.content.platform_use.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("terms.content.platform_use.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("terms.content.platform_use.accurate_info")}</li>
          <li>{t("terms.content.platform_use.account_confidentiality")}</li>
          <li>{t("terms.content.platform_use.unauthorized_use")}</li>
          <li>{t("terms.content.platform_use.no_illegal_use")}</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("terms.content.intellectual_property.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("terms.content.intellectual_property.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("terms.content.intellectual_property.no_copy")}</li>
          <li>{t("terms.content.intellectual_property.no_commercial_use")}</li>
          <li>{t("terms.content.intellectual_property.respect_rights")}</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("terms.content.privacy.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("terms.content.privacy.description")}
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("terms.content.liability.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("terms.content.liability.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("terms.content.liability.indirect_damages")}</li>
          <li>{t("terms.content.liability.data_loss")}</li>
          <li>{t("terms.content.liability.platform_damages")}</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("terms.content.modifications.title")}
        </h2>
        <p className="text-base text-white">
          {t("terms.content.modifications.description")}
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("terms.content.applicable_law.title")}
        </h2>
        <p className="text-base text-white">
          {t("terms.content.applicable_law.description")}
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("terms.content.contact.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("terms.content.contact.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("terms.content.contact.email")}</li>
          <li>{t("terms.content.contact.address")}</li>
        </ul>
      </section>
    </div>
  );
}
