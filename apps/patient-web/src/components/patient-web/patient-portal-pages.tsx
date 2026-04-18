"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCheck,
  ClipboardPlus,
  Clock3,
  LogOut,
  MapPin,
  Mail,
  MessageSquareHeart,
  MoveRight,
  Phone,
  Plus,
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
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_90px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-6 pt-6">
            <Badge className="w-fit bg-primary/12 text-primary hover:bg-primary/12">Authentication required</Badge>
            <CardTitle className="mt-3 text-3xl font-semibold">Sign in before creating a care request</CardTitle>
            <p className="text-sm leading-6 text-muted-foreground">
              We protect patient information and request history by requiring a signed-in account before any request can
              be submitted.
            </p>
          </CardHeader>
          <CardContent className="space-y-4 px-6 pb-6">
            <div className="rounded-[1.4rem] bg-secondary p-5">
              <p className="text-lg font-semibold">Why sign-in is required</p>
              <div className="mt-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex size-9 items-center justify-center rounded-full bg-white text-primary">
                    <ShieldCheck className="size-4" />
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Patient details and medical requests must stay connected to a verified account.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex size-9 items-center justify-center rounded-full bg-white text-primary">
                    <ClipboardPlus className="size-4" />
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Signing in lets you manage future requests, follow visit updates, and keep your records organized.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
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
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-white/70 bg-[linear-gradient(160deg,#7b67ed_0%,#6d58e4_52%,#5d48d3_100%)] py-0 text-white shadow-[0_30px_80px_-36px_rgba(89,73,181,0.92)]">
          <CardContent className="px-6 py-6">
            <Badge className="bg-white/18 text-white hover:bg-white/18">Patient account benefits</Badge>
            <h2 className="mt-4 text-3xl font-semibold">Your request history stays secure and accessible.</h2>
            <p className="mt-4 text-sm leading-7 text-white/78">
              Once you sign in, you can submit a care request, review updates, and return to your request history from
              the same account.
            </p>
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
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <Card className="rounded-[2rem] border-white/70 bg-white/92 shadow-[0_28px_90px_-52px_rgba(89,73,181,0.55)]">
        <CardHeader className="px-6 pt-6">
          <Badge className="w-fit bg-primary/12 text-primary hover:bg-primary/12">
            Step {effectiveStep + 1} of {requestSteps.length}
          </Badge>
          <CardTitle className="mt-3 text-3xl font-semibold">Request care at home</CardTitle>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <div className="mb-6 grid gap-3 md:grid-cols-3">
            {requestSteps.map((step, index) => (
              <RequestFlowStep
                key={step.title}
                index={index}
                currentStep={effectiveStep}
                title={step.title}
                description={step.description}
              />
            ))}
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {effectiveStep === 0 ? (
              <div className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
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
                      <option value="" disabled>
                        Select the requested care type
                      </option>
                      {careTypeOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </Select>
                    {fieldErrors.careType ? <FieldError message={fieldErrors.careType} /> : null}
                  </Field>
                </div>

                <Field label="Patient condition details">
                  <Textarea
                    aria-invalid={fieldErrors.condition ? "true" : "false"}
                    className={cn(
                      "min-h-32 rounded-[1rem] bg-background px-3 py-3",
                      fieldErrors.condition && "border-destructive ring-3 ring-destructive/20",
                    )}
                    placeholder="Condition details"
                    value={form.condition}
                    onChange={(event) => updateField("condition", event.target.value)}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">Optional</span>
                    <span className="text-xs text-muted-foreground">{form.condition.length}/1000</span>
                  </div>
                  {fieldErrors.condition ? <FieldError message={fieldErrors.condition} /> : null}
                </Field>

                <Field label="Add recovery images">
                  <div className="space-y-3 rounded-[1.4rem] border border-dashed border-primary/24 bg-[linear-gradient(180deg,#fcfbff_0%,#f7f2ff_100%)] p-4">
                    <Input
                      type="file"
                      accept="image/*"
                      multiple
                      className="h-11 rounded-[1rem] bg-white px-3"
                      onChange={handleImageSelection}
                    />
                    <p className="text-sm leading-6 text-muted-foreground">
                      Optional: upload up to 4 images such as wound area photos, prescriptions, or discharge papers. Each
                      image must be 5 MB or smaller.
                    </p>
                    {attachedImages.length ? (
                      <div className="flex flex-wrap gap-2">
                        {attachedImages.map((file) => (
                          <span
                            key={`${file.name}-${file.size}`}
                            className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#4e476e] shadow-[0_10px_24px_-18px_rgba(89,73,181,0.35)]"
                          >
                            {file.name}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {fieldErrors.images ? <FieldError message={fieldErrors.images} /> : null}
                  </div>
                </Field>

              </div>
            ) : null}

            {effectiveStep === 1 ? (
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Patient location">
                  <Input
                    aria-invalid={fieldErrors.location ? "true" : "false"}
                    className="h-11 rounded-[1rem] bg-background px-3"
                    placeholder="Patient location"
                    value={form.location}
                    onChange={(event) => updateField("location", event.target.value)}
                  />
                  {fieldErrors.location ? <FieldError message={fieldErrors.location} /> : null}
                </Field>
                <Field label="Preferred visit window">
                  <Input
                    aria-invalid={fieldErrors.visitWindow ? "true" : "false"}
                    className="h-11 rounded-[1rem] bg-background px-3"
                    placeholder="Preferred visit window"
                    value={form.visitWindow}
                    onChange={(event) => updateField("visitWindow", event.target.value)}
                  />
                  {fieldErrors.visitWindow ? <FieldError message={fieldErrors.visitWindow} /> : null}
                </Field>
                <Field label="Expected duration">
                  <Input
                    aria-invalid={fieldErrors.duration ? "true" : "false"}
                    className="h-11 rounded-[1rem] bg-background px-3"
                    placeholder="Expected duration"
                    value={form.duration}
                    onChange={(event) => updateField("duration", event.target.value)}
                  />
                  {fieldErrors.duration ? <FieldError message={fieldErrors.duration} /> : null}
                </Field>
                <Field label="Budget offer">
                  <Input
                    aria-invalid={fieldErrors.budget ? "true" : "false"}
                    className="h-11 rounded-[1rem] bg-background px-3"
                    placeholder="Budget offer"
                    value={form.budget}
                    onChange={(event) => updateField("budget", event.target.value)}
                  />
                  {fieldErrors.budget ? <FieldError message={fieldErrors.budget} /> : null}
                </Field>
              </div>
            ) : null}

            {effectiveStep === 2 ? (
              <div className="space-y-5">
                {hasOngoingRequest ? (
                  <div className="rounded-[1.4rem] border border-primary/18 bg-[linear-gradient(180deg,#fcfbff_0%,#f4efff_100%)] p-5 shadow-[0_18px_38px_-28px_rgba(89,73,181,0.38)]">
                    <p className="text-lg font-semibold text-[#342d55]">Current request status</p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {activeRequest?.note ||
                        "Your current request is active. Status changes from admin and the care team will update this process automatically."}
                    </p>
                  </div>
                ) : null}

                {submitError ? <FieldError message={submitError} /> : null}

                <Field label="Notes for the care team">
                  <Textarea
                    aria-invalid={fieldErrors.note ? "true" : "false"}
                    className={cn(
                      "min-h-24 rounded-[1rem] bg-background px-3 py-3",
                      fieldErrors.note && "border-destructive ring-3 ring-destructive/20",
                    )}
                    placeholder="Additional notes"
                    value={form.note}
                    onChange={(event) => updateField("note", event.target.value)}
                    disabled={hasOngoingRequest}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">Optional</span>
                    <span className="text-xs text-muted-foreground">{form.note.length}/600</span>
                  </div>
                  {fieldErrors.note ? <FieldError message={fieldErrors.note} /> : null}
                </Field>

                <div className="rounded-[1.5rem] bg-[linear-gradient(180deg,#fcfbff_0%,#f6f1ff_100%)] p-5 shadow-[0_18px_38px_-28px_rgba(89,73,181,0.38)]">
                  <p className="text-lg font-semibold text-[#342d55]">Request summary</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <InfoTile icon={ClipboardPlus} label="Care type" value={activeRequest?.careType || form.careType || "Not provided"} />
                    <InfoTile icon={MapPin} label="Location" value={activeRequest?.location || form.location || "Not provided"} />
                    <InfoTile icon={CalendarClock} label="Visit window" value={activeRequest?.visitWindow || form.visitWindow || "Not provided"} />
                    <InfoTile icon={Clock3} label="Duration" value={activeRequest?.duration || form.duration || "Not provided"} />
                    <InfoTile icon={WalletCards} label="Budget offer" value={activeRequest?.budget || form.budget || "Not provided"} />
                  </div>
                  <div className="mt-4 rounded-[1.2rem] bg-white p-4">
                    <p className="text-sm font-semibold text-[#342d55]">Condition summary</p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {activeRequest?.condition || form.condition || "No condition details were added."}
                    </p>
                  </div>
                  <div className="mt-4 rounded-[1.2rem] bg-white p-4">
                    <p className="text-sm font-semibold text-[#342d55]">Attached images</p>
                    {attachedImages.length ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {attachedImages.map((file) => (
                          <span
                            key={`${file.name}-${file.size}`}
                            className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-[#4e476e]"
                          >
                            {file.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">No images were added.</p>
                    )}
                  </div>
                  <div className="mt-4 rounded-[1.2rem] bg-white p-4">
                    <p className="text-sm font-semibold text-[#342d55]">Additional notes</p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {activeRequest?.note || form.note || "No additional notes were added for the care team."}
                    </p>
                  </div>
                  <div className="mt-4 rounded-[1.2rem] bg-white p-4">
                    <p className="text-sm font-semibold text-[#342d55]">Admin assignment</p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      Once you submit, admin will review the case, finalize the visit amount, and assign one doctor plus
                      one helper.
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row">
              {effectiveStep > 0 ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="h-12 rounded-[1rem] bg-secondary px-5 text-sm font-semibold text-foreground shadow-none hover:bg-secondary/80"
                  onClick={goBack}
                  disabled={hasOngoingRequest}
                >
                  Back
                </Button>
              ) : null}
              {effectiveStep < requestSteps.length - 1 ? (
                <Button
                  className="h-12 rounded-[1rem] px-5 text-sm font-semibold"
                  type="button"
                  onClick={goNext}
                >
                  Next step
                </Button>
              ) : (
                <Button
                  className="h-12 rounded-[1rem] px-5 text-sm font-semibold"
                  type="submit"
                  disabled={isSubmitting || hasOngoingRequest}
                >
                  {isSubmitting
                    ? "Submitting..."
                    : hasOngoingRequest
                      ? activeRequest?.status === "submitted"
                        ? "Waiting for admin approval"
                        : "Current request in progress"
                      : "Submit care request"}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="rounded-[2rem] border-white/70 bg-[linear-gradient(160deg,#7b67ed_0%,#6d58e4_52%,#5d48d3_100%)] py-0 text-white shadow-[0_30px_80px_-36px_rgba(89,73,181,0.92)]">
          <CardContent className="px-6 py-6">
            <Badge className="bg-white/18 text-white hover:bg-white/18">Admin-led assignment</Badge>
            <p className="mt-4 text-2xl font-semibold">The care team is assigned after review.</p>
            <p className="mt-4 text-sm leading-7 text-white/78">
              Patients only need to submit the recovery request. Admin checks the case details, approves pricing, and
              then assigns the most suitable doctor together with one helper.
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-[1.8rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-2xl font-semibold">What happens next</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-6 pb-6">
            <ProcessStep number="01" title="Admin review" description="Operations checks care type, budget, and case note." />
            <ProcessStep number="02" title="Price approval" description="The final visit price is confirmed before assignment." />
            <ProcessStep
              number="03"
              title="Doctor + helper assigned"
              description="Your tracking page activates as soon as the team accepts."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function TrackingPageView() {
  const { activeRequest, doctors, refreshCareRequests } = usePatientPortal();

  if (!activeRequest) {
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
  const journeySummary = getTrackingSummary(activeRequest.status, doctorName, activeRequest.helperName);

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-[2rem] border-[rgba(203,190,244,0.75)] bg-[linear-gradient(180deg,#f7f2ff_0%,#efe8ff_100%)] py-0 text-[#433a63] shadow-[0_30px_80px_-48px_rgba(124,104,198,0.4)]">
        <CardContent className="p-0">
          <div className="border-b border-[rgba(203,190,244,0.6)] px-6 py-6 sm:px-7">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge className="border border-primary/10 bg-white/80 text-primary shadow-none hover:bg-white/80">Live tracking</Badge>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset",
                      isLiveMovement
                        ? "bg-emerald-100 text-emerald-700 ring-emerald-200"
                        : "bg-white/80 text-[#655b86] ring-[rgba(161,145,214,0.28)]",
                    )}
                  >
                    {liveLabel}
                  </span>
                </div>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-[2.35rem]">{statusLabels[activeRequest.status]}</h2>
                <p className="mt-2 text-sm text-[#6c628b]">{journeySummary}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 xl:min-w-[520px]">
                <TrackingMetricCard
                  label="ETA"
                  icon={Clock3}
                  value={activeRequest.status === "submitted" || activeRequest.status === "approved" ? "Pending" : `${activeRequest.etaMinutes} min`}
                />
                <TrackingMetricCard label="Budget" icon={WalletCards} value={activeRequest.budget} />
                <TrackingMetricCard label="Window" icon={CalendarClock} value={activeRequest.visitWindow || "Pending"} compact />
              </div>
            </div>
          </div>

          <div className="relative min-h-[560px] overflow-hidden">
            <iframe
              title="Live tracking map"
              src={googleMapSrc}
              className="absolute inset-0 z-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(247,242,255,0.08)_0%,rgba(247,242,255,0)_40%,rgba(91,78,148,0.18)_100%)]" />
            <div className="absolute left-5 right-5 top-5 z-20 rounded-[1.4rem] border border-white/85 bg-white/84 px-4 py-3 shadow-[0_18px_44px_-28px_rgba(74,61,130,0.32)] backdrop-blur-xl sm:left-6 sm:right-auto sm:min-w-[320px]">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-primary/50">Destination</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-[#433a63]">{activeRequest.location}</p>
                <div className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{liveLabel}</div>
              </div>
            </div>
            <div className="absolute bottom-5 left-5 right-5 z-20 rounded-[1.6rem] border border-white/85 bg-white/92 p-4 text-[#3f395b] shadow-[0_22px_50px_-26px_rgba(26,19,58,0.28)] backdrop-blur sm:bottom-6 sm:left-6 sm:right-6">
              <div className="grid gap-3 md:grid-cols-[1.3fr_0.7fr_0.7fr]">
                <MapSignalCard title="Current stop" value={activeRequest.location} />
                <MapSignalCard title="Map" value={isLiveMovement ? "Live route" : "Standby"} />
                <MapSignalCard title="Team" value={isPreDispatch ? "Pending" : "Active"} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card className="rounded-[1.8rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
          <CardHeader className="px-6 pt-6">
            <CardTitle className="text-2xl font-semibold">Step process</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-6 pb-6">
            {statusOrder.map((step, index) => {
              const done = index <= completedSteps;
              const current = step === activeRequest.status;
              return (
                <div key={step} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        "flex size-10 items-center justify-center rounded-full border text-sm font-semibold",
                        done ? "border-primary bg-primary text-white" : "border-border bg-secondary text-muted-foreground",
                      )}
                    >
                      {done ? <CheckCheck className="size-4" /> : index + 1}
                    </div>
                    {index < statusOrder.length - 1 ? (
                      <div className={cn("mt-2 h-12 w-px", done ? "bg-primary/35" : "bg-border")} />
                    ) : null}
                  </div>
                  <div className="pt-1">
                    <p className={cn("font-semibold", current ? "text-primary" : "text-foreground")}>{statusLabels[step]}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{stepDescription(step, doctorName, activeRequest.helperName)}</p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="rounded-[1.8rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
            <CardHeader className="px-6 pt-6">
              <CardTitle className="text-2xl font-semibold">Care team</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-6 pb-6">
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

          <Card className="rounded-[1.8rem] border-white/70 bg-white/92 shadow-[0_24px_80px_-52px_rgba(89,73,181,0.55)]">
            <CardContent className="space-y-4 px-6 py-6">
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary/12 text-primary">
                  <Activity className="size-5" />
                </div>
                <div>
                  <p className="font-semibold">Refresh live status</p>
                  <p className="text-sm text-muted-foreground">Get the latest update.</p>
                </div>
              </div>
              <Button className="h-12 w-full rounded-[1rem] text-sm font-semibold" onClick={() => void refreshCareRequests()}>
                Refresh status
              </Button>
            </CardContent>
          </Card>
        </div>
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
        "rounded-[1.4rem] border p-4 transition-all",
        active
          ? "border-primary bg-primary/8 shadow-[0_18px_40px_-28px_rgba(89,73,181,0.55)]"
          : completed
            ? "border-primary/18 bg-[linear-gradient(180deg,#fcfbff_0%,#f6f1ff_100%)]"
            : "border-white/70 bg-white",
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex size-9 items-center justify-center rounded-full text-sm font-semibold",
            active || completed ? "bg-primary text-white" : "bg-secondary text-muted-foreground",
          )}
        >
          0{index + 1}
        </div>
        <p className="font-semibold text-[#342d55]">{title}</p>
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

function MapSignalCard({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.1rem] bg-secondary/80 p-3">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-primary/60">{title}</p>
      <p className="mt-1 text-sm font-medium leading-6 text-[#3f395b]">{value}</p>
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
