"use client";

import {
  EyeIcon,
  EyeOffIcon,
  GraduationCapIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "next/navigation";
import { authClient, AuthClient } from "@/lib/auth";

export function LoginForm() {
  const [user, setUser] = React.useState(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState("student");
  const [error, setError] = React.useState("");
  const [studentFormData, setStudentFormData] = React.useState({
    email: "",
    password: "",
  });
  const [staffFormData, setStaffFormData] = React.useState({
    email: "",
    password: "",
  });
  const router = useRouter();

  React.useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      try {
        const isValid = await authClient.validateSession();
        if (isValid) {
          const userData = authClient.getUser();
          setUser(userData);
          if (userData.role === "STUDENT") {
            router.push("/app/student-dashboard");
          } else if (userData.role === "TUTOR") {
            router.push("/app/tutor-dashboard");
          } else if (userData.role === "ADMIN") {
            router.push("/app/dashboard");
          }
          //   setCurrentView('dashboard');

          console.log("user verified data", userData);
        }
      } catch (err) {
        console.error("Auth check error:", err);
      }
    };

    checkAuth();
  }, []);

  const handleChangeStudent = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setStudentFormData({
      ...studentFormData,
      [e.target.name]: e.target.value,
    });
  };
  const handleChangeTutor = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setStaffFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleStudentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate login process
    console.log(studentFormData);
    const userType = activeTab === "student" ? "Student" : "Tutor";
    // toast.success(`${userType} login successful!`);
    // setIsLoading(false);
    try {
      const { user } = await authClient.login(studentFormData);
      //   onLogin(result);

      console.log(user);

      if (user.role !== "STUDENT") {
        console.log("Invalid Credentials");
        // logout created session
        await authClient.logout();
      }
      // Redirect to the dashboard
      router.push("/app/student-dashboard");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleTutorSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate login process
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const userType = activeTab === "student" ? "Student" : "Tutor";

    try {
      const { user } = await authClient.login(staffFormData);
      //   onLogin(result);

      console.log(user);

      if (user.role === "Student") {
        console.log("Invalid Credentials");
        // logout created session
        await authClient.logout();
      } else if (user.role === "ADMIN") {
        // Redirect to the dashboard
        router.push("/app/dashboard");
      } else if (user.role === "TUTOR") {
        router.push("/app/tutor-dashboard");
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    } finally {
      setIsLoading(false);
    }
    // toast.success(`${userType} login successful!`);
    // setIsLoading(false);

    // Redirect to the dashboard
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
        <CardDescription>Choose your account type and sign in</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="student" className="flex items-center gap-2">
              <GraduationCapIcon className="h-4 w-4" />
              Student
            </TabsTrigger>
            <TabsTrigger value="tutor" className="flex items-center gap-2">
              <UserIcon className="h-4 w-4" />
              Staff
            </TabsTrigger>
          </TabsList>

          <TabsContent value="student" className="space-y-4 mt-6">
            <form onSubmit={handleStudentSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student-email">Student Email</Label>
                <div className="relative">
                  <MailIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="student-email"
                    type="email"
                    name="email"
                    value={studentFormData.email}
                    onChange={handleChangeStudent}
                    placeholder="Enter your student email"
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="student-password">Password</Label>
                <div className="relative">
                  <LockIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="student-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={studentFormData.password}
                    onChange={handleChangeStudent}
                    placeholder="Enter your password"
                    className="pl-10 pr-10"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <EyeIcon className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="sr-only">
                      {showPassword ? "Hide password" : "Show password"}
                    </span>
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <input
                    id="remember-student"
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <Label
                    htmlFor="remember-student"
                    className="text-sm font-normal"
                  >
                    Remember me
                  </Label>
                </div>
                <Button variant="link" className="px-0 text-sm">
                  Forgot password?
                </Button>
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign in as Student"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="tutor" className="space-y-4 mt-6">
            <form onSubmit={handleTutorSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tutor-email">Tutor Email</Label>
                <div className="relative">
                  <MailIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="tutor-email"
                    type="email"
                    name="email"
                    value={staffFormData.email}
                    onChange={handleChangeTutor}
                    placeholder="Enter your tutor email"
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tutor-password">Password</Label>
                <div className="relative">
                  <LockIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="tutor-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={staffFormData.password}
                    onChange={handleChangeTutor}
                    placeholder="Enter your password"
                    className="pl-10 pr-10"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <EyeIcon className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="sr-only">
                      {showPassword ? "Hide password" : "Show password"}
                    </span>
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <input
                    id="remember-tutor"
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <Label
                    htmlFor="remember-tutor"
                    className="text-sm font-normal"
                  >
                    Remember me
                  </Label>
                </div>
                <Button variant="link" className="px-0 text-sm">
                  Forgot password?
                </Button>
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign in as Tutor"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
