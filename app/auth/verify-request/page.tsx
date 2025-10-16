"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mail, CheckCircle, Clock, Shield } from "lucide-react";
import Link from "next/link";

export default function VerifyRequestPage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 relative">
                        <div className="absolute inset-0 bg-blue-500 rounded-full opacity-20 animate-ping"></div>
                        <Mail className="h-16 w-16 text-blue-600 relative z-10" />
                    </div>
                    <CardTitle className="text-2xl">Check Your Email</CardTitle>
                    <CardDescription className="text-base mt-2">
                        We've sent you a sign-in link to your @student.ubc.ca email address
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                    <Alert>
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription>
                            <strong>Email sent successfully!</strong>
                            <br />
                            Click the link in the email to complete your sign-in.
                        </AlertDescription>
                    </Alert>

                    <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                        <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            What to do next:
                        </h3>
                        <ol className="text-sm text-gray-700 space-y-2 ml-6 list-decimal">
                            <li>Check your UBC student email inbox</li>
                            <li>Look for an email from UBC Connect</li>
                            <li>Click the "Sign in to UBC Connect" button in the email</li>
                            <li>You'll be automatically signed in</li>
                        </ol>
                    </div>

                    <Alert variant="default" className="border-yellow-300 bg-yellow-50">
                        <Clock className="h-4 w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-900">
                            <strong>Important:</strong> The sign-in link will expire in <strong>1 hour</strong> and can only be used
                            once.
                        </AlertDescription>
                    </Alert>

                    <div className="space-y-3 pt-4">
                        <div className="text-sm text-gray-600 space-y-2">
                            <p className="font-medium text-gray-900">Didn't receive the email?</p>
                            <ul className="list-disc ml-5 space-y-1">
                                <li>Check your spam or junk folder</li>
                                <li>Make sure you entered your @student.ubc.ca email correctly</li>
                                <li>Wait a few minutes for the email to arrive</li>
                            </ul>
                        </div>

                        <Link href="/auth/sign-in" className="block">
                            <Button variant="outline" className="w-full">
                                Try Again with a Different Email
                            </Button>
                        </Link>
                    </div>

                    <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-start gap-3">
                            <Shield className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm">
                                <p className="font-medium text-blue-900 mb-1">Security Notice</p>
                                <p className="text-blue-700">
                                    Only UBC students with <strong>@student.ubc.ca</strong> email addresses can sign in to UBC Connect.
                                    This helps keep our community safe and exclusive to UBC students.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="text-center pt-2">
                        <Link href="/" className="text-sm text-gray-600 hover:text-gray-900 underline">
                            Back to Home
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

