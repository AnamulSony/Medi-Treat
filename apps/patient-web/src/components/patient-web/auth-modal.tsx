"use client";

import { FormEvent, useState } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { usePatientPortal } from "./patient-portal-provider";

export function AuthModal() {
  const { authModalOpen, authMode, closeAuthModal, setAuthMode, signIn, signUp } = usePatientPortal();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signInForm, setSignInForm] = useState({
    phone: "",
    password: "",
  });
  const [signUpForm, setSignUpForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
  });

  if (!authModalOpen) {
    return null;
  }

  const handleSignIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    void signIn(signInForm).then((message) => {
      setErrorMessage(message);
      setIsSubmitting(false);
    });
  };

  const handleSignUp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    void signUp(signUpForm).then((message) => {
      setErrorMessage(message);
      setIsSubmitting(false);
    });
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#56488e]/20 px-4 py-8 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[2rem] border border-white/70 bg-white p-6 shadow-[0_30px_90px_-40px_rgba(113,96,191,0.26)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">Patient access</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#342d55]">
              {authMode === "sign_in" ? "Sign in to continue" : "Create your account"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {authMode === "sign_in"
                ? "Sign in before creating a care request so we can keep your recovery information secure."
                : "Create a patient account to request home-based post-surgery care and manage your care journey."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close auth dialog"
            onClick={closeAuthModal}
            className="flex size-10 items-center justify-center rounded-full bg-secondary text-muted-foreground transition hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-[1rem] bg-secondary p-1">
          {(["sign_in", "sign_up"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setAuthMode(mode)}
              className={cn(
                "rounded-[0.9rem] px-4 py-2.5 text-sm font-semibold transition-all",
                authMode === mode ? "bg-primary text-white" : "text-muted-foreground",
              )}
            >
              {mode === "sign_in" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>

        {errorMessage ? (
          <div className="mt-4 rounded-[1rem] border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            {errorMessage}
          </div>
        ) : null}

        {authMode === "sign_in" ? (
          <form className="mt-6 space-y-4" onSubmit={handleSignIn}>
            <Field label="Phone number">
              <Input
                className="h-11 rounded-[1rem] px-3"
                value={signInForm.phone}
                onChange={(event) => setSignInForm((current) => ({ ...current, phone: event.target.value }))}
                placeholder="+880 1XXXXXXXXX"
                disabled={isSubmitting}
                required
              />
            </Field>
            <Field label="Password">
              <Input
                type="password"
                className="h-11 rounded-[1rem] px-3"
                value={signInForm.password}
                onChange={(event) => setSignInForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Enter your password"
                disabled={isSubmitting}
                required
              />
            </Field>
            <Button className="h-12 w-full rounded-[1rem] text-sm font-semibold" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleSignUp}>
            <Field label="Full name">
              <Input
                className="h-11 rounded-[1rem] px-3"
                value={signUpForm.fullName}
                onChange={(event) => setSignUpForm((current) => ({ ...current, fullName: event.target.value }))}
                placeholder="Patient full name"
                disabled={isSubmitting}
                required
              />
            </Field>
            <Field label="Phone number">
              <Input
                className="h-11 rounded-[1rem] px-3"
                value={signUpForm.phone}
                onChange={(event) => setSignUpForm((current) => ({ ...current, phone: event.target.value }))}
                placeholder="+880 1XXXXXXXXX"
                disabled={isSubmitting}
                required
              />
            </Field>
            <Field label="Email address">
              <Input
                type="email"
                className="h-11 rounded-[1rem] px-3"
                value={signUpForm.email}
                onChange={(event) => setSignUpForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="Optional email"
                disabled={isSubmitting}
              />
            </Field>
            <Field label="Password">
              <Input
                type="password"
                className="h-11 rounded-[1rem] px-3"
                value={signUpForm.password}
                onChange={(event) => setSignUpForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Create a password"
                disabled={isSubmitting}
                required
              />
            </Field>
            <Button className="h-12 w-full rounded-[1rem] text-sm font-semibold" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create account"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-semibold text-[#342d55]">{label}</span>
      {children}
    </label>
  );
}
