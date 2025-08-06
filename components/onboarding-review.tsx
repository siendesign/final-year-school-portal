"use client"

import * as React from "react"
import { CheckIcon, UserIcon, GraduationCapIcon, ClockIcon, DollarSignIcon } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

interface OnboardingReviewProps {
  tutorData: any
  personalData: any
  professionalData: any
  availabilityData: any
  preferencesData: any
  onBack: () => void
  onSubmit: () => void
}

export function OnboardingReview({
  tutorData,
  personalData,
  professionalData,
  availabilityData,
  preferencesData,
  onBack,
  onSubmit,
}: OnboardingReviewProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleSubmit = async () => {
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 3000))

    toast.success("Profile setup completed successfully!")
    setIsSubmitting(false)
    onSubmit()
  }

  const getTotalAvailableSlots = () => {
    return Object.values(availabilityData.availability || {}).reduce(
      (total: number, slots: any) => total + (slots?.length || 0),
      0,
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Review & Submit</CardTitle>
        <CardDescription>Please review all your information before submitting your profile.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Tutor Basic Info */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <UserIcon className="h-5 w-5" />
            Basic Information
          </h3>
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">
                {tutorData.firstName} {tutorData.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tutor ID</p>
              <p className="font-medium">{tutorData.tutorId}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{tutorData.email}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Department</p>
              <Badge variant="outline">{tutorData.department}</Badge>
            </div>
          </div>
        </div>

        <Separator />

        {/* Personal Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <UserIcon className="h-5 w-5" />
            Personal Details
          </h3>
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="font-medium">{personalData.phone}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date of Birth</p>
              <p className="font-medium">
                {personalData.dateOfBirth ? new Date(personalData.dateOfBirth).toLocaleDateString() : "Not provided"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Gender</p>
              <p className="font-medium">{personalData.gender || "Not specified"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Nationality</p>
              <p className="font-medium">{personalData.nationality || "Not provided"}</p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-muted-foreground">Address</p>
              <p className="font-medium">
                {personalData.address}
                {personalData.city && `, ${personalData.city}`}
                {personalData.state && `, ${personalData.state}`}
                {personalData.zipCode && ` ${personalData.zipCode}`}
              </p>
            </div>
            {personalData.emergencyContactName && (
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground">Emergency Contact</p>
                <p className="font-medium">
                  {personalData.emergencyContactName} ({personalData.emergencyContactRelation})
                  {personalData.emergencyContactPhone && ` - ${personalData.emergencyContactPhone}`}
                </p>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Professional Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <GraduationCapIcon className="h-5 w-5" />
            Professional Information
          </h3>
          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Qualifications</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {professionalData.qualifications?.map((qual: string) => (
                  <Badge key={qual} variant="secondary">
                    {qual}
                  </Badge>
                ))}
              </div>
            </div>
            {professionalData.experience && (
              <div>
                <p className="text-sm text-muted-foreground">Experience</p>
                <p className="font-medium">{professionalData.experience}</p>
              </div>
            )}
            {professionalData.specializations?.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground">Specializations</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {professionalData.specializations.map((spec: string) => (
                    <Badge key={spec} variant="outline">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {professionalData.bio && (
              <div>
                <p className="text-sm text-muted-foreground">Professional Bio</p>
                <p className="text-sm">{professionalData.bio}</p>
              </div>
            )}
            {professionalData.documents?.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground">Uploaded Documents</p>
                <div className="space-y-1">
                  {professionalData.documents.map((doc: any, index: number) => (
                    <p key={index} className="text-sm font-medium">
                      {doc.name}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Assigned Subjects */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Assigned Subjects</h3>
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex flex-wrap gap-2">
              {tutorData.assignedSubjects?.map((subject: string) => (
                <Badge key={subject} variant="default">
                  {subject}
                </Badge>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              These subjects were assigned by {tutorData.invitedBy} on{" "}
              {new Date(tutorData.inviteDate).toLocaleDateString()}
            </p>
          </div>
        </div>

        <Separator />

        {/* Availability */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <ClockIcon className="h-5 w-5" />
            Availability & Schedule
          </h3>
          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Preferred Hours</p>
                <p className="font-medium">{availabilityData.preferredHours || "Not specified"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Max Hours Per Week</p>
                <p className="font-medium">{availabilityData.maxHoursPerWeek || "Not specified"}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Available Time Slots</p>
              <p className="font-medium">{getTotalAvailableSlots()} slots selected</p>
            </div>
            <div className="flex gap-4">
              {availabilityData.flexibleSchedule && <Badge variant="outline">Flexible Schedule</Badge>}
              {availabilityData.weekendAvailability && <Badge variant="outline">Weekend Available</Badge>}
            </div>
            {availabilityData.availabilityNotes && (
              <div>
                <p className="text-sm text-muted-foreground">Additional Notes</p>
                <p className="text-sm">{availabilityData.availabilityNotes}</p>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Teaching Preferences */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Teaching Preferences</h3>
          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Preferred Class Size</p>
              <p className="font-medium">{preferencesData.preferredClassSize || "Not specified"}</p>
            </div>
            {preferencesData.teachingMethods?.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground">Teaching Methods</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {preferencesData.teachingMethods.map((method: string) => (
                    <Badge key={method} variant="outline">
                      {method}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {preferencesData.studentLevels?.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground">Comfortable Teaching Levels</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {preferencesData.studentLevels.map((level: string) => (
                    <Badge key={level} variant="outline">
                      {level}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Technology Comfort</p>
                <p className="font-medium">{preferencesData.technologyComfort || "Not specified"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Online Teaching Experience</p>
                <p className="font-medium">{preferencesData.onlineTeachingExperience || "Not specified"}</p>
              </div>
            </div>
            {preferencesData.additionalServices?.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground">Additional Services</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {preferencesData.additionalServices.map((service: string) => (
                    <Badge key={service} variant="secondary">
                      {service}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Banking Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <DollarSignIcon className="h-5 w-5" />
            Banking Information
          </h3>
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Account Holder</p>
                <p className="font-medium">{preferencesData.bankAccountName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Account Number</p>
                <p className="font-medium">****{preferencesData.bankAccountNumber?.slice(-4)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <CheckIcon className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-600">Banking information verified</span>
            </div>
          </div>
        </div>

        <div className="flex justify-between pt-6">
          <Button type="button" variant="outline" onClick={onBack}>
            Back to Edit
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Complete Setup"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
