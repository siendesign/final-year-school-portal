"use client"

import { ChangePasswordForm } from "@/components/change-password-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function ChangePasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        {/* Header */}
        <div className="mb-6">
          {/* <Link href="/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link> */}
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Shield className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Change Password</h1>
              <p className="text-gray-600 dark:text-gray-400">Update your password to keep your account secure</p>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <Card className="mb-6 border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Security Best Practices</h3>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <li>• Use a unique password that you don't use elsewhere</li>
                  <li>• Include a mix of uppercase, lowercase, numbers, and symbols</li>
                  <li>• Avoid using personal information like names or birthdays</li>
                  <li>• Consider using a password manager for better security</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Password Change Form */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Update Your Password</CardTitle>
            <CardDescription>Enter your current password and choose a new secure password</CardDescription>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>

        {/* Additional Security Info */}
        <Card className="mt-6 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
          <CardContent className="pt-6">
            <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-2">After Changing Your Password</h3>
            <ul className="text-sm text-amber-800 dark:text-amber-200 space-y-1">
              <li>• You'll be logged out of all other devices for security</li>
              <li>• Make sure to update saved passwords in your browser</li>
              <li>• Consider enabling two-factor authentication for extra security</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
