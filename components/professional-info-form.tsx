"use client"

import * as React from "react"
import { PlusIcon, XIcon, UploadIcon } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface ProfessionalInfoFormProps {
  data: any
  onUpdate: (data: any) => void
  onNext: () => void
  onBack: () => void
  availableQualifications: string[]
  availableSpecializations: string[]
}

export function ProfessionalInfoForm({
  data,
  onUpdate,
  onNext,
  onBack,
  availableQualifications,
  availableSpecializations,
}: ProfessionalInfoFormProps) {
  const [formData, setFormData] = React.useState({
    qualifications: data.qualifications || [],
    experience: data.experience || "",
    specializations: data.specializations || [],
    bio: data.bio || "",
    linkedinProfile: data.linkedinProfile || "",
    personalWebsite: data.personalWebsite || "",
    teachingPhilosophy: data.teachingPhilosophy || "",
    achievements: data.achievements || [],
    certifications: data.certifications || [],
    documents: data.documents || [],
  })

  const [newQualification, setNewQualification] = React.useState("")
  const [newSpecialization, setNewSpecialization] = React.useState("")
  const [newAchievement, setNewAchievement] = React.useState("")
  const [newCertification, setNewCertification] = React.useState("")

  const handleInputChange = (field: string, value: any) => {
    const updatedData = { ...formData, [field]: value }
    setFormData(updatedData)
    onUpdate(updatedData)
  }

  const addQualification = () => {
    if (newQualification && !formData.qualifications.includes(newQualification)) {
      const updated = [...formData.qualifications, newQualification]
      handleInputChange("qualifications", updated)
      setNewQualification("")
    }
  }

  const removeQualification = (qualification: string) => {
    const updated = formData.qualifications.filter((q: string) => q !== qualification)
    handleInputChange("qualifications", updated)
  }

  const addSpecialization = () => {
    if (newSpecialization && !formData.specializations.includes(newSpecialization)) {
      const updated = [...formData.specializations, newSpecialization]
      handleInputChange("specializations", updated)
      setNewSpecialization("")
    }
  }

  const removeSpecialization = (specialization: string) => {
    const updated = formData.specializations.filter((s: string) => s !== specialization)
    handleInputChange("specializations", updated)
  }

  const addAchievement = () => {
    if (newAchievement.trim()) {
      const updated = [...formData.achievements, newAchievement.trim()]
      handleInputChange("achievements", updated)
      setNewAchievement("")
    }
  }

  const removeAchievement = (index: number) => {
    const updated = formData.achievements.filter((_: any, i: number) => i !== index)
    handleInputChange("achievements", updated)
  }

  const addCertification = () => {
    if (newCertification.trim()) {
      const updated = [...formData.certifications, newCertification.trim()]
      handleInputChange("certifications", updated)
      setNewCertification("")
    }
  }

  const removeCertification = (index: number) => {
    const updated = formData.certifications.filter((_: any, i: number) => i !== index)
    handleInputChange("certifications", updated)
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const newDoc = {
          name: file.name,
          type: file.type,
          data: e.target?.result,
          uploadDate: new Date().toISOString(),
        }
        const updated = [...formData.documents, newDoc]
        handleInputChange("documents", updated)
        toast.success(`${file.name} uploaded successfully!`)
      }
      reader.readAsDataURL(file)
    })
  }

  const removeDocument = (index: number) => {
    const updated = formData.documents.filter((_: any, i: number) => i !== index)
    handleInputChange("documents", updated)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.qualifications.length === 0) {
      toast.error("Please add at least one qualification")
      return
    }

    onNext()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Professional Information</CardTitle>
        <CardDescription>Add your qualifications, experience, and professional details.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Qualifications */}
          <div className="space-y-4">
            <Label>Qualifications *</Label>
            <div className="flex gap-2">
              <Select value={newQualification} onValueChange={setNewQualification}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select qualification" />
                </SelectTrigger>
                <SelectContent>
                  {availableQualifications.map((qual) => (
                    <SelectItem key={qual} value={qual}>
                      {qual}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" onClick={addQualification} size="sm">
                <PlusIcon className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.qualifications.map((qualification: string) => (
                <Badge key={qualification} variant="secondary" className="flex items-center gap-1">
                  {qualification}
                  <XIcon className="h-3 w-3 cursor-pointer" onClick={() => removeQualification(qualification)} />
                </Badge>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div className="space-y-2">
            <Label htmlFor="experience">Years of Experience</Label>
            <Input
              id="experience"
              value={formData.experience}
              onChange={(e) => handleInputChange("experience", e.target.value)}
              placeholder="e.g., 5 years"
            />
          </div>

          {/* Specializations */}
          <div className="space-y-4">
            <Label>Specializations</Label>
            <div className="flex gap-2">
              <Select value={newSpecialization} onValueChange={setNewSpecialization}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select specialization" />
                </SelectTrigger>
                <SelectContent>
                  {availableSpecializations.map((spec) => (
                    <SelectItem key={spec} value={spec}>
                      {spec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" onClick={addSpecialization} size="sm">
                <PlusIcon className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.specializations.map((specialization: string) => (
                <Badge key={specialization} variant="outline" className="flex items-center gap-1">
                  {specialization}
                  <XIcon className="h-3 w-3 cursor-pointer" onClick={() => removeSpecialization(specialization)} />
                </Badge>
              ))}
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio">Professional Bio</Label>
            <Textarea
              id="bio"
              value={formData.bio}
              onChange={(e) => handleInputChange("bio", e.target.value)}
              placeholder="Write a brief professional bio..."
              rows={4}
            />
          </div>

          {/* Teaching Philosophy */}
          <div className="space-y-2">
            <Label htmlFor="teachingPhilosophy">Teaching Philosophy</Label>
            <Textarea
              id="teachingPhilosophy"
              value={formData.teachingPhilosophy}
              onChange={(e) => handleInputChange("teachingPhilosophy", e.target.value)}
              placeholder="Describe your teaching philosophy and approach..."
              rows={3}
            />
          </div>

          {/* Professional Links */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="linkedinProfile">LinkedIn Profile</Label>
              <Input
                id="linkedinProfile"
                value={formData.linkedinProfile}
                onChange={(e) => handleInputChange("linkedinProfile", e.target.value)}
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="personalWebsite">Personal Website</Label>
              <Input
                id="personalWebsite"
                value={formData.personalWebsite}
                onChange={(e) => handleInputChange("personalWebsite", e.target.value)}
                placeholder="https://yourwebsite.com"
              />
            </div>
          </div>

          

          

       
          

          <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={onBack}>
              Back
            </Button>
            <Button type="submit">Continue to Availability</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
