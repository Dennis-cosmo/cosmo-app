"use client";

import { useTranslation } from "../../../hooks/useTranslation";

export function PrivacyContent() {
  const { t } = useTranslation();

  return (
    <div className="text-white space-y-6">
      <p className="text-base text-white">{t("privacy.content.intro")}</p>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.who_we_are.title")}
        </h2>
        <p className="text-base text-white">
          {t("privacy.content.who_we_are.description")}
        </p>
        <ul className="list-disc pl-6 mt-2 space-y-1">
          <li>{t("privacy.content.who_we_are.controller")}</li>
          <li>{t("privacy.content.who_we_are.address")}</li>
          <li>{t("privacy.content.who_we_are.email")}</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.data_collection.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("privacy.content.data_collection.description")}
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong className="text-white">
              {t("privacy.content.data_collection.identification")}
            </strong>
            {t("privacy.content.data_collection.identification_desc")}
          </li>
          <li>
            <strong className="text-white">
              {t("privacy.content.data_collection.login")}
            </strong>
            {t("privacy.content.data_collection.login_desc")}
          </li>
          <li>
            <strong className="text-white">
              {t("privacy.content.data_collection.financial")}
            </strong>
            {t("privacy.content.data_collection.financial_desc")}
          </li>
          <li>
            <strong className="text-white">
              {t("privacy.content.data_collection.technical")}
            </strong>{" "}
            {t("privacy.content.data_collection.technical_desc")}
          </li>
          <li>
            <strong className="text-white">
              {t("privacy.content.data_collection.communications")}
            </strong>{" "}
            {t("privacy.content.data_collection.communications_desc")}
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.legal_basis.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("privacy.content.legal_basis.description")}
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium text-white">
                  {t("privacy.content.legal_basis.purpose")}
                </th>
                <th className="px-4 py-2 text-left text-sm font-medium text-white">
                  {t("privacy.content.legal_basis.legal_basis")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              <tr>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.legal_basis.account_creation")}
                </td>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.legal_basis.account_creation_basis")}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.legal_basis.communication")}
                </td>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.legal_basis.communication_basis")}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.legal_basis.marketing")}
                </td>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.legal_basis.marketing_basis")}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.legal_basis.compliance")}
                </td>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.legal_basis.compliance_basis")}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.legal_basis.analytics")}
                </td>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.legal_basis.analytics_basis")}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.data_usage.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("privacy.content.data_usage.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("privacy.content.data_usage.provide_platform")}</li>
          <li>{t("privacy.content.data_usage.match_opportunities")}</li>
          <li>{t("privacy.content.data_usage.compliance_checks")}</li>
          <li>{t("privacy.content.data_usage.send_updates")}</li>
          <li>{t("privacy.content.data_usage.fraud_detection")}</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.data_sharing.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("privacy.content.data_sharing.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("privacy.content.data_sharing.service_providers")}</li>
          <li>{t("privacy.content.data_sharing.financial_partners")}</li>
          <li>{t("privacy.content.data_sharing.regulators")}</li>
          <li>{t("privacy.content.data_sharing.third_party")}</li>
        </ul>
        <p className="text-base mt-2 text-white">
          {t("privacy.content.data_sharing.processors_note")}
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.international_transfers.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("privacy.content.international_transfers.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("privacy.content.international_transfers.adequacy")}</li>
          <li>{t("privacy.content.international_transfers.sccs")}</li>
          <li>{t("privacy.content.international_transfers.bcrs")}</li>
        </ul>
        <p className="text-base mt-2 text-white">
          {t("privacy.content.international_transfers.guarantees_note")}
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.data_retention.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("privacy.content.data_retention.description")}
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium text-white">
                  {t("privacy.content.data_retention.data_type")}
                </th>
                <th className="px-4 py-2 text-left text-sm font-medium text-white">
                  {t("privacy.content.data_retention.retention_period")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              <tr>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.data_retention.account_data")}
                </td>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.data_retention.account_retention")}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.data_retention.transaction_records")}
                </td>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.data_retention.transaction_retention")}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.data_retention.analytics_logs")}
                </td>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.data_retention.analytics_retention")}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.data_retention.marketing_preferences")}
                </td>
                <td className="px-4 py-2 text-sm">
                  {t("privacy.content.data_retention.marketing_retention")}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.gdpr_rights.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("privacy.content.gdpr_rights.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("privacy.content.gdpr_rights.access")}</li>
          <li>{t("privacy.content.gdpr_rights.rectification")}</li>
          <li>{t("privacy.content.gdpr_rights.erasure")}</li>
          <li>{t("privacy.content.gdpr_rights.restriction")}</li>
          <li>{t("privacy.content.gdpr_rights.portability")}</li>
          <li>{t("privacy.content.gdpr_rights.objection")}</li>
          <li>{t("privacy.content.gdpr_rights.withdraw_consent")}</li>
        </ul>
        <p className="text-base mt-2 text-white">
          {t("privacy.content.gdpr_rights.contact_info")}
        </p>
        <p className="text-base mt-2 text-white">
          {t("privacy.content.gdpr_rights.complaint_right")}
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.cookies.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("privacy.content.cookies.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("privacy.content.cookies.analyze_usage")}</li>
          <li>{t("privacy.content.cookies.improve_performance")}</li>
          <li>{t("privacy.content.cookies.remember_preferences")}</li>
        </ul>
        <p className="text-base mt-2 text-white">
          {t("privacy.content.cookies.manage_preferences")}
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.data_security.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("privacy.content.data_security.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("privacy.content.data_security.encryption")}</li>
          <li>{t("privacy.content.data_security.mfa")}</li>
          <li>{t("privacy.content.data_security.access_control")}</li>
          <li>{t("privacy.content.data_security.security_assessments")}</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.policy_changes.title")}
        </h2>
        <p className="text-base text-white">
          {t("privacy.content.policy_changes.description")}
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-3">
          {t("privacy.content.contact.title")}
        </h2>
        <p className="text-base mb-2 text-white">
          {t("privacy.content.contact.description")}
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>{t("privacy.content.contact.dpo")}</li>
          <li>{t("privacy.content.contact.email")}</li>
          <li>{t("privacy.content.contact.address")}</li>
        </ul>
      </section>
    </div>
  );
}
