"use client"

import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface TeachingPreferencesFormProps {
  data: any
  onUpdate: (data: any) => void
  onNext: () => void
  onBack: () => void
}

export function TeachingPreferencesForm({ data, onUpdate, onNext, onBack }: TeachingPreferencesFormProps) {
  const [formData, setFormData] = React.useState({
    preferredClassSize: data.preferredClassSize || "",
    teachingMethods: data.teachingMethods || [],
    studentLevels: data.studentLevels || [],
    communicationPreferences: data.communicationPreferences || [],
    gradingStyle: data.gradingStyle || "",
    homeworkPolicy: data.homeworkPolicy || "",
    makeupPolicy: data.makeupPolicy || "",
    specialRequirements: data.specialRequirements || "",
    technologyComfort: data.technologyComfort || "",
    onlineTeachingExperience: data.onlineTeachingExperience || "",
    preferredCommunicationHours: data.preferredCommunicationHours || "",
    additionalServices: data.additionalServices || [],
    bankAccountNumber: data.bankAccountNumber || "",
    bankRoutingNumber: data.bankRoutingNumber || "",
    bankAccountName: data.bankAccountName || "",
    taxId: data.taxId || "",
  })

  const teachingMethodOptions = [
    "Lecture-based",
    "Interactive discussions",
    "Hands-on activities",
    "Problem-solving sessions",
    "Group work",
    "One-on-one tutoring",
    "Visual aids and presentations",
    "Real-world applications",
    "Practice exercises",
    "Online resources",
  ]

  const studentLevelOptions = [
    "Elementary (K-5)",
    "Middle School (6-8)",
    "High School (9-12)",
    "College/University",
    "Adult learners",
    "Special needs students",
    "Advanced/Gifted students",
    "Struggling students",
  ]

  const communicationOptions = [
    "Email",
    "Phone calls",
    "Text messages",
    "Video calls",
    "In-person meetings",
    "Learning management system",
    "Parent conferences",
  ]

  const additionalServiceOptions = [
    "Exam preparation",
    "Homework help",
    "Study skills coaching",
    "College application assistance",
    "Career guidance",
    "Parent consultations",
    "Progress reports",
    "Curriculum development",
  ]

  const handleInputChange = (field: string, value: any) => {
    const updatedData = { ...formData, [field]: value }
    setFormData(updatedData)
    onUpdate(updatedData)
  }

  const toggleArrayItem = (field: string, item: string) => {
    const currentArray = formData[field as keyof typeof formData] as string[]
    const isSelected = currentArray.includes(item)

    let updatedArray
    if (isSelected) {
      updatedArray = currentArray.filter((i) => i !== item)
    } else {
      updatedArray = [...currentArray, item]
    }

    handleInputChange(field, updatedArray)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.bankAccountNumber || !formData.bankRoutingNumber) {
      toast.error("Please provide banking information for salary payments")
      return
    }

    onNext()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Teaching Preferences & Banking</CardTitle>
        <CardDescription>
          Set your teaching preferences and provide banking information for salary payments.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Class Size Preference */}
          <div className="space-y-3">
            <Label>Preferred Class Size</Label>
            <RadioGroup
              value={formData.preferredClassSize}
              onValueChange={(value) => handleInputChange("preferredClassSize", value)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="individual" id="individual" />
                <Label htmlFor="individual">Individual (1-on-1)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="small" id="small" />
                <Label htmlFor="small">Small groups (2-5 students)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="medium" id="medium" />
                <Label htmlFor="medium">Medium groups (6-15 students)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="large" id="large" />
                <Label htmlFor="large">Large classes (16+ students)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="flexible" id="flexible" />
                <Label htmlFor="flexible">Flexible - any size</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Teaching Methods */}
          <div className="space-y-3">
            <Label>Preferred Teaching Methods (select all that apply)</Label>
            <div className="grid grid-cols-2 gap-3">
              {teachingMethodOptions.map((method) => (
                <div key={method} className="flex items-center space-x-2">
                  <Checkbox
                    id={method}
                    checked={formData.teachingMethods.includes(method)}
                    onCheckedChange={() => toggleArrayItem("teachingMethods", method)}
                  />
                  <Label htmlFor={method} className="text-sm">
                    {method}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Student Levels */}
          <div className="space-y-3">
            <Label>Comfortable Teaching Levels (select all that apply)</Label>
            <div className="grid grid-cols-2 gap-3">
              {studentLevelOptions.map((level) => (
                <div key={level} className="flex items-center space-x-2">
                  <Checkbox
                    id={level}
                    checked={formData.studentLevels.includes(level)}
                    onCheckedChange={() => toggleArrayItem("studentLevels", level)}
                  />
                  <Label htmlFor={level} className="text-sm">
                    {level}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Communication Preferences */}
          <div className="space-y-3">
            <Label>Communication Preferences</Label>
            <div className="grid grid-cols-2 gap-3">
              {communicationOptions.map((option) => (
                <div key={option} className="flex items-center space-x-2">
                  <Checkbox
                    id={option}
                    checked={formData.communicationPreferences.includes(option)}
                    onCheckedChange={() => toggleArrayItem("communicationPreferences", option)}
                  />
                  <Label htmlFor={option} className="text-sm">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Technology & Online Teaching */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="technologyComfort">Technology Comfort Level</Label>
              <Select
                value={formData.technologyComfort}
                onValueChange={(value) => handleInputChange("technologyComfort", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select comfort level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="onlineTeachingExperience">Online Teaching Experience</Label>
              <Select
                value={formData.onlineTeachingExperience}
                onValueChange={(value) => handleInputChange("onlineTeachingExperience", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select experience level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No experience</SelectItem>
                  <SelectItem value="some">Some experience</SelectItem>
                  <SelectItem value="experienced">Experienced</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Policies */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="gradingStyle">Grading Style</Label>
              <Textarea
                id="gradingStyle"
                value={formData.gradingStyle}
                onChange={(e) => handleInputChange("gradingStyle", e.target.value)}
                placeholder="Describe your approach to grading and feedback..."
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="homeworkPolicy">Homework Policy</Label>
              <Textarea
                id="homeworkPolicy"
                value={formData.homeworkPolicy}
                onChange={(e) => handleInputChange("homeworkPolicy", e.target.value)}
                placeholder="Describe your homework and assignment policies..."
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="makeupPolicy">Makeup/Cancellation Policy</Label>
              <Textarea
                id="makeupPolicy"
                value={formData.makeupPolicy}
                onChange={(e) => handleInputChange("makeupPolicy", e.target.value)}
                placeholder="Describe your policy for missed classes and makeups..."
                rows={2}
              />
            </div>
          </div>

          {/* Additional Services */}
          <div className="space-y-3">
            <Label>Additional Services Offered (select all that apply)</Label>
            <div className="grid grid-cols-2 gap-3">
              {additionalServiceOptions.map((service) => (
                <div key={service} className="flex items-center space-x-2">
                  <Checkbox
                    id={service}
                    checked={formData.additionalServices.includes(service)}
                    onCheckedChange={() => toggleArrayItem("additionalServices", service)}
                  />
                  <Label htmlFor={service} className="text-sm">
                    {service}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Banking Information */}
          <div className="space-y-4 border-t pt-6">
            <h3 className="text-lg font-medium">Banking Information</h3>
            <p className="text-sm text-muted-foreground">
              This information is required for salary payments and will be kept secure.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bankAccountName">Account Holder Name *</Label>
                <Input
                  id="bankAccountName"
                  value={formData.bankAccountName}
                  onChange={(e) => handleInputChange("bankAccountName", e.target.value)}
                  placeholder="Full name on bank account"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxId">Tax ID / SSN *</Label>
                <Input
                  id="taxId"
                  value={formData.taxId}
                  onChange={(e) => handleInputChange("taxId", e.target.value)}
                  placeholder="Tax identification number"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bankAccountNumber">Account Number *</Label>
                <Input
                  id="bankAccountNumber"
                  type="password"
                  value={formData.bankAccountNumber}
                  onChange={(e) => handleInputChange("bankAccountNumber", e.target.value)}
                  placeholder="Bank account number"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankRoutingNumber">Routing Number *</Label>
                <Input
                  id="bankRoutingNumber"
                  value={formData.bankRoutingNumber}
                  onChange={(e) => handleInputChange("bankRoutingNumber", e.target.value)}
                  placeholder="Bank routing number"
                  required
                />
              </div>
            </div>
          </div>

          {/* Special Requirements */}
          <div className="space-y-2">
            <Label htmlFor="specialRequirements">Special Requirements or Accommodations</Label>
            <Textarea
              id="specialRequirements"
              value={formData.specialRequirements}
              onChange={(e) => handleInputChange("specialRequirements", e.target.value)}
              placeholder="Any special requirements, accommodations, or additional information..."
              rows={3}
            />
          </div>

          <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={onBack}>
              Back
            </Button>
            <Button type="submit">Review & Submit</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
