"use client";

import { useState } from "react";
import { useTranslation } from "../../hooks/useTranslation";
import CSVUploadModal from "./CSVUploadModal";

interface CSVUploadButtonProps {
  onDataLoaded?: (data: any[]) => void;
  id?: string;
}

export default function CSVUploadButton({
  onDataLoaded,
  id = "csv-upload-button",
}: CSVUploadButtonProps) {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleDataLoaded = (data: any[]) => {
    if (onDataLoaded) {
      onDataLoaded(data);
    }
    setIsModalOpen(false);
  };

  return (
    <>
      <button
        id={id}
        onClick={handleOpenModal}
        className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-black bg-primary-green hover:bg-primary-green-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-green transition-all duration-200 backdrop-blur-sm hover:shadow-lg hover:shadow-primary-green-glow"
      >
        <svg
          className="-ml-1 mr-2 h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z"
            clipRule="evenodd"
          />
        </svg>
        {t("expenses.upload.upload_expenses_csv")}
      </button>

      <CSVUploadModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onDataLoaded={handleDataLoaded}
      />
    </>
  );
}
