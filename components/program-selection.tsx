"use client";

import * as React from "react";
import { BookOpenIcon, ClockIcon, GraduationCapIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface Program {
  value: number;
  id: string;
  name: string;
  code: string;
  head: string;
  email: string;
  phone: string;
  location: string;
  established: string;
  status: string;
  description: string;
  duration?: string;
  credits?: number;
  department?: string;
  classes: any[];
}

interface ProgramSelectionProps {
  programs: Program[];
  selectedProgram: string;
  onProgramChange: (programId: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function ProgramSelection({
  programs,
  selectedProgram,
  onProgramChange,
  onNext,
  onBack,
}: ProgramSelectionProps) {
  const [error, setError] = React.useState("");

  const handleNext = () => {
    if (!selectedProgram) {
      setError("Please select a program to continue");
      return;
    }
    setError("");
    onNext();
  };

  const selectedProgramData = Array.isArray(programs)
  ? programs.find((p) => String(p.value) === selectedProgram)
  : undefined;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Your Program</CardTitle>
        <CardDescription>
          Choose the academic program you want to pursue. You can change this
          later if needed.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <RadioGroup value={selectedProgram} onValueChange={onProgramChange}>
          <div className="grid gap-4 md:grid-cols-2">
            {programs.map((program) => (
              <div key={String(program.value)} className="relative">
                <RadioGroupItem
                  value={program.value.toString()}
                  id={program.value.toString()}
                  className="peer sr-only"
                />
                <Label
                  htmlFor={program.value.toString()}
                  className="flex cursor-pointer flex-col rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="font-medium leading-none">
                          {program.name}
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {program.code} - {program.location}
                        </Badge>
                      </div>
                      <GraduationCapIcon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {program.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <ClockIcon className="h-3 w-3" />
                        {program.established}
                      </div>
                      <div className="flex items-center gap-1">
                        <BookOpenIcon className="h-3 w-3" />
                        {program.credits} credits
                      </div>
                    </div>
                  </div>
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>

        {error && <p className="text-sm text-red-500">{error}</p>}

        {selectedProgramData && (
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Selected Program</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="font-medium">{selectedProgramData.name}</div>
                <div className="text-sm text-muted-foreground">
                  {selectedProgramData.description}
                </div>
                {/* <div className="flex items-center gap-4 text-sm">
                  <span>Duration: {selectedProgramData.duration}</span>
                  <span>Credits: {selectedProgramData.credits}</span>
                  <span>Department: {selectedProgramData.department}</span>
                </div> */}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button onClick={handleNext}>Continue to Course Selection</Button>
        </div>
      </CardContent>
    </Card>
  );
}
