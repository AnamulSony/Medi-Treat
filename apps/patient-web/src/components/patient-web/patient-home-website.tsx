"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  ClipboardPlus,
  Clock,
  HeartPulse,
  LogIn,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Pill,
  ShieldCheck,
  Star,
  Stethoscope,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { apiRequest, type ApiHomepageMedia } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ActiveRequestFloatingCard } from "./active-request-floating-card";
import { AccountMenu } from "./account-menu";
import { useHydrated, usePatientPortal } from "./patient-portal-provider";

// ─── Static data ─────────────────────────────────────────────────────────────

type HeroMediaItem = {
  type: "image" | "video";
  src: string;
  poster: string | null;
  title: string;
  subtitle: string;
  chip: string;
};

type CareServiceItem = {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  image: string;
  large: boolean;
};

type TrustVisualItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  image: string;
};

const defaultHeroMediaItems: HeroMediaItem[] = [
  {
    type: "video",
    src: "https://assets.mixkit.co/videos/4834/4834-720.mp4",
    poster: "https://assets.mixkit.co/videos/4834/4834-thumb-720-0.jpg",
    title: "Clinical follow-up with confidence",
    subtitle: "Professional post-operative guidance delivered with compassion and care",
    chip: "Clinical support",
  },
  {
    type: "image",
    src: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80",
    poster: null,
    title: "Recovery support in the comfort of home",
    subtitle: "Structured care pathways designed for a smooth recovery after discharge",
    chip: "Post-operative care",
  },
  {
    type: "image",
    src: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80",
    poster: null,
    title: "Ongoing monitoring with medical clarity",
    subtitle: "Timely check-ins that help patients and families feel supported",
    chip: "Home monitoring",
  },
] as const;

const siteStats = [
  { value: "250+", label: "Qualified Professionals", icon: Users },
  { value: "1,200+", label: "Home Visits Completed", icon: HeartPulse },
  { value: "95.8%", label: "Patient Satisfaction", icon: Star },
  { value: "< 4 hr", label: "Average Response Time", icon: Clock },
] as const;

const defaultCareServices: CareServiceItem[] = [
  {
    id: "post-operative-home-visits",
    title: "Post-operative home visits",
    description:
      "Comprehensive in-home follow-up care for patients recovering after surgery and hospital discharge.",
    icon: HeartPulse,
    image:
      "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1200&q=80",
    large: true,
  },
  {
    id: "wound-dressing-care",
    title: "Wound & dressing care",
    description: "Professional wound observation, dressing support, and follow-up treatment at home.",
    icon: ShieldCheck,
    image:
      "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1200&q=80",
    large: false,
  },
  {
    id: "mobility-assistance",
    title: "Mobility assistance",
    description: "Safe movement support and guided mobility exercises during the recovery period.",
    icon: Activity,
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80",
    large: false,
  },
  {
    id: "vital-sign-monitoring",
    title: "Vital sign monitoring",
    description: "Routine condition checks during structured recovery and follow-up home visits.",
    icon: Stethoscope,
    image:
      "https://images.unsplash.com/photo-1580281657527-47f249e8f4df?auto=format&fit=crop&w=1200&q=80",
    large: false,
  },
  {
    id: "medication-guidance",
    title: "Medication guidance",
    description: "Treatment reminders and medication follow-up tailored to post-surgical recovery.",
    icon: Pill,
    image:
      "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=1200&q=80",
    large: false,
  },
] as const;

const specialties = [
  { label: "Post-surgery", icon: HeartPulse },
  { label: "Wound care", icon: ShieldCheck },
  { label: "Vital monitoring", icon: Activity },
  { label: "Medication", icon: Pill },
  { label: "Mobility support", icon: Users },
  { label: "Clinical check-in", icon: Stethoscope },
] as const;

