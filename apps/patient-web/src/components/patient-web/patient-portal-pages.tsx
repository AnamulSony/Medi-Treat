"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCheck,
  Clock3,
  LogOut,
  MapPin,
  Mail,
  MessageSquareHeart,
  MoveRight,
  Phone,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  WalletCards,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import {
  CareStatus,
  DoctorProfile,
  ScheduledVisit,
  useHydrated,
  usePatientPortal,
} from "./patient-portal-provider";

const statusLabels: Record<CareStatus, string> = {
  submitted: "Waiting for admin approval",
  approved: "Approved",
  assigned: "Assigned",
  on_the_way: "On the way",
  arrived: "Arrived",
  in_service: "In service",
  completed: "Completed",
};

const statusOrder: CareStatus[] = ["submitted", "approved", "assigned", "on_the_way", "arrived", "in_service", "completed"];

const careTypeOptions = [
  "Post-surgery home care",
  "Wound dressing follow-up",
  "Mobility support visit",
  "Vitals and medication check",
];

const homeSlides = [
  {
    eyebrow: "Admin-reviewed home care",
    title: "Feel supported after surgery without leaving home.",
    description:
      "Request post-surgery follow-up, share your visit window, and let the operations team prepare a safe at-home care plan.",
    ctaPrimary: { href: "/request", label: "Request care now" },
    ctaSecondary: { href: "/tracking", label: "Track current visit" },
    metricPrimary: "10k+ supported users",
    metricSecondary: "Doctor + helper team assignment",
    panelTitle: "Recovery visit flow",
    panelItems: ["Submit request", "Admin approval", "Care team arrives"],
  },
  {
    eyebrow: "Live progress updates",
    title: "Stay calm with clear status and arrival tracking.",
    description:
      "From approval to arrival, the patient dashboard keeps each step visible so families know what happens next.",
    ctaPrimary: { href: "/tracking", label: "Open live tracking" },
    ctaSecondary: { href: "/schedule", label: "View request history" },
    metricPrimary: "Real-time ETA updates",
    metricSecondary: "Structured visit timeline",
    panelTitle: "Tracking highlights",
    panelItems: ["Approved", "On the way", "In service"],
  },
  {
    eyebrow: "Recovery made simple",
    title: "Book, manage, and review visits from one organized place.",
    description:
      "The home page should help patients take action quickly, not make them browse. Everything here is focused on care requests and follow-up.",
    ctaPrimary: { href: "/schedule", label: "Open request history" },
    ctaSecondary: { href: "/request", label: "Start new request" },
    metricPrimary: "Focused post-surgery support",
    metricSecondary: "Fast history and status access",
    panelTitle: "Patient dashboard",
    panelItems: ["Request care", "Check progress", "Review history"],
  },
] as const;

const homeQuickActions = [
  {
    href: "/request",
    title: "Request care",
    description: "Start a new post-surgery home visit request.",
    icon: Plus,
    featured: true,
  },
  {
    href: "/tracking",
    title: "Track visit",
    description: "See live progress, ETA, and service stage.",
    icon: Activity,
  },
  {
    href: "/schedule",
    title: "Request history",
    description: "Review active, completed, and canceled care requests.",
    icon: CalendarClock,
  },
];

const supportAreas = [
  {
    title: "Wound dressing",
    description: "Follow-up dressing care and recovery observation at home.",
    icon: ShieldCheck,
  },
  {
    title: "Medication support",
    description: "Medication reminders and treatment follow-through during recovery.",
    icon: WalletCards,
  },
  {
    title: "Mobility assistance",
    description: "Walking support and safe movement after major procedures.",
    icon: Activity,
  },
  {
    title: "Vitals monitoring",
    description: "Basic condition checks during post-operative care sessions.",
    icon: Clock3,
  },
];

const patientJourneySteps = [
  {
    title: "Send your request",
    description: "Choose care type, date, location, duration, and budget offer in a few steps.",
    icon: Plus,
  },
  {
    title: "Wait for approval",
    description: "Operations reviews your request and confirms the final visit details.",
    icon: ShieldCheck,
  },
  {
    title: "Receive care at home",
    description: "Track the assigned team and follow the visit until completion.",
    icon: Activity,
  },
];

const trustHighlights = [
  "Admin-controlled approval before any visit is assigned",
  "One doctor and one helper travel together for each approved case",
  "Tracking and request history are always easy to reach from the dashboard",
];

