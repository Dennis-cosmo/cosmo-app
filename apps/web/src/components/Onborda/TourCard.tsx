"use client";
import React from "react";
import type { CardComponentProps } from "onborda";
import { useOnborda } from "onborda";
import { ArrowLeft, ArrowRight, XIcon } from "lucide-react";

export const TourCard: React.FC<CardComponentProps> = ({
  step,
  currentStep,
  totalSteps,
  nextStep,
  prevStep,
  arrow,
}) => {
  // Onborda hooks
  const { closeOnborda } = useOnborda();

  const setOnboardingViewed = () => {
    localStorage.setItem("onboardingViewed", "true");
  };

  function handleClose() {
    closeOnborda();
    setOnboardingViewed();
  }

  return (
    <div className="p-4 bg-gray-800 text-white rounded-lg shadow-lg min-h-500px flex flex-col items-center justify-center">
      <div className="flex flex-row justify-between w-full mb-4">
        <div className="text-lg font-semibold mr-4">
          {step.title}
        </div>
        <button onClick={handleClose}>
            <XIcon />
        </button>
      </div>

      <p>{step.content}</p>

      <div className="flex flex-row justify-between w-full mt-4">
        {currentStep !== 0 && (
          <button onClick={prevStep}>
            <ArrowLeft />
          </button>
        )}
        {currentStep + 1 !== totalSteps && (
          <button onClick={nextStep}>
            <ArrowRight />
          </button>
        )}
        {currentStep + 1 === totalSteps && (
          <button onClick={handleClose}>🎉 Finish!</button>
        )}
      </div>
      <span className="text-white">{arrow}</span>
    </div>
  );
};