const howItWorks = [
  {
    step: "01",
    title: "Submit a care request",
    description:
      "Share the patient location, preferred time, visit duration, and specific care requirements.",
    icon: ClipboardPlus,
  },
  {
    step: "02",
    title: "Receive clinical review",
    description:
      "Each request is reviewed, priced, and a qualified care team is assigned within hours.",
    icon: ShieldCheck,
  },
  {
    step: "03",
    title: "Care delivered at home",
    description:
      "An approved medical team visits the patient at home to provide structured follow-up care.",
    icon: HeartPulse,
  },
] as const;

const testimonials = [
  {
    name: "Fatema Rahman",
    role: "Patient family member",
    rating: 5,
    text: "The care team arrived on time and was incredibly professional. Our mother's recovery after surgery was so much more manageable with their structured home support.",
    initials: "FR",
    avatarBg: "bg-[#efe8ff]",
    avatarText: "text-[#6C5CE7]",
  },
  {
    name: "Arif Hossain",
    role: "Post-operative patient",
    rating: 5,
    text: "Submitting the request took less than 5 minutes and the clinical team responded the same day. The wound dressing care was precise and genuinely professional.",
    initials: "AH",
    avatarBg: "bg-[#e6f7ef]",
    avatarText: "text-[#059669]",
  },
  {
    name: "Nusrat Jahan",
    role: "Patient family member",
    rating: 5,
    text: "Having doctors visit for follow-up at home was reassuring. The coordination platform kept everything transparent and easy for the entire family to follow.",
    initials: "NJ",
    avatarBg: "bg-[#fff3e6]",
    avatarText: "text-[#d97706]",
  },
] as const;

const trustPoints = [
  "Every care request reviewed before assignment",
  "Qualified doctors and trained helpers only",
  "Transparent pricing before any visit begins",
  "Live tracking and care team coordination",
  "Patient-family communication throughout",
  "Structured post-visit follow-up support",
] as const;

