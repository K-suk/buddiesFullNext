"use client";

import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { XCircle, AlertTriangle, Mail } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

function ErrorContent() {
    const searchParams = useSearchParams();
    const error = searchParams.get("error");

    const getErrorInfo = () => {
        switch (error) {
            case "AccessDenied":
            case "AccessDeniedDomain":
                return {
                    title: "Access Denied",
                    icon: <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />,
                    message: "Only UBC students with @student.ubc.ca email addresses can access UBC Connect.",
                    details:
                        "Please use your official UBC student email address to sign in. If you believe this is an error, please contact support.",
                    variant: "destructive" as const,
                };
            case "EmailNotVerified":
                return {
                    title: "Email Not Verified",
                    icon: <Mail className="h-12 w-12 text-yellow-500 mx-auto mb-4" />,
                    message: "Your email address has not been verified yet.",
                    details:
                        "Please check your inbox for the verification email we sent you. Click the link in the email to verify your account. The link is valid for 1 hour.",
                    variant: "default" as const,
                    showResend: true,
                };
            case "Configuration":
                return {
                    title: "Configuration Error",
                    icon: <AlertTriangle className="h-12 w-12 text-orange-500 mx-auto mb-4" />,
                    message: "There was a problem with the server configuration.",
                    details: "Please try again later or contact support if the problem persists.",
                    variant: "destructive" as const,
                };
            case "Verification":
                return {
                    title: "Verification Error",
                    icon: <AlertTriangle className="h-12 w-12 text-orange-500 mx-auto mb-4" />,
                    message: "The verification link is invalid or has expired.",
                    details:
                        "Verification links expire after 1 hour and can only be used once. Please request a new sign-in link.",
                    variant: "default" as const,
                };
            case "OAuthSignin":
            case "OAuthCallback":
            case "OAuthCreateAccount":
            case "EmailCreateAccount":
            case "Callback":
                return {
                    title: "Sign In Error",
                    icon: <AlertTriangle className="h-12 w-12 text-orange-500 mx-auto mb-4" />,
                    message: "There was a problem signing you in.",
                    details: "Please try again. If the problem persists, contact support.",
                    variant: "default" as const,
                };
            default:
                return {
                    title: "Authentication Error",
                    icon: <AlertTriangle className="h-12 w-12 text-orange-500 mx-auto mb-4" />,
                    message: "An unexpected error occurred during authentication.",
                    details: "Please try signing in again. If the problem continues, contact support.",
                    variant: "default" as const,
                };
        }
    };

    const errorInfo = getErrorInfo();

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    {errorInfo.icon}
                    <CardTitle className="text-2xl">{errorInfo.title}</CardTitle>
                    <CardDescription className="text-base mt-2">{errorInfo.message}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Alert variant={errorInfo.variant}>
                        <AlertDescription>{errorInfo.details}</AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                        <Link href="/auth/sign-in" className="block">
                            <Button className="w-full" size="lg">
                                Back to Sign In
                            </Button>
                        </Link>

                        {errorInfo.showResend && (
                            <Link href="/auth/sign-in" className="block">
                                <Button variant="outline" className="w-full" size="lg">
                                    Resend Verification Email
                                </Button>
                            </Link>
                        )}

                        <Link href="/" className="block">
                            <Button variant="ghost" className="w-full">
                                Go to Home
                            </Button>
                        </Link>
                    </div>

                    {error === "AccessDenied" || error === "AccessDeniedDomain" ? (
                        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm text-blue-900 font-medium mb-2">Need a @student.ubc.ca email?</p>
                            <p className="text-xs text-blue-700">
                                All UBC students should have a @student.ubc.ca email address. If you don't have one or need help
                                accessing it, please visit{" "}
                                <a
                                    href="https://it.ubc.ca/services/email-voice-internet"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline font-medium"
                                >
                                    UBC IT Services
                                </a>
                                .
                            </p>
                        </div>
                    ) : null}
                </CardContent>
            </Card>
        </div>
    );
}

export default function AuthErrorPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            }
        >
            <ErrorContent />
        </Suspense>
    );
}

