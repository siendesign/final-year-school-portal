"use client"

import * as React from "react"
import { Eye, EyeOff, Lock, Check, X, AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { authClient } from "@/lib/auth" // Add this import

interface PasswordStrength {
  score: number
  feedback: string[]
  color: string
}

export function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false)
  const [showNewPassword, setShowNewPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [user, setUser] = React.useState<any>(null)
  const [isLoadingUser, setIsLoadingUser] = React.useState(true)

  // Get current user on component mount
  React.useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const isValid = await authClient.validateSession();
        if (isValid) {
          const userData = authClient.getUser();
          setUser(userData);
        } else {
          toast.error("Session expired. Please log in again.");
          window.location.href = '/login';
        }
      } catch (error) {
        console.error('Error getting user:', error);
        toast.error("Failed to get user information. Please log in again.");
        window.location.href = '/login';
      } finally {
        setIsLoadingUser(false);
      }
    };

    getCurrentUser();
  }, []);

  const passwordStrength = React.useMemo((): PasswordStrength => {
    if (!newPassword) return { score: 0, feedback: [], color: "bg-gray-200" }

    let score = 0
    const feedback: string[] = []

    // Length check
    if (newPassword.length >= 8) {
      score += 20
    } else {
      feedback.push("At least 8 characters")
    }

    // Uppercase check
    if (/[A-Z]/.test(newPassword)) {
      score += 20
    } else {
      feedback.push("One uppercase letter")
    }

    // Lowercase check
    if (/[a-z]/.test(newPassword)) {
      score += 20
    } else {
      feedback.push("One lowercase letter")
    }

    // Number check
    if (/\d/.test(newPassword)) {
      score += 20
    } else {
      feedback.push("One number")
    }

    // Special character check
    if (/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
      score += 20
    } else {
      feedback.push("One special character")
    }

    let color = "bg-red-500"
    if (score >= 80) color = "bg-green-500"
    else if (score >= 60) color = "bg-yellow-500"
    else if (score >= 40) color = "bg-orange-500"

    return { score, feedback, color }
  }, [newPassword])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!currentPassword) {
      newErrors.currentPassword = "Current password is required"
    }

    if (!newPassword) {
      newErrors.newPassword = "New password is required"
    } else if (newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters"
    } else if (passwordStrength.score < 60) {
      newErrors.newPassword = "Password is too weak"
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your new password"
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    if (currentPassword === newPassword) {
      newErrors.newPassword = "New password must be different from current password"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          currentPassword,
          newPassword,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to change password')
      }

      if (data.success) {
        toast.success("Password changed successfully! You will be logged out shortly.")

        // Reset form
        setCurrentPassword("")
        setNewPassword("")
        setConfirmPassword("")
        setErrors({})

        // Redirect to login after a short delay
        setTimeout(() => {
          toast.info("Redirecting to login page...")
          window.location.href = '/login'
        }, 3000)
      } else {
        throw new Error(data.error || 'Failed to change password')
      }
    } catch (error: any) {
      console.error('Password change error:', error)
      toast.error(error.message || "Failed to change password. Please try again.")
      
      // Clear only the current password field on error
      setCurrentPassword("")
    } finally {
      setIsLoading(false)
    }
  }

  const getStrengthText = () => {
    if (passwordStrength.score >= 80) return "Strong"
    if (passwordStrength.score >= 60) return "Good"
    if (passwordStrength.score >= 40) return "Fair"
    if (passwordStrength.score >= 20) return "Weak"
    return "Very Weak"
  }

  // Show loading state while getting user
  if (isLoadingUser) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // Show error if no user found
  if (!user) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-red-600 mb-2">Authentication Required</h3>
        <p className="text-muted-foreground mb-4">Please log in to change your password.</p>
        <Button onClick={() => window.location.href = '/login'}>
          Go to Login
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Current Password */}
      <div className="space-y-2">
        <Label htmlFor="current-password">Current Password</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="current-password"
            type={showCurrentPassword ? "text" : "password"}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="pl-10 pr-10"
            placeholder="Enter your current password"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
          >
            {showCurrentPassword ? (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Eye className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        </div>
        {errors.currentPassword && <p className="text-sm text-red-600 dark:text-red-400">{errors.currentPassword}</p>}
      </div>

      {/* New Password */}
      <div className="space-y-2">
        <Label htmlFor="new-password">New Password</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="new-password"
            type={showNewPassword ? "text" : "password"}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="pl-10 pr-10"
            placeholder="Enter your new password"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
            onClick={() => setShowNewPassword(!showNewPassword)}
          >
            {showNewPassword ? (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Eye className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        </div>

        {/* Password Strength Indicator */}
        {newPassword && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Password strength:</span>
              <span
                className={`text-sm font-medium ${
                  passwordStrength.score >= 80
                    ? "text-green-600"
                    : passwordStrength.score >= 60
                      ? "text-yellow-600"
                      : passwordStrength.score >= 40
                        ? "text-orange-600"
                        : "text-red-600"
                }`}
              >
                {getStrengthText()}
              </span>
            </div>
            <Progress value={passwordStrength.score} className="h-2" />

            {/* Password Requirements */}
            <div className="grid grid-cols-1 gap-1 text-xs">
              {[
                { test: newPassword.length >= 8, text: "At least 8 characters" },
                { test: /[A-Z]/.test(newPassword), text: "One uppercase letter" },
                { test: /[a-z]/.test(newPassword), text: "One lowercase letter" },
                { test: /\d/.test(newPassword), text: "One number" },
                { test: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword), text: "One special character" },
              ].map((req, index) => (
                <div key={index} className="flex items-center gap-2">
                  {req.test ? <Check className="h-3 w-3 text-green-600" /> : <X className="h-3 w-3 text-red-600" />}
                  <span className={req.test ? "text-green-600" : "text-muted-foreground"}>{req.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {errors.newPassword && <p className="text-sm text-red-600 dark:text-red-400">{errors.newPassword}</p>}
      </div>

      {/* Confirm Password */}
      <div className="space-y-2">
        <Label htmlFor="confirm-password">Confirm New Password</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="pl-10 pr-10"
            placeholder="Confirm your new password"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Eye className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        </div>

        {/* Password Match Indicator */}
        {confirmPassword && (
          <div className="flex items-center gap-2 text-sm">
            {newPassword === confirmPassword ? (
              <>
                <Check className="h-4 w-4 text-green-600" />
                <span className="text-green-600">Passwords match</span>
              </>
            ) : (
              <>
                <X className="h-4 w-4 text-red-600" />
                <span className="text-red-600">Passwords do not match</span>
              </>
            )}
          </div>
        )}

        {errors.confirmPassword && <p className="text-sm text-red-600 dark:text-red-400">{errors.confirmPassword}</p>}
      </div>

      {/* Security Warning */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Changing your password will log you out of all other devices. You'll need to sign in again with your new
          password.
        </AlertDescription>
      </Alert>

      {/* Submit Button */}
      <div className="flex gap-4">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? "Changing Password..." : "Change Password"}
        </Button>
        <Button type="button" variant="outline" onClick={() => window.history.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}