const footerColumns = [
  {
    title: "Patients",
    links: [
      { label: "Request care", href: "/request" },
      { label: "Track your visit", href: "/tracking" },
      { label: "Get support", href: "https://wa.me/" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Post-operative care", href: "/home#discover" },
      { label: "Wound & dressing care", href: "/home#discover" },
      { label: "Vital monitoring", href: "/home#discover" },
      { label: "Medication guidance", href: "/home#discover" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Medi Treat", href: "/home" },
      { label: "How it works", href: "/home#how-it-works" },
      { label: "Clinical quality", href: "/home#trust" },
      { label: "Contact support", href: "https://wa.me/" },
    ],
  },
] as const;

const defaultTrustVisuals: TrustVisualItem[] = [
  {
    id: "request-care-with-clarity",
    title: "Request care with clarity",
    subtitle: "Patients begin by sharing location, recovery needs, and preferred visit timing.",
    icon: ClipboardPlus,
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "care-delivered-at-home",
    title: "Care delivered at home",
    subtitle: "An approved care team visits the patient for structured, professional follow-up.",
    icon: HeartPulse,
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80",
  },
] as const;

const defaultHomepageMedia: ApiHomepageMedia = {
  hero_media: defaultHeroMediaItems.map((item) => ({
    type: item.type,
    src: item.src,
    poster: item.poster,
  })),
  service_images: defaultCareServices.map((item) => ({
    id: item.id,
    src: item.image,
  })),
  trust_images: defaultTrustVisuals.map((item) => ({
    id: item.id,
    src: item.image,
  })),
  updated_at: "",
};

// ─── Main component ───────────────────────────────────────────────────────────

export function PatientHomeWebsite() {
  const [mediaIndex, setMediaIndex] = useState(0);
  const [homepageMedia, setHomepageMedia] = useState<ApiHomepageMedia>(defaultHomepageMedia);

  useEffect(() => {
    let isActive = true;

    void apiRequest<ApiHomepageMedia>("/homepage-media")
      .then((response) => {
        if (isActive) {
          setHomepageMedia(response);
        }
      })
      .catch(() => {
        // Keep bundled defaults when API content is unavailable.
      });

    return () => {
      isActive = false;
    };
  }, []);

  const heroMediaItems = defaultHeroMediaItems.map((item, index) => ({
    ...item,
    type: homepageMedia.hero_media[index]?.type || item.type,
    src: homepageMedia.hero_media[index]?.src || item.src,
    poster: homepageMedia.hero_media[index]?.poster ?? item.poster,
  }));

  const careServices = defaultCareServices.map((item, index) => ({
    ...item,
    image: homepageMedia.service_images[index]?.src || item.image,
  }));

  const trustVisuals = defaultTrustVisuals.map((item, index) => ({
    ...item,
    image: homepageMedia.trust_images[index]?.src || item.image,
  }));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMediaIndex((current) => (current + 1) % heroMediaItems.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const activeMedia = heroMediaItems[mediaIndex];

  return (
    <div className="min-h-screen bg-white text-foreground antialiased">
      <WebsiteHeader />

      <main>
        {/* ── Hero ──────────────────────────────────────────────────────────── */}
        <section className="overflow-hidden bg-[#faf8ff] px-4 pt-10 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
              {/* Left */}
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-primary/20 bg-primary/8 px-4 py-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
                  <span className="text-xs font-semibold text-primary">
                    Clinically reviewed home-based care
                  </span>
                </div>

                <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-[#1a1040] sm:text-5xl lg:text-[3.4rem]">
                  Professional home care for your{" "}
                  <span className="text-primary">recovery journey</span>
                </h1>

                <p className="mt-5 max-w-lg text-base leading-8 text-[#6b7280] sm:text-lg">
                  Medi Treat connects patients with qualified doctors and trained helpers for
                  structured post-surgery follow-up, right at home. Clear coordination, transparent
                  pricing, peace of mind.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/request"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-[0_22px_40px_-18px_rgba(109,88,228,0.65)] transition hover:bg-[#5f49dd]"
                  >
                    <ClipboardPlus className="size-4" />
                    Start a Care Request
                  </Link>
                  <Link
                    href="/home#how-it-works"
                    className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-white px-6 py-3.5 text-sm font-semibold text-primary transition hover:bg-primary/5"
                  >
                    How it works
                    <ChevronRight className="size-4" />
                  </Link>
                </div>

                {/* Social proof */}
                <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-primary/10 pt-8">
                  <div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="mt-1 text-sm text-[#6b7280]">
                      <span className="font-semibold text-[#1a1040]">4.9 / 5</span> from 200+
                      patients
                    </p>
                  </div>
                  <div className="h-9 w-px bg-primary/12" />
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      <MiniAvatar tone="bg-[#f7d0cf]" />
                      <MiniAvatar tone="bg-[#cde9ff]" />
                      <MiniAvatar tone="bg-[#d8f0d8]" />
                      <MiniAvatar tone="bg-[#e3dbff]" />
                    </div>
                    <p className="text-sm text-[#6b7280]">
                      <span className="font-semibold text-[#1a1040]">250+</span> qualified
                      professionals
                    </p>
                  </div>
                </div>
              </div>

              {/* Right – media showcase */}
              <HeroMediaShowcase
                activeMedia={activeMedia}
                mediaIndex={mediaIndex}
                mediaCount={heroMediaItems.length}
                setMediaIndex={setMediaIndex}
              />
            </div>
          </div>
        </section>

        {/* ── Stats bar ─────────────────────────────────────────────────────── */}
        <section className="border-y border-primary/10 bg-white px-4 py-8 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {siteStats.map((stat) => (
                <StatItem key={stat.label} value={stat.value} label={stat.label} icon={stat.icon} />
              ))}
            </div>
          </div>
        </section>

        {/* ── Services ──────────────────────────────────────────────────────── */}
        <section id="discover" className="bg-[#faf8ff] px-4 py-20 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                  Our care services
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#1a1040] sm:text-4xl">
                  Expert care delivered to your door
                </h2>
              </div>
              <Link
                href="/request"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                View all services
                <ChevronRight className="size-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-[1.5fr_1fr_1fr]">
              {/* Large featured card */}
              <ServiceCard {...careServices[0]} large />

              {/* Two stacked columns */}
              <div className="grid gap-5">
                <ServiceCard {...careServices[1]} />
                <ServiceCard {...careServices[2]} />
              </div>
              <div className="grid gap-5">
                <ServiceCard {...careServices[3]} />
                <ServiceCard {...careServices[4]} />
              </div>
            </div>
          </div>
        </section>

        {/* ── Specialties ───────────────────────────────────────────────────── */}
        <section className="border-y border-primary/8 bg-white px-4 py-14 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <p className="text-center text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Care specialties
            </p>
            <h2 className="mx-auto mt-3 max-w-2xl text-center text-2xl font-bold tracking-tight text-[#1a1040] sm:text-3xl">
              All the care your recovery needs
            </h2>
            <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {specialties.map((s) => (
                <SpecialtyChip key={s.label} label={s.label} icon={s.icon} />
              ))}
            </div>
          </div>
        </section>

        {/* ── How it works ──────────────────────────────────────────────────── */}
        <section id="how-it-works" className="bg-[#faf8ff] px-4 py-20 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                Simple process
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#1a1040] sm:text-4xl">
                From request to home visit in hours
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#6b7280]">
                We&apos;ve designed the entire process around patient convenience — fast, clear, and
                clinically dependable.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {howItWorks.map((step) => (
                <HowItWorksCard key={step.step} {...step} />
              ))}
            </div>

            {/* CTA band */}
            <div className="mt-10 overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#6C5CE7_0%,#8B7CF6_100%)] p-8 text-white shadow-[0_28px_80px_-32px_rgba(89,73,181,0.55)]">
              <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-white/70">
                    Ready to get started?
                  </p>
                  <p className="mt-2 text-3xl font-bold">Request home care today.</p>
                  <p className="mt-3 max-w-md text-sm leading-7 text-white/80">
                    Submit your care request and our clinical coordination team will reach out within
                    hours.
                  </p>
                </div>
                <Link
                  href="/request"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-primary shadow-[0_18px_40px_-16px_rgba(0,0,0,0.3)] transition hover:bg-primary/5"
                >
                  Start Request
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Testimonials ──────────────────────────────────────────────────── */}
        <section className="bg-white px-4 py-20 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Patient stories
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#1a1040] sm:text-4xl">
              What our patients and families say
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <TestimonialCard key={t.name} {...t} />
              ))}
            </div>
          </div>
        </section>

        {/* ── Trust section ─────────────────────────────────────────────────── */}
        <section id="trust" className="bg-[#16113a] px-4 py-20 text-white sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
              {/* Left copy */}
              <div>
                <Badge className="bg-white/12 text-white hover:bg-white/12">Why Medi Treat</Badge>
                <h2 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                  Built for patients who deserve the best care at home.
                </h2>
                <p className="mt-5 max-w-md text-base leading-8 text-white/70">
                  Every request is reviewed before assignment. Every visit is delivered by verified
                  professionals. Every step is designed to feel clear, professional, and reassuring.
                </p>
                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  {trustPoints.map((point) => (
                    <div key={point} className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#a78bfa]" />
                      <span className="text-sm leading-6 text-white/85">{point}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-10 flex flex-wrap gap-3">
                  <TrustBadge icon={ShieldCheck} text="Clinically reviewed" />
                  <TrustBadge icon={HeartPulse} text="Verified professionals" />
                  <TrustBadge icon={MapPin} text="Home delivery of care" />
                  <TrustBadge icon={Award} text="95.8% satisfaction" />
                </div>
              </div>

              {/* Right visual grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                <TrustVisualCard
                  title={trustVisuals[0].title}
                  subtitle={trustVisuals[0].subtitle}
                  icon={trustVisuals[0].icon}
                  image={trustVisuals[0].image}
                />
                <TrustVisualCard
                  title={trustVisuals[1].title}
                  subtitle={trustVisuals[1].subtitle}
                  icon={trustVisuals[1].icon}
                  image={trustVisuals[1].image}
                />
                {/* Stats row */}
                <div className="col-span-full rounded-[1.8rem] bg-white/7 p-6 backdrop-blur">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-3xl font-bold text-white">250+</p>
                      <p className="mt-1 text-xs text-white/55">Qualified Professionals</p>
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-white">1,200+</p>
                      <p className="mt-1 text-xs text-white/55">Home Visits</p>
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-white">95.8%</p>
                      <p className="mt-1 text-xs text-white/55">Satisfaction Rate</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Pre-footer CTA ────────────────────────────────────────────────── */}
        <section className="bg-[#faf8ff] px-4 py-20 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Get started today
            </p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight text-[#1a1040] sm:text-5xl">
              Your recovery deserves professional support.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[#6b7280]">
              Request post-surgery home care from a qualified team. Fast coordination, transparent
              pricing, and care delivered at your door.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/request"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-4 text-sm font-semibold text-white shadow-[0_22px_40px_-18px_rgba(109,88,228,0.65)] transition hover:bg-[#5f49dd]"
              >
                <ClipboardPlus className="size-4" />
                Start Your Care Request
              </Link>
              <Link
                href="https://wa.me/"
                className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-white px-8 py-4 text-sm font-semibold text-primary transition hover:bg-primary/5"
              >
                <MessageCircle className="size-4" />
                Chat on WhatsApp
              </Link>
            </div>
            <p className="mt-6 text-sm text-[#6b7280]">
              Questions? Our care coordination team is available via WhatsApp.
            </p>
          </div>
        </section>
      </main>

      <WebsiteFooter />
      <ActiveRequestFloatingCard />
    </div>
  );
}

// ─── Header ───────────────────────────────────────────────────────────────────

export function WebsiteHeader() {
  const { authUser, isAuthenticated, openAuthModal, signOut } = usePatientPortal();
  const isHydrated = useHydrated();

  return (
    <header className="sticky top-0 z-40 border-b border-[#e9e3ff] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
        {/* Logo */}
        <Link
          href="/home"
          className="flex shrink-0 items-center gap-2.5 text-base font-bold tracking-tight text-primary"
        >
          <div className="flex size-9 items-center justify-center rounded-full bg-primary text-white shadow-[0_6px_20px_-8px_rgba(109,88,228,0.6)]">
            <HeartPulse className="size-4" />
          </div>
          <span className="hidden sm:block">Medi Treat</span>
        </Link>

        {/* Center navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          <NavLink href="/home#discover" label="Services" />
          <NavLink href="/home#how-it-works" label="How it works" />
          <NavLink href="/home#trust" label="Why us" />
          <NavLink href="https://wa.me/" label="Contact" external />
        </nav>

        {/* Right actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {isHydrated && isAuthenticated && authUser ? (
            <>
              <button
                type="button"
                onClick={() => (window.location.href = "/request")}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(109,88,228,0.65)] transition hover:bg-[#5f49dd]"
              >
                <ClipboardPlus className="size-4" />
                Start Request
              </button>
              <AccountMenu
                fullName={authUser.fullName}
                phone={authUser.phone}
                email={authUser.email}
                variant="website"
                compact
                onLogout={signOut}
              />
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuthModal("sign_in")}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/6 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10"
              >
                <LogIn className="size-4" />
                Sign in
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("sign_in")}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(109,88,228,0.65)] transition hover:bg-[#5f49dd]"
              >
                <ClipboardPlus className="size-4" />
                Start Request
              </button>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          aria-label="Open navigation"
          className="flex size-9 items-center justify-center rounded-full border border-primary/20 bg-primary/6 text-primary lg:hidden"
        >
          <Menu className="size-4" />
        </button>
      </div>
    </header>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

export function WebsiteFooter() {
  return (
    <footer className="border-t border-primary/10 bg-white px-4 py-16 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 border-b border-primary/10 pb-12 lg:grid-cols-[1fr_1.6fr]">
          {/* Brand */}
          <div className="max-w-xs">
            <div className="flex items-center gap-2.5 text-base font-bold tracking-tight text-primary">
              <div className="flex size-9 items-center justify-center rounded-full bg-primary text-white">
                <HeartPulse className="size-4" />
              </div>
              Medi Treat
            </div>
            <p className="mt-4 text-sm leading-7 text-[#6b7280]">
              Home-based post-surgery medical support with structured approval, coordinated
              follow-up care, and a patient-centered experience designed for recovery.
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href="https://wa.me/"
                className="flex size-9 items-center justify-center rounded-full border border-primary/20 bg-primary/6 text-primary transition hover:bg-primary/12"
              >
                <MessageCircle className="size-4" />
              </a>
              <a
                href="tel:"
                className="flex size-9 items-center justify-center rounded-full border border-primary/20 bg-primary/6 text-primary transition hover:bg-primary/12"
              >
                <Phone className="size-4" />
              </a>
            </div>
          </div>

          {/* Link columns */}
          <div className="grid gap-8 sm:grid-cols-3">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <p className="text-sm font-bold text-[#1a1040]">{column.title}</p>
                <div className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      className="block text-sm text-[#6b7280] transition hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-8 text-sm text-[#6b7280] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; 2026 Medi Treat. Professional home-based recovery support for post-surgery
            patients.
          </p>
          <div className="flex flex-wrap gap-5">
            <span className="cursor-pointer hover:text-primary">Privacy Notice</span>
            <span className="cursor-pointer hover:text-primary">Terms of Service</span>
            <span className="cursor-pointer hover:text-primary">Support</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

function NavLink({
  href,
  label,
  external = false,
}: {
  href: string;
  label: string;
  external?: boolean;
}) {
  return (
    <Link
      href={href}
      className="rounded-full px-4 py-2 text-sm font-medium text-[#4a4465] transition hover:bg-primary/8 hover:text-primary"
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
    >
      {label}
    </Link>
  );
}

function StatItem({
  value,
  label,
  icon: Icon,
}: {
  value: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="size-5" />
      </div>
      <div>
        <p className="text-2xl font-bold tracking-tight text-[#1a1040]">{value}</p>
        <p className="mt-0.5 text-sm text-[#6b7280]">{label}</p>
      </div>
    </div>
  );
}

function HeroMediaShowcase({
  activeMedia,
  mediaIndex,
  mediaCount,
  setMediaIndex,
}: {
  activeMedia: HeroMediaItem;
  mediaIndex: number;
  mediaCount: number;
  setMediaIndex: (i: number) => void;
}) {
  return (
    <div className="relative mx-auto flex w-full max-w-[600px] items-center justify-center pb-12 lg:justify-end">
      {/* Soft glow */}
      <div className="absolute inset-y-10 right-0 hidden w-[80%] rounded-[2rem] bg-[radial-gradient(circle_at_center,rgba(142,120,255,0.18)_0%,transparent_70%)] blur-3xl sm:block" />

      <div className="relative w-full max-w-[480px]">
        {/* Main frame */}
        <div className="relative h-[520px] overflow-hidden rounded-[2.5rem] shadow-[0_32px_100px_-40px_rgba(94,78,176,0.4)]">
          {activeMedia.type === "video" ? (
            <video
              key={activeMedia.src}
              className="h-full w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster={activeMedia.poster ?? undefined}
            >
              <source src={activeMedia.src} type="video/mp4" />
            </video>
          ) : (
            <Image
              src={activeMedia.src}
              alt={activeMedia.title}
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 480px, 100vw"
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(22,17,44,0.78)_100%)]" />

          {/* Caption */}
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="inline-flex rounded-full bg-white/18 px-3 py-1 text-xs font-semibold backdrop-blur">
              {activeMedia.chip}
            </div>
            <p className="mt-2.5 text-xl font-bold leading-tight">{activeMedia.title}</p>
            <p className="mt-1.5 text-sm leading-6 text-white/80">{activeMedia.subtitle}</p>
          </div>

          {/* Slide indicator dots */}
          <div className="absolute right-5 top-5 flex gap-1.5">
            {Array.from({ length: mediaCount }).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setMediaIndex(i)}
                className={cn(
                  "rounded-full bg-white transition-all duration-300",
                  i === mediaIndex ? "h-2 w-5 opacity-100" : "h-2 w-2 opacity-50",
                )}
              />
            ))}
          </div>
        </div>

        {/* Floating card – professionals */}
        <div className="absolute left-[-8%] top-[8%] rounded-2xl bg-white px-5 py-4 shadow-[0_24px_56px_-24px_rgba(56,56,56,0.22)]">
          <p className="text-3xl font-bold text-[#1a1040]">250+</p>
          <p className="mt-1 text-xs text-[#6b7280]">Qualified medical professionals</p>
          <div className="mt-3 flex -space-x-2">
            <MiniAvatar tone="bg-[#f7d0cf]" />
            <MiniAvatar tone="bg-[#cde9ff]" />
            <MiniAvatar tone="bg-[#d8f0d8]" />
            <MiniAvatar tone="bg-[#e3dbff]" />
            <MiniAvatar tone="bg-[#ffe2be]" />
          </div>
        </div>

        {/* Floating card – clinical review progress */}
        <div className="absolute bottom-[14%] left-[-10%] w-[72%] rotate-[-4deg] rounded-2xl bg-white px-5 py-4 shadow-[0_24px_56px_-24px_rgba(56,56,56,0.22)]">
          <div className="flex items-center justify-between">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/12 text-primary">
              <ClipboardPlus className="size-4" />
            </div>
            <div className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
              Care coordination
            </div>
          </div>
          <p className="mt-2.5 text-xl font-bold text-[#1a1040]">Clinical review</p>
          <p className="mt-1 text-xs text-[#6b7280]">Updated 18.04.2026</p>
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-primary">Case assessment in progress</span>
              <span className="text-[#6b7280]">Stage 2 of 3</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-primary/12">
              <div className="h-full w-[74%] rounded-full bg-primary" />
            </div>
          </div>
        </div>

        {/* Floating action row */}
        <div className="absolute bottom-[6%] right-[8%] flex gap-2.5">
          <HeroActionButton icon={Stethoscope} />
          <HeroActionButton icon={MessageCircle} />
          <div className="flex size-14 items-center justify-center rounded-full bg-primary text-white shadow-[0_20px_40px_-22px_rgba(109,88,228,0.6)]">
            <Activity className="size-5" />
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniAvatar({ tone }: { tone: string }) {
  return (
    <div className={cn("flex size-8 items-center justify-center rounded-full ring-2 ring-white", tone)}>
      <div className="h-3.5 w-3.5 rounded-full bg-white/85" />
    </div>
  );
}

function HeroActionButton({ icon: Icon }: { icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex size-14 items-center justify-center rounded-full bg-white text-[#555] shadow-[0_16px_36px_-18px_rgba(56,56,56,0.22)]">
      <Icon className="size-5" />
    </div>
  );
}

function ServiceCard({
  title,
  description,
  icon: Icon,
  image,
  large = false,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  image: string;
  large?: boolean;
}) {
  return (
    <Card className="group overflow-hidden rounded-[1.8rem] border border-primary/10 bg-white py-0 shadow-[0_16px_48px_-24px_rgba(89,73,181,0.12)] transition hover:shadow-[0_24px_64px_-24px_rgba(89,73,181,0.22)]">
      <CardContent className="flex h-full flex-col p-0">
        <div className={cn("relative overflow-hidden", large ? "h-64" : "h-40")}>
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
            sizes="(min-width: 1024px) 480px, 100vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgba(22,17,44,0.48)_100%)]" />
          <div className="absolute left-4 top-4 flex size-11 items-center justify-center rounded-2xl bg-white/90 text-primary shadow-sm backdrop-blur">
            <Icon className="size-5" />
          </div>
        </div>
        <div className="flex flex-col gap-2 p-5">
          <p className={cn("font-bold tracking-tight text-[#1a1040]", large ? "text-2xl" : "text-lg")}>
            {title}
          </p>
          <p className="text-sm leading-7 text-[#6b7280]">{description}</p>
          <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary">
            Learn more
            <ChevronRight className="size-3.5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SpecialtyChip({
  label,
  icon: Icon,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-primary/10 bg-[#faf8ff] p-4 text-center transition hover:border-primary/30 hover:bg-primary/6">
      <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="size-5" />
      </div>
      <span className="text-xs font-semibold leading-tight text-[#342d55]">{label}</span>
    </div>
  );
}

function HowItWorksCard({
  step,
  title,
  description,
  icon: Icon,
}: {
  step: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card className="rounded-[1.8rem] border border-primary/10 bg-white py-0 shadow-[0_16px_48px_-24px_rgba(89,73,181,0.12)]">
      <CardContent className="p-7">
        <div className="flex items-center justify-between">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Icon className="size-6" />
          </div>
          <span className="text-4xl font-black text-primary/12">{step}</span>
        </div>
        <p className="mt-6 text-xl font-bold tracking-tight text-[#1a1040]">{title}</p>
        <p className="mt-2.5 text-sm leading-7 text-[#6b7280]">{description}</p>
      </CardContent>
    </Card>
  );
}

function TestimonialCard({
  name,
  role,
  rating,
  text,
  initials,
  avatarBg,
  avatarText,
}: {
  name: string;
  role: string;
  rating: number;
  text: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
}) {
  return (
    <Card className="rounded-[1.8rem] border border-primary/10 bg-white py-0 shadow-[0_16px_48px_-24px_rgba(89,73,181,0.12)]">
      <CardContent className="p-7">
        <div className="flex items-center gap-0.5">
          {[...Array(rating)].map((_, i) => (
            <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
          ))}
        </div>
        <p className="mt-4 text-sm leading-7 text-[#4a4465]">&ldquo;{text}&rdquo;</p>
        <div className="mt-6 flex items-center gap-3">
          <div
            className={cn(
              "flex size-11 items-center justify-center rounded-full text-sm font-bold",
              avatarBg,
              avatarText,
            )}
          >
            {initials}
          </div>
          <div>
            <p className="text-sm font-semibold text-[#1a1040]">{name}</p>
            <p className="text-xs text-[#6b7280]">{role}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TrustBadge({
  icon: Icon,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
}) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur">
      <Icon className="size-4 text-[#a78bfa]" />
      {text}
    </div>
  );
}

function TrustVisualCard({
  title,
  subtitle,
  icon: Icon,
  image,
}: {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  image: string;
}) {
  return (
    <div className="overflow-hidden rounded-[1.8rem] bg-white/7 backdrop-blur">
      <div className="relative h-40 overflow-hidden">
        <Image src={image} alt={title} fill className="object-cover opacity-65" sizes="400px" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_20%,rgba(22,17,44,0.88)_100%)]" />
        <div className="absolute bottom-4 left-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur">
            <Icon className="size-4" />
          </div>
        </div>
      </div>
      <div className="p-5">
        <p className="text-base font-semibold text-white">{title}</p>
        <p className="mt-2 text-sm leading-6 text-white/65">{subtitle}</p>
      </div>
    </div>
  );
}
