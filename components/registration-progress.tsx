"use client"

import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface RegistrationProgressProps {
  currentStep: number
  totalSteps: number
  steps: string[]
}

export function RegistrationProgress({ currentStep, totalSteps, steps }: RegistrationProgressProps) {
  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1
          const isCompleted = stepNumber < currentStep
          const isCurrent = stepNumber === currentStep
          const isUpcoming = stepNumber > currentStep

          return (
            <div key={step} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-medium",
                    {
                      "border-primary bg-primary text-primary-foreground": isCompleted,
                      "border-primary bg-background text-primary": isCurrent,
                      "border-muted-foreground bg-background text-muted-foreground": isUpcoming,
                    },
                  )}
                >
                  {isCompleted ? <CheckIcon className="h-5 w-5" /> : stepNumber}
                </div>
                <div className="mt-2 text-center">
                  <div
                    className={cn("text-sm font-medium", {
                      "text-primary": isCompleted || isCurrent,
                      "text-muted-foreground": isUpcoming,
                    })}
                  >
                    {step}
                  </div>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn("mx-4 h-0.5 w-16 flex-1", {
                    "bg-primary": isCompleted,
                    "bg-muted": !isCompleted,
                  })}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