export function HomePageView() {
  const { activeRequest } = usePatientPortal();
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((current) => (current + 1) % homeSlides.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, []);

  const activeSlide = homeSlides[slideIndex];

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <section className="space-y-6">
        <Card className="overflow-hidden rounded-[2.15rem] border-white/70 bg-[linear-gradient(145deg,#7a67ec_0%,#6d58e4_48%,#5a47ca_100%)] py-0 text-white shadow-[0_32px_90px_-38px_rgba(89,73,181,0.92)]">
          <CardContent className="grid gap-8 px-6 py-6 lg:grid-cols-[1.04fr_0.96fr] lg:px-8 lg:py-8">
            <div className="flex flex-col justify-between">
              <div>
                <Badge className="bg-white/18 text-white hover:bg-white/18">{activeSlide.eyebrow}</Badge>
                <h2 className="mt-4 max-w-xl text-3xl font-semibold leading-tight lg:text-[2.8rem]">
                  {activeSlide.title}
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-white/78">{activeSlide.description}</p>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={activeSlide.ctaPrimary.href}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-primary"
                >
                  {activeSlide.ctaPrimary.label}
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href={activeSlide.ctaSecondary.href}
                  className="inline-flex items-center gap-2 rounded-full border border-white/28 px-5 py-3 text-sm font-semibold text-white"
                >
                  {activeSlide.ctaSecondary.label}
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <SlideMetric value={activeSlide.metricPrimary} />
                <SlideMetric value={activeSlide.metricSecondary} />
              </div>

              <div className="mt-7 flex items-center gap-2">
                {homeSlides.map((slide, index) => (
                  <button
                    key={slide.title}
                    type="button"
                    aria-label={`Show slide ${index + 1}`}
                    onClick={() => setSlideIndex(index)}
                    className={cn(
                      "h-2.5 rounded-full transition-all",
                      index === slideIndex ? "w-8 bg-white" : "w-2.5 bg-white/35",
                    )}
                  />
                ))}
              </div>
            </div>

            <HomeHeroVisual slide={activeSlide} activeRequestEta={activeRequest?.etaMinutes ?? 0} />
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-3">
          {homeQuickActions.map((action) => (
            <QuickActionCard
              key={action.title}
              href={action.href}
              title={action.title}
              description={action.description}
              icon={action.icon}
              featured={action.featured}
            />
          ))}
        </div>

        <Card className="rounded-[1.8rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-2xl font-semibold">What support can you request?</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 px-6 pb-6 md:grid-cols-2 xl:grid-cols-4">
            {supportAreas.map((item) => (
              <SupportAreaCard key={item.title} title={item.title} description={item.description} icon={item.icon} />
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-[1.8rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-2xl font-semibold">How the home care journey works</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 px-6 pb-6 lg:grid-cols-3">
            {patientJourneySteps.map((step, index) => (
              <JourneyStepCard
                key={step.title}
                index={index + 1}
                title={step.title}
                description={step.description}
                icon={step.icon}
              />
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="space-y-6">
        <Card className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-2xl font-semibold">Active request</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-6 pb-6">
            {activeRequest ? (
              <>
                <div className="rounded-[1.4rem] bg-secondary p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold">{activeRequest.careType}</p>
                    <StatusBadge status={activeRequest.status} />
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{activeRequest.condition}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoTile icon={MapPin} label="Location" value={activeRequest.location} />
                  <InfoTile icon={CalendarClock} label="Visit window" value={activeRequest.visitWindow} />
                  <InfoTile icon={Clock3} label="Duration" value={activeRequest.duration} />
                  <InfoTile icon={WalletCards} label="Budget" value={activeRequest.budget} />
                </div>

                <Link
                  href="/tracking"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[1rem] bg-primary px-4 py-3 text-sm font-semibold text-white shadow-[0_22px_44px_-24px_rgba(89,73,181,0.82)]"
                >
                  Continue to tracking
                  <MoveRight className="size-4" />
                </Link>
              </>
            ) : (
              <EmptyState
                title="No request yet"
                description="Start with a post-surgery home care request and we will prepare a reviewed care plan."
                href="/request"
                cta="Create request"
              />
            )}
          </CardContent>
        </Card>

        <Card className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-2xl font-semibold">Why this page feels more focused</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-6 pb-6">
            {trustHighlights.map((highlight) => (
              <div key={highlight} className="flex items-start gap-3 rounded-[1.1rem] bg-secondary p-4">
                <div className="mt-0.5 flex size-9 items-center justify-center rounded-full bg-white text-primary">
                  <CheckCheck className="size-4" />
                </div>
                <p className="text-sm leading-6 text-muted-foreground">{highlight}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-[1.9rem] border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(247,244,255,0.96)_100%)] shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardContent className="space-y-4 px-6 py-6">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/12 text-primary">
                <Sparkles className="size-5" />
              </div>
              <div>
                <p className="font-semibold">Quick access</p>
                <p className="text-sm text-muted-foreground">Keep the main actions obvious from the first screen.</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                href="/request"
                className="rounded-[1rem] bg-primary px-4 py-3 text-center text-sm font-semibold text-white"
              >
                Start request
              </Link>
              <Link
                href="/schedule"
                className="rounded-[1rem] bg-secondary px-4 py-3 text-center text-sm font-semibold text-foreground"
              >
                Open request history
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

export function RequestPageView() {
  const { submitCareRequest, isAuthenticated, openAuthModal, activeRequest } = usePatientPortal();
  const isHydrated = useHydrated();
  const maxImageCount = 4;
  const maxImageSizeBytes = 5 * 1024 * 1024;
  const requestSteps = [
    {
      title: "Care details",
      description: "Tell us what type of recovery support the patient needs.",
    },
    {
      title: "Visit details",
      description: "Add the home location, preferred time, duration, and offer amount.",
    },
    {
      title: "Review request",
      description: "Confirm the case summary before sending it to admin review.",
    },
  ] as const;
  const [form, setForm] = useState({
    careType: "",
    condition: "",
    location: "",
    visitWindow: "",
    duration: "",
    budget: "",
    note: "",
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [attachedImages, setAttachedImages] = useState<File[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [imageError, setImageError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasOngoingRequest = Boolean(activeRequest);
  const effectiveStep = hasOngoingRequest ? 2 : currentStep;

  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-md">
        <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_90px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-7 pt-7">
            <CardTitle className="text-2xl font-semibold">Sign in to continue</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              A patient account is required to submit and manage care requests.
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 px-7 pb-7">
            <Button className="h-12 rounded-[1rem] text-sm font-semibold" onClick={() => openAuthModal("sign_in")}>
              Sign in
            </Button>
            <Button
              variant="secondary"
              className="h-12 rounded-[1rem] bg-secondary text-sm font-semibold text-foreground shadow-none hover:bg-secondary/80"
              onClick={() => openAuthModal("sign_up")}
            >
              Create account
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateStep(2);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    void submitCareRequest(form).then((message) => {
      setSubmitError(message ?? "");
      setIsSubmitting(false);
    });
  };

  const handleImageSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    const nextFiles = files.slice(0, maxImageCount);
    const oversizedFile = nextFiles.find((file) => file.size > maxImageSizeBytes);
    const nonImageFile = nextFiles.find((file) => !file.type.startsWith("image/"));

    if (nonImageFile) {
      setImageError("Only image files are allowed.");
      return;
    }

    if (oversizedFile) {
      setImageError("Each image must be 5 MB or smaller.");
      return;
    }

    if (files.length > maxImageCount) {
      setImageError(`You can upload up to ${maxImageCount} images.`);
    } else {
      setImageError("");
    }

    setAttachedImages(nextFiles);
    setFieldErrors((current) => {
      const nextErrors = { ...current };
      delete nextErrors.images;
      return nextErrors;
    });
  };

  const validateStep = (stepIndex: number) => {
    const errors: Record<string, string> = {};

    if (stepIndex === 0 || stepIndex === 2) {
      if (!form.careType.trim()) {
        errors.careType = "Please choose the care type.";
      }

      if (form.condition.length > 1000) {
        errors.condition = "Condition details should stay within 1000 characters.";
      }

      if (form.note.length > 600) {
        errors.note = "Additional notes should stay within 600 characters.";
      }

      if (imageError) {
        errors.images = imageError;
      }
    }

    if (stepIndex === 1 || stepIndex === 2) {
      if (form.location.trim().length < 10) {
        errors.location = "Please enter a complete home address.";
      }

      if (!form.visitWindow.trim()) {
        errors.visitWindow = "Please enter the preferred visit date and time.";
      }

      if (!form.duration.trim()) {
        errors.duration = "Please enter the expected visit duration.";
      }

      if (!form.budget.trim()) {
        errors.budget = "Please enter the budget offer.";
      }
    }

    return errors;
  };

  const goNext = () => {
    const errors = validateStep(currentStep);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setCurrentStep((current) => Math.min(current + 1, requestSteps.length - 1));
  };

  const goBack = () => {
    setCurrentStep((current) => Math.max(current - 1, 0));
  };

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const nextErrors = { ...current };
      delete nextErrors[field];
      return nextErrors;
    });
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_90px_-52px_rgba(89,73,181,0.55)]">
        <CardHeader className="px-7 pt-7 pb-0">
          {/* Horizontal stepper */}
          <div className="flex items-center">
            {requestSteps.flatMap((step, index) => {
              const done = index < effectiveStep;
              const active = index === effectiveStep;
              const items = [
                <div key={step.title} className="flex shrink-0 items-center gap-2.5">
                  <div className="relative">
                    {active && <span className="absolute inset-0 animate-ping rounded-full bg-primary/25" />}
                    <div className={cn(
                      "relative flex size-8 items-center justify-center rounded-full text-xs font-semibold transition-all duration-300",
                      done ? "bg-primary text-white" :
                      active ? "bg-primary text-white ring-4 ring-primary/20" :
                      "bg-secondary text-muted-foreground",
                    )}>
                      {done ? <CheckCheck className="size-3.5" /> : index + 1}
                    </div>
                  </div>
                  <span className={cn(
                    "hidden text-sm font-medium sm:block transition-colors duration-300",
                    active ? "text-primary" : done ? "text-foreground" : "text-muted-foreground",
                  )}>
                    {step.title}
                  </span>
                </div>,
              ];
              if (index < requestSteps.length - 1) {
                items.push(
                  <div key={`line-${index}`} className={cn("mx-4 h-px flex-1 transition-all duration-500", done ? "bg-primary" : "bg-border")} />,
                );
              }
              return items;
            })}
          </div>
          {/* Progress bar */}
          <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#7b67ed_0%,#5d48d3_100%)] transition-all duration-500 ease-out"
              style={{ width: `${((effectiveStep + 1) / requestSteps.length) * 100}%` }}
            />
          </div>
        </CardHeader>

        <CardContent className="px-7 pb-7 pt-6">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div key={effectiveStep} className="animate-in fade-in-0 slide-in-from-bottom-3 duration-300 space-y-4">

              {effectiveStep === 0 ? (
                <>
                  <Field label="Care type">
                    <Select
                      aria-invalid={fieldErrors.careType ? "true" : "false"}
                      className={cn(
                        "h-11 rounded-[1rem] bg-background px-3 text-sm",
                        fieldErrors.careType && "border-destructive ring-3 ring-destructive/20",
                      )}
                      value={form.careType}
                      onChange={(event) => updateField("careType", event.target.value)}
                    >
                      <option value="" disabled>Select care type</option>
                      {careTypeOptions.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </Select>
                    {fieldErrors.careType ? <FieldError message={fieldErrors.careType} /> : null}
                  </Field>

                  <Field label="Condition details">
                    <Textarea
                      aria-invalid={fieldErrors.condition ? "true" : "false"}
                      className={cn(
                        "min-h-28 rounded-[1rem] bg-background px-3 py-3",
                        fieldErrors.condition && "border-destructive ring-3 ring-destructive/20",
                      )}
                      placeholder="Describe the patient's condition (optional)"
                      value={form.condition}
                      onChange={(event) => updateField("condition", event.target.value)}
                    />
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Optional</span>
                      <span className="text-xs text-muted-foreground">{form.condition.length}/1000</span>
                    </div>
                    {fieldErrors.condition ? <FieldError message={fieldErrors.condition} /> : null}
                  </Field>

                  <Field label="Recovery images">
                    <div className="rounded-[1.2rem] border border-dashed border-primary/24 bg-secondary/40 p-4">
                      <Input
                        type="file"
                        accept="image/*"
                        multiple
                        className="h-11 rounded-[1rem] bg-white px-3"
                        onChange={handleImageSelection}
                      />
                      <p className="mt-2 text-xs text-muted-foreground">Optional · up to 4 images, 5 MB each</p>
                      {attachedImages.length ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {attachedImages.map((file) => (
                            <span
                              key={`${file.name}-${file.size}`}
                              className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#4e476e]"
                            >
                              {file.name}
                            </span>
                          ))}
                        </div>
                      ) : null}
                      {fieldErrors.images ? <FieldError message={fieldErrors.images} /> : null}
                    </div>
                  </Field>
                </>
              ) : null}

              {effectiveStep === 1 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Patient location">
                    <Input
                      aria-invalid={fieldErrors.location ? "true" : "false"}
                      className="h-11 rounded-[1rem] bg-background px-3"
                      placeholder="Full home address"
                      value={form.location}
                      onChange={(event) => updateField("location", event.target.value)}
                    />
                    {fieldErrors.location ? <FieldError message={fieldErrors.location} /> : null}
                  </Field>
                  <Field label="Preferred visit window">
                    <Input
                      aria-invalid={fieldErrors.visitWindow ? "true" : "false"}
                      className="h-11 rounded-[1rem] bg-background px-3"
                      placeholder="e.g. Apr 20, 10:00 AM"
                      value={form.visitWindow}
                      onChange={(event) => updateField("visitWindow", event.target.value)}
                    />
                    {fieldErrors.visitWindow ? <FieldError message={fieldErrors.visitWindow} /> : null}
                  </Field>
                  <Field label="Expected duration">
                    <Input
                      aria-invalid={fieldErrors.duration ? "true" : "false"}
                      className="h-11 rounded-[1rem] bg-background px-3"
                      placeholder="e.g. 2 hours"
                      value={form.duration}
                      onChange={(event) => updateField("duration", event.target.value)}
                    />
                    {fieldErrors.duration ? <FieldError message={fieldErrors.duration} /> : null}
                  </Field>
                  <Field label="Budget offer">
                    <Input
                      aria-invalid={fieldErrors.budget ? "true" : "false"}
                      className="h-11 rounded-[1rem] bg-background px-3"
                      placeholder="e.g. 3000"
                      value={form.budget}
                      onChange={(event) => updateField("budget", event.target.value)}
                    />
                    {fieldErrors.budget ? <FieldError message={fieldErrors.budget} /> : null}
                  </Field>
                </div>
              ) : null}

              {effectiveStep === 2 ? (
                <>

                  {submitError ? <FieldError message={submitError} /> : null}

                  <div className="overflow-hidden rounded-[1.2rem] border border-border">
                    {([
                      { label: "Care type", value: activeRequest?.careType || form.careType },
                      { label: "Location", value: activeRequest?.location || form.location },
                      { label: "Visit window", value: activeRequest?.visitWindow || form.visitWindow },
                      { label: "Duration", value: activeRequest?.duration || form.duration },
                      { label: "Budget offer", value: activeRequest?.budget || form.budget },
                    ] as { label: string; value: string }[]).map(({ label, value }, i) => (
                      <div key={label} className={cn("flex items-center justify-between px-4 py-3", i > 0 && "border-t border-border")}>
                        <span className="text-sm text-muted-foreground">{label}</span>
                        <span className="text-sm font-semibold">{value || "—"}</span>
                      </div>
                    ))}
                  </div>

                  {(form.condition || activeRequest?.condition) && (
                    <div className="rounded-[1.2rem] border border-border px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Condition</p>
                      <p className="mt-1 text-sm text-foreground">{activeRequest?.condition || form.condition}</p>
                    </div>
                  )}

                  <Field label="Notes for care team">
                    <Textarea
                      aria-invalid={fieldErrors.note ? "true" : "false"}
                      className={cn(
                        "min-h-20 rounded-[1rem] bg-background px-3 py-3",
                        fieldErrors.note && "border-destructive ring-3 ring-destructive/20",
                      )}
                      placeholder="Any additional notes (optional)"
                      value={form.note}
                      onChange={(event) => updateField("note", event.target.value)}
                      disabled={hasOngoingRequest}
                    />
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Optional</span>
                      <span className="text-xs text-muted-foreground">{form.note.length}/600</span>
                    </div>
                    {fieldErrors.note ? <FieldError message={fieldErrors.note} /> : null}
                  </Field>
                </>
              ) : null}
            </div>

            <div className="flex gap-3 pt-1">
              {effectiveStep > 0 ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="h-12 rounded-[1rem] px-6 text-sm font-semibold text-foreground shadow-none hover:bg-secondary/80"
                  onClick={goBack}
                  disabled={hasOngoingRequest}
                >
                  Back
                </Button>
              ) : null}
              {effectiveStep < requestSteps.length - 1 ? (
                <Button className="h-12 flex-1 rounded-[1rem] text-sm font-semibold" type="button" onClick={goNext}>
                  Continue
                </Button>
              ) : (
                <Button
                  className="h-12 flex-1 rounded-[1rem] text-sm font-semibold"
                  type="submit"
                  disabled={isSubmitting || hasOngoingRequest}
                >
                  {isSubmitting
                    ? "Submitting..."
                    : hasOngoingRequest
                      ? activeRequest?.status === "submitted"
                        ? "Waiting for approval"
                        : "Request in progress"
                      : "Submit care request"}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function TrackingPageView() {
  const { activeRequest, visits, doctors, refreshCareRequests } = usePatientPortal();

  if (!activeRequest) {
    const completedVisit = visits.find((v) => v.status === "Completed");
    if (completedVisit) {
      const completedDoctor = doctors.find((item) => item.id === completedVisit.doctorId) ?? doctors[0];
      return <CompletedVisitView visit={completedVisit} doctor={completedDoctor} />;
    }
    return (
      <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_90px_-52px_rgba(89,73,181,0.55)]">
        <CardContent className="px-6 py-10">
          <EmptyState
            title="Tracking will appear here"
            description="Once your request is approved and assigned, this page will show live progress and ETA."
            href="/request"
            cta="Create request"
          />
        </CardContent>
      </Card>
    );
  }

  const doctor = doctors.find((item) => item.id === activeRequest.doctorId) ?? doctors[0];
  const doctorName = activeRequest.doctorName || doctor.name;
  const googleMapSrc = `https://www.google.com/maps?q=${encodeURIComponent(activeRequest.location)}&output=embed`;
  const completedSteps = statusOrder.indexOf(activeRequest.status);
  const isPreDispatch = activeRequest.status === "submitted" || activeRequest.status === "approved";
  const isLiveMovement =
    activeRequest.status === "on_the_way" || activeRequest.status === "arrived" || activeRequest.status === "in_service";
  const liveLabel =
    isLiveMovement ? "Live" : isPreDispatch ? "Review" : "Standby";

  const progressPct = Math.round(((completedSteps + 1) / statusOrder.length) * 100);

  return (
    <div className="space-y-4">
      {/* Hero card: header + map + progress strip */}
      <Card className="overflow-hidden rounded-[2rem] border-border/60 bg-white py-0 shadow-[0_24px_80px_-40px_rgba(89,73,181,0.30)]">
        <CardContent className="p-0">
          {/* Header */}
          <div className="px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="relative flex size-2 shrink-0">
                    <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-70", isLiveMovement ? "bg-emerald-400" : "bg-primary/50")} />
                    <span className={cn("relative inline-flex size-2 rounded-full", isLiveMovement ? "bg-emerald-500" : "bg-primary")} />
                  </span>
                  <span className={cn("text-[0.7rem] font-bold uppercase tracking-[0.2em]", isLiveMovement ? "text-emerald-600" : "text-primary/70")}>
                    {liveLabel}
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-semibold text-[#342d55] sm:text-[1.85rem]">
                  {statusLabels[activeRequest.status]}
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Clock3 className="size-3.5 text-primary/50" />
                    {isPreDispatch ? "ETA pending" : `${activeRequest.etaMinutes} min`}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <WalletCards className="size-3.5 text-primary/50" />
                    {activeRequest.budget}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarClock className="size-3.5 text-primary/50" />
                    {activeRequest.visitWindow || "Window pending"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => void refreshCareRequests()}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/8 text-primary transition-colors hover:bg-primary/15 active:scale-95"
                aria-label="Refresh status"
              >
                <RefreshCw className="size-4" />
              </button>
            </div>
          </div>

          {/* Map */}
          <div className="relative h-[400px] sm:h-[460px]">
            <iframe
              title="Live tracking map"
              src={googleMapSrc}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          {/* Progress strip */}
          <div className="border-t border-border/50 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-1">
              {statusOrder.map((step, index) => {
                const done = index <= completedSteps;
                const current = step === activeRequest.status;
                return (
                  <div
                    key={step}
                    className={cn(
                      "h-1.5 flex-1 rounded-full transition-all duration-500",
                      current ? "bg-primary" : done ? "bg-primary/35" : "bg-border",
                    )}
                  />
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-xs text-muted-foreground">{statusLabels[statusOrder[0]]}</p>
              <p className="text-xs font-semibold text-primary">{progressPct}%</p>
              <p className="text-xs text-muted-foreground">{statusLabels[statusOrder[statusOrder.length - 1]]}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bottom row: timeline + care team */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="rounded-[1.8rem] border-border/60 bg-white shadow-[0_16px_60px_-36px_rgba(89,73,181,0.35)]">
          <CardContent className="px-5 py-5 sm:px-6 sm:py-6">
            <div className="space-y-0">
              {statusOrder.map((step, index) => {
                const done = index <= completedSteps;
                const current = step === activeRequest.status;
                const isLast = index === statusOrder.length - 1;
                return (
                  <div key={step} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className={cn(
                        "relative flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-300",
                        done ? "bg-primary text-white" : "bg-secondary text-muted-foreground",
                      )}>
                        {current && (
                          <span className="absolute inset-0 animate-ping rounded-full bg-primary/25" />
                        )}
                        {done ? <CheckCheck className="size-3.5" /> : index + 1}
                      </div>
                      {!isLast && (
                        <div className={cn("my-1 h-6 w-px transition-colors duration-500", done ? "bg-primary/30" : "bg-border")} />
                      )}
                    </div>
                    <p className={cn(
                      "pt-1 text-sm font-medium leading-none",
                      current ? "text-primary" : done ? "text-foreground" : "text-muted-foreground/70",
                    )}>
                      {statusLabels[step]}
                    </p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[1.8rem] border-border/60 bg-white shadow-[0_16px_60px_-36px_rgba(89,73,181,0.35)]">
          <CardContent className="space-y-3 px-5 py-5 sm:px-6 sm:py-6">
            <TrackingMemberCard
              label="Doctor"
              value={doctorName}
              waiting={doctorName.toLowerCase().includes("awaiting")}
              icon={Stethoscope}
            />
            <TrackingMemberCard
              label="Helper"
              value={activeRequest.helperName}
              waiting={activeRequest.helperName.toLowerCase().includes("awaiting")}
              icon={Activity}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function DoctorPageView() {
  const { doctors, selectedDoctorId, chooseDoctor } = usePatientPortal();
  const selectedDoctor = doctors.find((doctor) => doctor.id === selectedDoctorId) ?? doctors[0];

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_90px_-52px_rgba(89,73,181,0.55)]">
        <CardHeader className="px-6 pt-6">
          <Badge className="w-fit bg-primary/12 text-primary hover:bg-primary/12">Assigned care team</Badge>
          <CardTitle className="mt-3 text-3xl font-semibold">{selectedDoctor.name}</CardTitle>
          <p className="text-sm text-muted-foreground">{selectedDoctor.role}</p>
        </CardHeader>
        <CardContent className="space-y-5 px-6 pb-6">
          <div className="rounded-[1.8rem] bg-[radial-gradient(circle_at_top_left,#7b67ed_0%,#6d58e4_52%,#5d48d3_100%)] p-5 text-white">
            <div className="flex items-center gap-4">
              <Avatar tint={selectedDoctor.tint} large />
              <div>
                <p className="text-xl font-semibold">{selectedDoctor.specialty}</p>
                <p className="mt-1 text-sm text-white/75">Next available: {selectedDoctor.nextSlot}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-500">
            <Star className="size-4 fill-current" />
            {selectedDoctor.rating.toFixed(1)} ({selectedDoctor.reviews} reviews)
          </div>
          <p className="text-sm leading-7 text-muted-foreground">{selectedDoctor.about}</p>
          <InfoTile icon={MapPin} label="Location" value={selectedDoctor.location} />
          <InfoTile icon={WalletCards} label="Consultation fee" value={selectedDoctor.fee} />
          <Link
            href="/request"
            className="inline-flex w-full items-center justify-center gap-2 rounded-[1rem] bg-primary px-4 py-3 text-sm font-semibold text-white shadow-[0_22px_44px_-24px_rgba(89,73,181,0.82)]"
          >
            Request this doctor
            <ArrowRight className="size-4" />
          </Link>
        </CardContent>
      </Card>

      <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_90px_-52px_rgba(89,73,181,0.55)]">
        <CardHeader className="px-6 pt-6">
          <CardTitle className="text-3xl font-semibold">Browse the care team</CardTitle>
          <p className="text-sm leading-6 text-muted-foreground">
            Review the available doctors in a clear website flow before continuing with a care request.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 px-6 pb-6 md:grid-cols-2">
          {doctors.map((doctor) => (
            <button
              key={doctor.id}
              type="button"
              onClick={() => chooseDoctor(doctor.id)}
              className={cn(
                "rounded-[1.5rem] border p-5 text-left transition-all",
                doctor.id === selectedDoctorId
                  ? "border-primary bg-primary/8 shadow-[0_20px_46px_-30px_rgba(89,73,181,0.72)]"
                  : "border-border bg-background hover:border-primary/35",
              )}
            >
              <div className="flex items-center gap-4">
                <Avatar tint={doctor.tint} />
                <div>
                  <p className="text-lg font-semibold">{doctor.name}</p>
                  <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="font-semibold text-primary">{doctor.fee}</span>
                <span className="flex items-center gap-1 text-amber-500">
                  <Star className="size-4 fill-current" />
                  {doctor.rating.toFixed(1)}
                </span>
              </div>
            </button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function SchedulePageView() {
  const { visits, doctors, rescheduleVisit, cancelVisit } = usePatientPortal();
  const [activeFilter, setActiveFilter] = useState<"Upcoming" | "Completed" | "Canceled">("Upcoming");
  const filteredVisits = visits.filter((visit) => visit.status === activeFilter);

  return (
    <div className="space-y-6">
      <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_90px_-52px_rgba(89,73,181,0.55)]">
        <CardHeader className="px-6 pt-6">
          <Badge className="w-fit bg-primary/12 text-primary hover:bg-primary/12">Visit management</Badge>
          <CardTitle className="mt-3 text-3xl font-semibold">Request History</CardTitle>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <div className="grid gap-2 rounded-[1.2rem] bg-secondary p-1 md:w-fit md:grid-cols-3">
            {(["Upcoming", "Completed", "Canceled"] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={cn(
                  "rounded-[1rem] px-5 py-2.5 text-sm font-medium transition-all",
                  filter === activeFilter ? "bg-primary text-white" : "text-muted-foreground",
                )}
              >
                {filter}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {filteredVisits.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {filteredVisits.map((visit) => {
            const doctor = doctors.find((item) => item.id === visit.doctorId) ?? doctors[0];
            return (
              <VisitCard
                key={visit.id}
                visit={visit}
                doctor={doctor}
                onCancel={() => cancelVisit(visit.id)}
                onReschedule={() => rescheduleVisit(visit.id)}
              />
            );
          })}
        </div>
      ) : (
        <Card className="rounded-[1.8rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardContent className="px-6 py-10">
            <p className="text-center text-sm text-muted-foreground">No visits in the {activeFilter.toLowerCase()} list yet.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function SettingsPageView() {
  const { authUser, isAuthenticated, openAuthModal, signOut } = usePatientPortal();
  const isHydrated = useHydrated();

  if (!isHydrated || !isAuthenticated || !authUser) {
    return (
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_90px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-6 pt-6">
            <Badge className="w-fit bg-primary/12 text-primary hover:bg-primary/12">Account required</Badge>
            <CardTitle className="mt-3 text-3xl font-semibold">Sign in to open your settings</CardTitle>
            <p className="text-sm leading-6 text-muted-foreground">
              Your patient account keeps contact details and future request history in one secure place.
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 px-6 pb-6 sm:flex-row">
            <Button className="h-12 rounded-[1rem] px-5 text-sm font-semibold" onClick={() => openAuthModal("sign_in")}>
              Sign in
            </Button>
            <Button
              variant="secondary"
              className="h-12 rounded-[1rem] bg-secondary px-5 text-sm font-semibold text-foreground shadow-none hover:bg-secondary/80"
              onClick={() => openAuthModal("sign_up")}
            >
              Create account
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-white/70 bg-[linear-gradient(160deg,#7b67ed_0%,#6d58e4_52%,#5d48d3_100%)] py-0 text-white shadow-[0_30px_80px_-36px_rgba(89,73,181,0.92)]">
          <CardContent className="px-6 py-6">
            <Badge className="bg-white/18 text-white hover:bg-white/18">Patient profile</Badge>
            <h2 className="mt-4 text-3xl font-semibold">Account settings stay available after sign in.</h2>
            <p className="mt-4 text-sm leading-7 text-white/78">
              Use your account to review personal details, prepare future requests, and keep support communication in one
              place.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_90px_-52px_rgba(89,73,181,0.55)]">
        <CardHeader className="px-6 pt-6">
          <Badge className="w-fit bg-primary/12 text-primary hover:bg-primary/12">Patient settings</Badge>
          <CardTitle className="mt-3 text-3xl font-semibold">Manage your account details</CardTitle>
          <p className="text-sm leading-6 text-muted-foreground">
            Keep your primary contact information ready before you submit or manage post-surgery care requests.
          </p>
        </CardHeader>
        <CardContent className="space-y-4 px-6 pb-6">
          <div className="rounded-[1.6rem] bg-[linear-gradient(160deg,#7b67ed_0%,#6d58e4_52%,#5d48d3_100%)] p-5 text-white shadow-[0_28px_56px_-30px_rgba(89,73,181,0.85)]">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-white/18 text-white">
                <Settings className="size-5" />
              </div>
              <div>
                <p className="text-lg font-semibold">{authUser.fullName}</p>
                <p className="text-sm text-white/76">Primary patient account</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <InfoTile icon={Phone} label="Phone number" value={authUser.phone} />
            <InfoTile icon={Mail} label="Email address" value={authUser.email || "Not added yet"} />
          </div>

          <div className="rounded-[1.4rem] bg-secondary p-5">
            <div className="flex items-start gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-white text-primary">
                <Bell className="size-4" />
              </div>
              <div>
                <p className="font-semibold">Notification preference</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Keep approval, assignment, and visit reminders turned on so you never miss an important recovery update.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-2xl font-semibold">Security and support</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-6 pb-6">
            <div className="flex items-start gap-3 rounded-[1.2rem] bg-secondary p-4">
              <div className="flex size-10 items-center justify-center rounded-full bg-white text-primary">
                <ShieldCheck className="size-4" />
              </div>
              <div>
                <p className="font-semibold">Protected request access</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Signing in keeps your request history and patient details linked to the same account.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-[1.2rem] bg-secondary p-4">
              <div className="flex size-10 items-center justify-center rounded-full bg-white text-primary">
                <Settings className="size-4" />
              </div>
              <div>
                <p className="font-semibold">Need profile changes?</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  For now, this demo keeps settings simple while the backend account service is being connected.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardContent className="space-y-4 px-6 py-6">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-rose-100 text-rose-500">
                <LogOut className="size-5" />
              </div>
              <div>
                <p className="font-semibold">Sign out of this device</p>
                <p className="text-sm text-muted-foreground">You can log back in any time with your patient account.</p>
              </div>
            </div>
            <Button
              variant="secondary"
              className="h-12 w-full rounded-[1rem] bg-secondary text-sm font-semibold text-foreground shadow-none hover:bg-secondary/80"
              onClick={signOut}
            >
              <LogOut className="mr-2 size-4" />
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SlideMetric({ value }: { value: string }) {
  return (
    <div className="rounded-full bg-white/14 px-4 py-2 text-sm font-medium text-white/92 backdrop-blur">
      {value}
    </div>
  );
}

function QuickActionCard({
  href,
  title,
  description,
  icon: Icon,
  featured = false,
}: {
  href: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  featured?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-[1.8rem] border p-6 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)] transition-all hover:-translate-y-0.5",
        featured
          ? "border-white/70 bg-white/92"
          : "border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.94)_0%,rgba(247,245,254,0.92)_100%)]",
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
        <Icon className="size-5" />
      </div>
      <p className="mt-5 text-2xl font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
    </Link>
  );
}

function HomeHeroVisual({
  slide,
  activeRequestEta,
}: {
  slide: (typeof homeSlides)[number];
  activeRequestEta: number;
}) {
  return (
    <div className="relative min-h-[320px] overflow-hidden rounded-[1.9rem] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.2)_0%,rgba(255,255,255,0.03)_38%,transparent_39%),linear-gradient(160deg,rgba(255,255,255,0.12)_0%,rgba(255,255,255,0.04)_100%)] p-5">
      <div className="absolute -left-10 top-8 size-36 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute bottom-2 right-0 size-44 rounded-full bg-fuchsia-300/20 blur-3xl" />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="rounded-[1.2rem] bg-white/18 px-4 py-3 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.22em] text-white/65">Current ETA</p>
            <p className="mt-2 text-2xl font-semibold">{activeRequestEta} min</p>
          </div>
          <div className="flex size-14 items-center justify-center rounded-2xl bg-white/18 backdrop-blur">
            <ShieldCheck className="size-7 text-white" />
          </div>
        </div>

        <div className="mx-auto mt-8 flex w-full max-w-[280px] flex-col gap-3">
          <div className="rounded-[1.4rem] bg-white px-4 py-4 text-foreground shadow-[0_24px_50px_-28px_rgba(43,27,118,0.65)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{slide.panelTitle}</p>
                <p className="mt-1 text-xs text-muted-foreground">Organized from the first screen</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-full bg-primary/12 text-primary">
                <Sparkles className="size-5" />
              </div>
            </div>
          </div>

          {slide.panelItems.map((item, index) => (
            <div
              key={item}
              className={cn(
                "flex items-center gap-3 rounded-[1.2rem] px-4 py-3 text-sm shadow-[0_20px_40px_-28px_rgba(43,27,118,0.55)]",
                index === 0 ? "bg-white text-foreground" : "bg-white/16 text-white backdrop-blur",
              )}
            >
              <div
                className={cn(
                  "flex size-8 items-center justify-center rounded-full",
                  index === 0 ? "bg-primary/12 text-primary" : "bg-white/18 text-white",
                )}
              >
                {index === 0 ? <Plus className="size-4" /> : index === 1 ? <ShieldCheck className="size-4" /> : <Activity className="size-4" />}
              </div>
              <span className="font-medium">{item}</span>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-[1.2rem] bg-white/14 px-4 py-3 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.22em] text-white/65">At home</p>
            <p className="mt-2 text-sm font-semibold text-white">Comfortable recovery support</p>
          </div>
          <div className="rounded-[1.2rem] bg-white/14 px-4 py-3 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.22em] text-white/65">Control</p>
            <p className="mt-2 text-sm font-semibold text-white">Fast request and tracking access</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SupportAreaCard({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-[1.5rem] bg-background p-5 shadow-[0_18px_38px_-28px_rgba(89,73,181,0.48)]">
      <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
        <Icon className="size-5" />
      </div>
      <p className="mt-4 text-lg font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}

function JourneyStepCard({
  index,
  title,
  description,
  icon: Icon,
}: {
  index: number;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-[1.5rem] bg-background p-5 shadow-[0_18px_38px_-28px_rgba(89,73,181,0.48)]">
      <div className="flex items-center justify-between">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <Icon className="size-5" />
        </div>
        <span className="text-sm font-semibold text-primary">0{index}</span>
      </div>
      <p className="mt-5 text-lg font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}

function Avatar({
  tint,
  large = false,
}: {
  tint: string;
  large?: boolean;
}) {
  return (
    <div className={cn("flex items-center justify-center rounded-full", large ? "size-20" : "size-16", tint)}>
      <div className="flex size-[72%] items-center justify-center rounded-full bg-white text-primary">
        <Stethoscope className={large ? "size-8" : "size-5"} />
      </div>
    </div>
  );
}

function InfoTile({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.2rem] bg-secondary p-4">
      <div className="flex items-start gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-white text-primary">
          <Icon className="size-4" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 font-semibold">{value}</p>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: CareStatus }) {
  return <span className="rounded-full bg-primary/12 px-3 py-1 text-xs font-semibold text-primary">{statusLabels[status]}</span>;
}

function EmptyState({
  title,
  description,
  href,
  cta,
}: {
  title: string;
  description: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="text-center">
      <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary">
        <MessageSquareHeart className="size-5" />
      </div>
      <h2 className="mt-4 text-2xl font-semibold">{title}</h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">{description}</p>
      <Link
        href={href}
        className="mt-6 inline-flex items-center justify-center rounded-[1rem] bg-primary px-4 py-3 text-sm font-semibold text-white"
      >
        {cta}
      </Link>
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
      <span className="text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}

function ProcessStep({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex size-10 items-center justify-center rounded-full bg-primary/12 text-sm font-semibold text-primary">
        {number}
      </div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function stepDescription(step: CareStatus, doctorName: string, helperName: string) {
  if (step === "submitted") {
    return "Your request has been submitted and is waiting for admin approval.";
  }
  if (step === "approved") {
    return "The admin team reviewed the request and approved the care scope.";
  }
  if (step === "assigned") {
    return `${doctorName} and ${helperName} are assigned as your home recovery team.`;
  }
  if (step === "on_the_way") {
    return "The team is traveling to the patient location and sharing live progress.";
  }
  if (step === "arrived") {
    return "The team reached the address and is preparing to start the visit.";
  }
  if (step === "in_service") {
    return "The home visit is in progress with doctor review and helper support.";
  }
  return "The visit is completed and saved in your request history.";
}

function RequestFlowStep({
  index,
  currentStep,
  title,
  description,
}: {
  index: number;
  currentStep: number;
  title: string;
  description: string;
}) {
  const active = index === currentStep;
  const completed = index < currentStep;

  return (
    <div
      className={cn(
        "rounded-[1.4rem] border p-4 transition-all duration-300",
        active
          ? "border-primary bg-[linear-gradient(135deg,rgba(123,103,237,0.18)_0%,rgba(93,72,211,0.10)_100%)] shadow-[0_22px_48px_-24px_rgba(89,73,181,0.70)] scale-[1.03]"
          : completed
            ? "border-primary/30 bg-[linear-gradient(180deg,#fcfbff_0%,#f0ebff_100%)]"
            : "border-white/70 bg-white",
      )}
    >
      <div className="flex items-center gap-3">
        <div className="relative flex-shrink-0">
          {active && (
            <span className="absolute inset-0 rounded-full animate-ping bg-primary/25" />
          )}
          <div
            className={cn(
              "relative flex size-9 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300",
              active ? "bg-primary text-white ring-4 ring-primary/20" :
              completed ? "bg-primary text-white" :
              "bg-secondary text-muted-foreground",
            )}
          >
            {completed ? <CheckCheck className="size-4" /> : `0${index + 1}`}
          </div>
        </div>
        <p className={cn("font-semibold transition-colors duration-300", active ? "text-primary" : "text-[#342d55]")}>{title}</p>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}

function FieldError({ message }: { message: string }) {
  return <p className="text-sm font-medium text-destructive">{message}</p>;
}

function TeamMemberCard({
  name,
  subtitle,
  helper = false,
}: {
  name: string;
  subtitle: string;
  helper?: boolean;
}) {
  return (
    <div className="rounded-[1.4rem] bg-secondary p-4">
      <div className="flex items-center gap-4">
        <div className={cn("flex size-12 items-center justify-center rounded-full", helper ? "bg-cyan-100" : "bg-amber-100")}>
          <Stethoscope className="size-5 text-primary" />
        </div>
        <div>
          <p className="font-semibold">{name}</p>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

function StatPill({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-full bg-white/16 px-4 py-2 text-sm">
      <span className="text-white/70">{label}: </span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}

function TrackingMetricCard({
  label,
  icon: Icon,
  value,
  compact = false,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  compact?: boolean;
}) {
  return (
    <div className="rounded-[1.35rem] border border-white/80 bg-white/72 p-4 shadow-[0_18px_34px_-28px_rgba(109,95,182,0.3)]">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-4" />
        </div>
        <div>
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-primary/50">{label}</p>
          <p className={cn("mt-1 font-semibold text-[#433a63]", compact ? "text-sm leading-6" : "text-lg")}>{value}</p>
        </div>
      </div>
    </div>
  );
}

function TrackingMemberCard({
  label,
  value,
  waiting,
  icon: Icon,
}: {
  label: string;
  value: string;
  waiting?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-[1.35rem] border border-white/80 bg-white/72 p-4 shadow-[0_18px_34px_-28px_rgba(109,95,182,0.3)]">
      <div className="flex items-start gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-primary/50">{label}</p>
          <p className={cn("mt-1 text-sm font-semibold leading-6", waiting ? "text-[#7a7198]" : "text-[#433a63]")}>{value}</p>
        </div>
      </div>
    </div>
  );
}


function getTrackingSummary(status: CareStatus, doctorName: string, helperName: string) {
  if (status === "submitted") {
    return "Admin review pending.";
  }
  if (status === "approved") {
    return "Approved. Team assignment next.";
  }
  if (status === "assigned") {
    return `${doctorName} and ${helperName} assigned.`;
  }
  if (status === "on_the_way") {
    return "Care team is on the way.";
  }
  if (status === "arrived") {
    return "Care team arrived.";
  }
  if (status === "in_service") {
    return "Visit in progress.";
  }
  return "Visit completed.";
}

function VisitCard({
  visit,
  doctor,
  onReschedule,
  onCancel,
}: {
  visit: ScheduledVisit;
  doctor: DoctorProfile;
  onReschedule: () => void;
  onCancel: () => void;
}) {
  return (
    <Card className="rounded-[1.8rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
      <CardContent className="space-y-5 px-6 py-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-lg font-semibold">{visit.title}</p>
            <p className="mt-1 text-xl font-semibold">{visit.doctorName || doctor.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{visit.careType}</p>
          </div>
          <StatusChip category={visit.status} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <InfoTile icon={CalendarClock} label="Date" value={visit.dateLabel} />
          <InfoTile icon={Clock3} label="Time" value={visit.timeLabel} />
          <InfoTile icon={Stethoscope} label="Specialty" value={doctor.specialty} />
          <InfoTile icon={MapPin} label="Helper" value={visit.helperName} />
        </div>

        {visit.status === "Upcoming" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              variant="secondary"
              className="h-11 rounded-[1rem] bg-secondary text-foreground shadow-none hover:bg-secondary/80"
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button className="h-11 rounded-[1rem] text-sm font-semibold" onClick={onReschedule}>
              Reschedule
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function StatusChip({ category }: { category: ScheduledVisit["status"] }) {
  return (
    <span
      className={cn(
        "rounded-full px-3 py-1 text-xs font-semibold",
        category === "Upcoming" && "bg-primary/12 text-primary",
        category === "Completed" && "bg-emerald-100 text-emerald-700",
        category === "Canceled" && "bg-rose-100 text-rose-700",
      )}
    >
      {category}
    </span>
  );
}

function CompletedVisitView({ visit, doctor }: { visit: ScheduledVisit; doctor: DoctorProfile }) {
  const doctorName = visit.doctorName || doctor.name;

  return (
    <div className="space-y-6 animate-in fade-in-0 duration-500">
      <Card className="overflow-hidden rounded-[2rem] border-emerald-200/60 bg-[linear-gradient(160deg,#f0fdf4_0%,#dcfce7_50%,#f0fdf4_100%)] py-0 shadow-[0_30px_80px_-48px_rgba(16,185,129,0.35)]">
        <CardContent className="px-6 py-10 text-center">
          <div className="relative mx-auto w-fit">
            <span className="absolute inset-0 rounded-full animate-ping bg-emerald-400/20" />
            <div className="relative flex size-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCheck className="size-9" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-semibold text-emerald-900">Visit Completed!</h2>
          <p className="mt-2 text-sm leading-6 text-emerald-700/80">
            Your home care visit has been successfully completed. Thank you for using Medi Treat.
          </p>
          <div className="mx-auto mt-7 grid max-w-lg gap-3 sm:grid-cols-3">
            <InfoTile icon={Stethoscope} label="Doctor" value={doctorName} />
            <InfoTile icon={CalendarClock} label="Date" value={visit.dateLabel} />
            <InfoTile icon={Clock3} label="Time" value={visit.timeLabel} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-2xl font-semibold">Rate your experience</CardTitle>
            <p className="text-sm text-muted-foreground">How was your visit with {doctorName}?</p>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <FeedbackSection doctorName={doctorName} />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
            <CardHeader className="px-6 pt-6">
              <CardTitle className="text-2xl font-semibold">What&apos;s next?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-6 pb-6">
              <ProcessStep number="01" title="Review your history" description="Find this and past visits in your request history." />
              <ProcessStep number="02" title="Request again" description="Start a new care request whenever you need follow-up support." />
            </CardContent>
          </Card>

          <Card className="rounded-[1.9rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
            <CardContent className="space-y-3 px-6 py-6">
              <Link
                href="/schedule"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[1rem] bg-primary px-4 py-3 text-sm font-semibold text-white shadow-[0_22px_44px_-24px_rgba(89,73,181,0.82)]"
              >
                View request history
                <MoveRight className="size-4" />
              </Link>
              <Link
                href="/request"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[1rem] bg-secondary px-4 py-3 text-sm font-semibold text-foreground"
              >
                Start new request
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function FeedbackSection({ doctorName }: { doctorName: string }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const ratingLabels = ["", "Poor", "Fair", "Good", "Very good", "Excellent!"];
  const activeRating = hoverRating || rating;

  if (submitted) {
    return (
      <div className="animate-in fade-in-0 zoom-in-95 duration-300 py-6 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCheck className="size-7" />
        </div>
        <h3 className="mt-4 text-xl font-semibold">Thank you for your feedback!</h3>
        <p className="mt-2 text-sm text-muted-foreground">Your review helps us improve home care quality.</p>
        <div className="mt-5 flex justify-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={cn(
                "size-7",
                star <= rating ? "fill-amber-400 text-amber-400" : "fill-muted/20 text-muted-foreground/20",
              )}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold">Your rating</p>
        <div className="mt-3 flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
              className="transition-transform duration-150 hover:scale-110 active:scale-95"
            >
              <Star
                className={cn(
                  "size-9 transition-colors duration-150",
                  activeRating >= star ? "fill-amber-400 text-amber-400" : "fill-muted/30 text-muted-foreground/30",
                )}
              />
            </button>
          ))}
          {activeRating > 0 && (
            <span className="animate-in fade-in-0 duration-150 ml-2 text-sm font-semibold text-amber-600">
              {ratingLabels[activeRating]}
            </span>
          )}
        </div>
      </div>

      <Field label="Share your experience">
        <Textarea
          className="min-h-28 rounded-[1rem] bg-background px-3 py-3"
          placeholder={`How was your visit with ${doctorName}? Tell us about the care quality and anything that stood out...`}
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
        />
        <div className="flex justify-between">
          <span className="text-xs text-muted-foreground">Optional</span>
          <span className="text-xs text-muted-foreground">{feedback.length}/600</span>
        </div>
      </Field>

      <Button
        className="h-12 w-full rounded-[1rem] text-sm font-semibold"
        disabled={rating === 0}
        onClick={() => setSubmitted(true)}
      >
        {rating === 0 ? "Select a rating to continue" : "Submit feedback"}
      </Button>
    </div>
  );
}
