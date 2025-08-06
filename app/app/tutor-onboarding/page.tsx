"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { OnboardingProgress } from "@/components/onboarding-progress";
import { PersonalDetailsForm } from "@/components/personal-details-form";
import { ProfessionalInfoForm } from "@/components/professional-info-form";
import { AvailabilityForm } from "@/components/availability-form";
import { TeachingPreferencesForm } from "@/components/teaching-preferences-form";
import { OnboardingReview } from "@/components/onboarding-review";

import tutorData from "./data.json";
import { authClient } from "@/lib/auth";

export default function TutorOnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = React.useState(1);
  const [personalData, setPersonalData] = React.useState({});
  const [professionalData, setProfessionalData] = React.useState({});
  const [availabilityData, setAvailabilityData] = React.useState({});
  const [preferencesData, setPreferencesData] = React.useState({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [userData, setUserData] = React.useState<any | null>(null);
  const [user, setUser] = React.useState<any | null>(null);

  const totalSteps = 3;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  React.useEffect(() => {
    const getUser = async () => {
      const userData = authClient.getUser();
      const userId = userData.id;

      console.log("tutor user data:", userData);
      setUserData(userData);

      try {
        const response = await fetch(
          `/api/tutors/onboarding?userId=${Number(userId)}`
        );
        const result = await response.json();
        setUser(result.tutor);

        console.log(result.tutor);
      } catch (error) {
        console.log(error);
      }
    };

    getUser();
  }, []);

  const handleSubmit = async () => {
    // In a real app, this would save to database and redirect
    // toast.success("Welcome to the team! Redirecting to your dashboard...");
    // setTimeout(() => {
    //   router.push("/app/tutor-dashboard");
    // }, 2000);

    console.log("data", {
      userId:  userData.id,
      tutorId: user.tutorId,
      personalData,
      professionalData,
    });

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/tutors/onboarding", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: userData.id,
          tutorId: user.tutorId,
          personalData,
          professionalData,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success("Welcome to the team! Redirecting to your dashboard...");
        setTimeout(() => {
          router.push("/app/tutor-dashboard");
        }, 2000);
      } else {
        throw new Error(result.error || "Failed to update profile");
      }
    } catch (error) {
      console.error("Onboarding failed:", error);
      toast.error("Failed to complete onboarding. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <PersonalDetailsForm
            data={personalData}
            onUpdate={setPersonalData}
            onNext={handleNext}
          />
        );
      case 2:
        return (
          <ProfessionalInfoForm
            data={professionalData}
            onUpdate={setProfessionalData}
            onNext={handleNext}
            onBack={handleBack}
            availableQualifications={tutorData.availableQualifications}
            availableSpecializations={tutorData.availableSpecializations}
          />
        );

      case 3:
        return (
          <OnboardingReview
            tutorData={tutorData.assignedTutor}
            personalData={personalData}
            professionalData={professionalData}
            availabilityData={availabilityData}
            preferencesData={preferencesData}
            onBack={handleBack}
            onSubmit={handleSubmit}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-tight">
              Complete Your Profile
            </h1>
            <p className="text-muted-foreground mt-2">
              Welcome {tutorData.assignedTutor.firstName}! Please complete your
              profile to get started.
            </p>
          </div>

          {/* Progress */}
          <OnboardingProgress
            currentStep={currentStep}
            totalSteps={totalSteps}
          />

          {/* Current Step */}
          <div className="mt-8">{renderCurrentStep()}</div>
        </div>
      </div>
    </div>
  );
}
