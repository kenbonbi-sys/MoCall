"use client";

import { useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";

export function LoginForm() {
  const [googlePending, startGooglePending] = useTransition();
  const searchParams = useSearchParams();

  async function signInWithGoogle() {
    startGooglePending(async () => {
      try {
        // Get redirect parameter from URL, default to home page
        const redirectPath = searchParams.get("redirect") || "/";
        // Build callback URL with success flag and redirect path
        const callbackURL = redirectPath === "/"
          ? "/?success=true"
          : `${redirectPath}?success=true`;

        console.log('[LoginForm] Redirecting to:', callbackURL);

        await authClient.signIn.social({
          provider: "google",
          callbackURL,
          fetchOptions: {
            onError: (ctx) => {
              console.error("Google sign-in error:", ctx.error);
              toast.error(ctx.error.message || "Failed to sign in");
            },
          },
        });
      } catch (error) {
        console.error("Google sign-in exception:", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to initiate Google sign-in. Please check your configuration."
        );
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-center transform transition-transform hover:scale-105">
        <GoogleSignInButton
          theme="light"
          shape="pill"
          size="large"
          text="signin"
          onClick={signInWithGoogle}
          disabled={googlePending}
        />
      </div>

      {googlePending && (
        <p className="text-xs text-center text-gray-600 flex items-center justify-center gap-2">
          <svg
            className="animate-spin h-4 w-4 text-blue-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          Signing in...
        </p>
      )}

      {/* Additional info */}
      <p className="text-xs text-center text-gray-500">
        By signing in, you agree to our Terms of Service and Privacy Policy
      </p>
    </div>
  );
}
