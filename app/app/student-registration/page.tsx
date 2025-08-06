"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { CourseSelection } from "@/components/course-selection";
import { PersonalInfoForm } from "@/components/personal-info-form";
import { ProgramSelection } from "@/components/program-selection";
import { RegistrationProgress } from "@/components/registration-progress";
import { RegistrationReview } from "@/components/registration-review";

import registrationData from "./data.json";
import { authClient } from "@/lib/auth";

interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: Date | undefined;
  gender: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
  nationality: string;
  year: string;
  semester: number;
  isInternational: Boolean;
}

const initialPersonalInfo: PersonalInfo = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: undefined,
  gender: "",
  address: "",
  city: "",
  state: "",
  zipCode: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  emergencyContactRelation: "",
  nationality: "",
  year: "",
  semester: 1,
  isInternational: false,
};

const steps = [
  "Personal Info",
  "Program Selection",
  "Course Selection",
  "Review & Submit",
];

export default function StudentRegistrationPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = React.useState(1);
  const [personalInfo, setPersonalInfo] =
    React.useState<PersonalInfo>(initialPersonalInfo);
  const [selectedProgram, setSelectedProgram] = React.useState("");
  const [selectedCourses, setSelectedCourses] = React.useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [departments, setDepartments] = React.useState<any[] | null>([]);
  const [availableCourses, setAvailableCourses] = React.useState<any[]>([]);

  const [dptClasses, setDptClasses] = React.useState<any[]>([]);

  // const { programs, availableCourses } = registrationData;

  // Generic function to fetch an object by ID
  function fetchById<T extends { value: string | number }>(
    array: T[],
    value: string | number
  ): T | undefined {
    return array.find((item) => item.value === value);
  }

  async function fetchUserData(id: any) {
    try {
      const response = await fetch(`/api/students/by-user/${id}`);
      console.log("fetchUserData response:", response);

      if (!response.ok) {
        throw new Error("Failed to fetch user data");
      }
      return await response.json();
    } catch (error) {
      console.error("Error fetching user data:", error);
      return null;
    }
  }

  async function fetchDepartments() {
    try {
      const response = await fetch(
        "/api/departments/with-class?includeClasses=true"
      );
      if (!response.ok) {
        throw new Error("Failed to fetch departments");
      }
      return await response.json();
    } catch (error) {
      console.error("Error fetching departments:", error);
      return null;
    }
  }

  const handleChangeDepartment = (id: string) => {
    console.log("Selected department:", id);

    setSelectedProgram(id);

    if (departments) {
      const departmentData = fetchById(departments, Number(id));
      console.log(departmentData.classes);
      setDptClasses(departmentData.classes);
    }
  };

  const handleNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, steps.length));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const userData = authClient.getUser();

    const registrastionData = {
      personalInfo: personalInfo,
      selectedProgram: selectedProgram,
      selectedCourses: selectedCourses,
      userId: userData.id,
    };

    console.log("Submitting registration with data:", registrastionData);

    try {
      // Simulate API call
      // await new Promise((resolve) => setTimeout(resolve, 3000));
      const response = await fetch("/api/students/registration", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrastionData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Registration failed");
      }

      console.log("Registration successful:", result.data);
      // Show success message
      // toast.success("Registration completed successfully!");

      // Redirect to student dashboard
      router.push("/app/student-dashboard")
    } catch (error) {
      toast.error("Registration failed. Please try again.");
      setIsSubmitting(false);
    }
  };

  const selectedProgramData = departments?.find(
    (p) => p.value === Number(selectedProgram)
  );
  const selectedCoursesData = dptClasses.filter((course) =>
    selectedCourses.includes(String(course.value))
  );

  React.useEffect(() => {
    console.log("seleted program", selectedProgramData);
  }, [selectedProgram]);

  React.useEffect(() => {
    const fetchUser = async () => {
      const userData = authClient.getUser();
      console.log("userData:", userData);
      const userId = userData.id;
      const userResponse = await fetchUserData(userId);

      const initialPersonalData: PersonalInfo = {
        firstName: userResponse.data.firstName,
        lastName: userResponse.data.lastName,
        email: userResponse.data.email,
        phone: userResponse.data.phone,
        dateOfBirth: undefined,
        gender: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        emergencyContactName: "",
        emergencyContactPhone: "",
        emergencyContactRelation: "",
        nationality: "",
        year: "",
        semester: 1,
        isInternational: userResponse.data.isInternational,
      };

      setPersonalInfo(initialPersonalData);
      console.log("userResponse:", userResponse);
    };
    const getDepartments = async () => {
      const department = await fetchDepartments();
      setDepartments(department.departments);
      setAvailableCourses(department.allClasses);
      console.log("department:", department);
    };

    getDepartments();
    fetchUser();
  }, []);

  React.useEffect(() => {
    console.log("personnal info console tracking", personalInfo);
  }, [personalInfo]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-5">
      <div className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-muted-foreground">
            Complete your profile and select your courses to get started with
            your academic journey
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="max-w-4xl mx-auto mb-8">
          <RegistrationProgress
            currentStep={currentStep}
            totalSteps={steps.length}
            steps={steps}
          />
        </div>

        {/* Registration Forms */}
        <div className="max-w-4xl mx-auto">
          {currentStep === 1 && (
            <PersonalInfoForm
              data={personalInfo}
              onDataChange={setPersonalInfo}
              onNext={handleNext}
            />
          )}

          {currentStep === 2 && (
            <ProgramSelection
              programs={departments ?? []}
              selectedProgram={selectedProgram}
              onProgramChange={handleChangeDepartment}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 3 && (
            <CourseSelection
              courses={dptClasses}
              selectedProgram={selectedProgram}
              selectedCourses={selectedCourses}
              onCoursesChange={setSelectedCourses}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 4 && selectedProgramData && (
            <RegistrationReview
              personalInfo={personalInfo}
              selectedProgram={selectedProgramData}
              selectedCourses={selectedCoursesData}
              onSubmit={handleSubmit}
              onBack={handleBack}
              isSubmitting={isSubmitting}
            />
          )}
        </div>
      </div>
    </div>
  );
}
