"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  ChevronRight,
  ClipboardPlus,
  HeartPulse,
  LogIn,
  MapPin,
  Menu,
  MessageCircle,
  Pill,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ActiveRequestFloatingCard } from "./active-request-floating-card";
import { AccountMenu } from "./account-menu";
import { useHydrated, usePatientPortal } from "./patient-portal-provider";

const heroMediaItems = [
  {
    type: "video" as const,
    src: "https://assets.mixkit.co/videos/4834/4834-720.mp4",
    poster: "https://assets.mixkit.co/videos/4834/4834-thumb-720-0.jpg",
    title: "Clinical follow-up with confidence",
    subtitle: "Professional post-operative guidance delivered with compassion and care",
    chip: "Clinical support",
  },
  {
    type: "image" as const,
    src: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80",
    title: "Recovery support in the comfort of home",
    subtitle: "Structured care pathways designed for a smooth recovery after discharge",
    chip: "Post-operative care",
  },
  {
    type: "image" as const,
    src: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80",
    title: "Ongoing monitoring with medical clarity",
    subtitle: "Timely check-ins that help patients and families feel supported",
    chip: "Home monitoring",
  },
] as const;

const careDiscoveryCards = [
  {
    title: "Post-operative home visits",
    description: "Comprehensive in-home follow-up care for patients recovering after surgery and discharge.",
    icon: HeartPulse,
    large: true,
    image:
      "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1200&q=80",
    cardClass: "lg:row-span-2",
    imageClass: "h-96 sm:h-[28rem] lg:h-[32rem]",
  },
  {
    title: "Wound and dressing care",
    description: "Professional wound observation, dressing support, and follow-up treatment at home.",
    icon: ShieldCheck,
    image:
      "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1200&q=80",
    cardClass: "",
    imageClass: "h-36",
  },
  {
    title: "Mobility assistance",
    description: "Safe movement support and guided mobility during the recovery period.",
    icon: Activity,
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80",
    cardClass: "",
    imageClass: "h-48",
  },
  {
    title: "Vital sign observation",
    description: "Routine condition checks during structured recovery and follow-up visits.",
    icon: Stethoscope,
    image:
      "https://images.unsplash.com/photo-1580281657527-47f249e8f4df?auto=format&fit=crop&w=1200&q=80",
    cardClass: "",
    imageClass: "h-40",
  },
  {
    title: "Medication guidance",
    description: "Treatment reminders and medication follow-up tailored to post-surgical recovery.",
    icon: Pill,
    image:
      "https://images.unsplash.com/photo-1580281657527-47f249e8f4df?auto=format&fit=crop&w=1200&q=80",
    cardClass: "",
    imageClass: "h-32",
  },
] as const;

const howItWorks = [
  {
    title: "Submit a care request",
    description: "Share the patient location, preferred time, visit duration, and care requirements.",
    icon: ClipboardPlus,
  },
  {
    title: "Receive clinical review",
    description: "Each request is reviewed, priced, and prepared before a care team is assigned.",
    icon: ShieldCheck,
  },
  {
    title: "Receive care at home",
    description: "An approved team visits the patient at home to provide follow-up medical support.",
    icon: HeartPulse,
  },
] as const;

const footerColumns = [
  {
    title: "Patients",
    links: [
      { label: "Request care", href: "/request" },
      { label: "Start your care request", href: "/request" },
      { label: "Get support", href: "https://wa.me/" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "How it works", href: "/home#how-it-works" },
      { label: "Care services", href: "/home#discover" },
      { label: "Clinical quality", href: "/home#trust" },
    ],
  },
  {
    title: "Medi Treat",
    links: [
      { label: "About Medi Treat", href: "/home" },
      { label: "Home page", href: "/home" },
      { label: "Contact support", href: "https://wa.me/" },
    ],
  },
] as const;

export function PatientHomeWebsite() {
  const [mediaIndex, setMediaIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMediaIndex((current) => (current + 1) % heroMediaItems.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  const activeMedia = heroMediaItems[mediaIndex];

  return (
    <div className="min-h-screen bg-[#fbfaff] text-foreground">
      <WebsiteHeader />

      <main>
        <section className="overflow-hidden px-4 pt-6 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl rounded-[2.6rem] bg-[linear-gradient(180deg,#ffffff_0%,#f8f4ff_62%,#f6f0ff_100%)] px-5 pb-12 pt-8 shadow-[0_28px_90px_-56px_rgba(100,80,196,0.4)] sm:px-8 lg:px-12 lg:pt-12">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div className="max-w-2xl">
                <Badge className="bg-primary/10 text-primary hover:bg-primary/10">Clinically reviewed home-based care</Badge>
                <p className="mt-5 text-[2.9rem] font-semibold leading-none tracking-tight text-primary sm:text-[4.2rem]">
                  Medi Treat
                </p>
                <h1 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-tight text-[#3a3551] sm:text-5xl lg:text-[4.5rem]">
                  Professional medical support for recovery at home.
                </h1>
                <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
                  Medi Treat delivers dependable post-surgery support through structured follow-up care, clear service
                  coordination, and a patient-first experience designed for recovery at home.
                </p>
                <div className="mt-8">
                  <Link
                    href="/request"
                    className="inline-flex items-center gap-2 rounded-[1rem] bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-[0_22px_40px_-18px_rgba(109,88,228,0.65)] transition hover:bg-[#5f49dd]"
                  >
                    Start Request
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
                <div className="mt-8 flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-primary/12 text-primary">
                    <ShieldCheck className="size-5" />
                  </div>
                  <div>
                    <p className="text-xl font-semibold text-[#342d55]">95.8/100</p>
                    <p className="text-sm text-muted-foreground">Average patient satisfaction score</p>
                  </div>
                </div>
              </div>

              <HeroMediaShowcase activeMedia={activeMedia} />
            </div>
          </div>
        </section>

        <section className="px-4 pt-6 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl rounded-[1.8rem] bg-[linear-gradient(90deg,#6d58e4_0%,#826ef1_100%)] p-4 text-white shadow-[0_24px_60px_-36px_rgba(109,88,228,0.45)]">
            <div className="grid gap-3 md:grid-cols-3">
              <HeroBottomCard
                icon={ClipboardPlus}
                title="Request post-operative care"
                description="Begin with the patient condition, address, and preferred visit schedule."
              />
              <HeroBottomCard
                icon={Pill}
                title="Medication follow-up"
                description="Ongoing medication support and recovery guidance for patients at home."
              />
              <HeroBottomCard
                icon={Stethoscope}
                title="Clinical monitoring"
                description="Vital signs and wound follow-up delivered through structured home visits."
              />
            </div>
          </div>
        </section>

        <section id="discover" className="px-4 py-16 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">Our care services</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#342d55] sm:text-4xl">
                  Services designed for safe and structured recovery at home
                </h2>
              </div>
              <Link href="/request" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                Start Request
                <ChevronRight className="size-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
              {careDiscoveryCards.map((card, index) => (
                <DiscoveryCard
                  key={card.title}
                  title={card.title}
                  description={card.description}
                  icon={card.icon}
                  image={card.image}
                  imageClass={card.imageClass}
                  cardClass={card.cardClass}
                  large={index === 0}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#efe6ff] px-4 py-20 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="bg-primary text-white hover:bg-primary">Patient-centered care, thoughtfully delivered</Badge>
            <h2 className="mt-6 text-4xl font-semibold leading-tight tracking-tight text-[#342d55] sm:text-5xl">
              A professional care experience designed for patients and families.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#5f587e] sm:text-lg">
              From the first visit request to home-based follow-up support, every touchpoint is designed to feel clear,
              reassuring, and clinically dependable.
            </p>
          </div>
        </section>

        <section id="how-it-works" className="px-4 py-16 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <Badge className="bg-primary/12 text-primary hover:bg-primary/12">How it works</Badge>
                <h2 className="mt-5 text-3xl font-semibold tracking-tight text-[#342d55] sm:text-4xl">
                  A seamless journey from request to home visit
                </h2>
                <p className="mt-4 max-w-xl text-base leading-8 text-muted-foreground">
                  Patients and families should understand the process immediately: submit the request, receive clinical
                  review, and prepare for coordinated care at home.
                </p>
                <div className="mt-8 rounded-[2rem] bg-[linear-gradient(160deg,#7b67ed_0%,#6d58e4_52%,#5d48d3_100%)] p-6 text-white shadow-[0_28px_80px_-32px_rgba(89,73,181,0.75)]">
                  <p className="text-sm uppercase tracking-[0.22em] text-white/70">Start with confidence</p>
                  <p className="mt-3 text-3xl font-semibold">Start Request</p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <TrustPill label="Step 1" value="Submit request" />
                    <TrustPill label="Step 2" value="Clinical review" />
                    <TrustPill label="Step 3" value="Home visit" />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {howItWorks.map((step, index) => (
                  <HowItWorksCard
                    key={step.title}
                    index={index + 1}
                    title={step.title}
                    description={step.description}
                    icon={step.icon}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="trust" className="bg-[#2c2452] px-4 py-18 text-white sm:px-6 lg:px-10">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div className="max-w-xl">
              <Badge className="bg-white/12 text-white hover:bg-white/12">Trusted home recovery platform</Badge>
              <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                Built to inspire confidence in every stage of recovery.
              </h2>
              <p className="mt-5 text-base leading-8 text-white/74">
                Every request is reviewed before assignment, every visit is delivered at the patient&apos;s home, and
                every interaction is designed to feel clear, professional, and supportive.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <TrustLabel icon={ShieldCheck} text="Clinically reviewed requests" />
                <TrustLabel icon={HeartPulse} text="Doctor and helper assignment" />
                <TrustLabel icon={MapPin} text="Care delivered at home" />
              </div>
            </div>

            <div className="rounded-[2rem] bg-[linear-gradient(180deg,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.03)_100%)] p-5 backdrop-blur">
              <div className="grid gap-4 sm:grid-cols-2">
                <VisualStoryCard
                  title="Request care with clarity"
                  subtitle="Patients begin by sharing location, recovery needs, and preferred visit timing."
                  icon={ClipboardPlus}
                />
                <VisualStoryCard
                  title="Receive care with confidence"
                  subtitle="An approved care team visits the patient at home for structured follow-up support."
                  icon={HeartPulse}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <WebsiteFooter />
      <ActiveRequestFloatingCard />
    </div>
  );
}

export function WebsiteHeader() {
  const { authUser, isAuthenticated, openAuthModal, signOut } = usePatientPortal();
  const isHydrated = useHydrated();

  return (
    <header className="sticky top-0 z-40 border-b border-primary/10 bg-white/92 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-10">
        <div className="hidden items-center gap-3 lg:flex">
          <NavLink href="/home" icon={Search} label="Search" />
          <NavLink href="https://wa.me/" icon={MessageCircle} label="WhatsApp" external />
        </div>

        <Link href="/home" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-primary">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <HeartPulse className="size-4" />
          </div>
          Medi Treat
        </Link>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={() => (isAuthenticated ? (window.location.href = "/request") : openAuthModal("sign_in"))}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-[0_18px_36px_-18px_rgba(109,88,228,0.68)] transition hover:bg-[#5f49dd]"
          >
            <ClipboardPlus className="size-4" />
            Start Request
          </button>
          {isHydrated && isAuthenticated && authUser ? (
            <AccountMenu
              fullName={authUser.fullName}
              phone={authUser.phone}
              email={authUser.email}
              variant="website"
              compact
              onLogout={signOut}
            />
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("sign_in")}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/6 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10"
            >
              <LogIn className="size-4" />
              Sign in
            </button>
          )}
        </div>

        <button
          type="button"
          aria-label="Open navigation"
          className="flex size-10 items-center justify-center rounded-full border border-primary/20 bg-primary/6 text-primary lg:hidden"
        >
          <Menu className="size-5" />
        </button>
      </div>
    </header>
  );
}

export function WebsiteFooter() {
  return (
    <footer className="border-t border-primary/10 bg-white px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 border-b border-primary/10 pb-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="max-w-md">
            <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-primary">
              <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <HeartPulse className="size-4" />
              </div>
              Medi Treat
            </div>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Home-based post-surgery medical support with structured approval, coordinated follow-up care, and a
              patient-centered service experience.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <p className="text-sm font-semibold text-[#342d55]">{column.title}</p>
                <div className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <Link key={link.label} href={link.href} className="block text-sm text-muted-foreground hover:text-primary">
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Medi Treat. Professional home-based recovery support for post-surgery patients.</p>
          <div className="flex flex-wrap gap-4">
            <span>Privacy Notice</span>
            <span>Terms</span>
            <span>Support</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function NavLink({
  href,
  label,
  icon: Icon,
  external = false,
}: {
  href: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  external?: boolean;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-full border border-primary/12 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/10"
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
    >
      {Icon ? <Icon className="size-3.5" /> : null}
      {label}
    </Link>
  );
}

function HeroMediaShowcase({
  activeMedia,
}: {
  activeMedia: (typeof heroMediaItems)[number];
}) {
  return (
    <div className="relative mx-auto flex w-full max-w-[640px] items-center justify-center lg:justify-end">
      <div className="absolute inset-y-10 right-0 hidden w-[76%] rounded-[2rem] bg-[radial-gradient(circle_at_top_left,rgba(142,120,255,0.16)_0%,rgba(142,120,255,0.04)_48%,transparent_68%)] blur-3xl sm:block" />

      <div className="relative w-full max-w-[470px]">
        <div className="relative h-[520px] overflow-hidden rounded-[2rem] bg-[#ebe6ff] shadow-[0_28px_90px_-40px_rgba(94,78,176,0.4)]">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0.04)_100%)]" />
          {activeMedia.type === "video" ? (
            <video
              key={activeMedia.src}
              className="h-full w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster={activeMedia.poster}
            >
              <source src={activeMedia.src} type="video/mp4" />
            </video>
          ) : (
            <Image src={activeMedia.src} alt={activeMedia.title} fill className="object-cover" sizes="(min-width: 1024px) 470px, 100vw" />
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(180deg,transparent_0%,rgba(22,17,44,0.72)_100%)]" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="inline-flex rounded-full bg-white/16 px-3 py-1 text-xs font-semibold backdrop-blur">
              {activeMedia.chip}
            </div>
            <p className="mt-3 text-2xl font-semibold">{activeMedia.title}</p>
            <p className="mt-2 max-w-sm text-sm text-white/78">{activeMedia.subtitle}</p>
          </div>
        </div>

        <div className="absolute left-[-10%] top-[10%] rounded-[1.4rem] bg-white px-5 py-4 shadow-[0_22px_50px_-24px_rgba(56,56,56,0.24)]">
          <p className="text-[2.2rem] font-semibold leading-none text-[#3f395b]">250+</p>
          <p className="mt-2 text-sm text-muted-foreground">Qualified medical professionals</p>
          <div className="mt-4 flex -space-x-2">
            <MiniAvatar tone="bg-[#f7d0cf]" />
            <MiniAvatar tone="bg-[#cde9ff]" />
            <MiniAvatar tone="bg-[#d8f0d8]" />
            <MiniAvatar tone="bg-[#e3dbff]" />
            <MiniAvatar tone="bg-[#ffe2be]" />
          </div>
        </div>

        <div className="absolute bottom-[12%] left-[-12%] w-[76%] rotate-[-5deg] rounded-[1.5rem] bg-white px-5 py-4 shadow-[0_22px_50px_-24px_rgba(56,56,56,0.24)]">
          <div className="flex items-center justify-between">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ClipboardPlus className="size-4" />
            </div>
            <div className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Care coordination</div>
          </div>
          <p className="mt-3 text-[2rem] font-semibold leading-none text-[#3f395b]">Clinical review</p>
          <p className="mt-2 text-sm text-muted-foreground">Updated 21.04.2026</p>
          <div className="mt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-primary">Case assessment in progress</span>
              <span className="text-muted-foreground">Stage 2 of 3</span>
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-[#ece7ff]">
              <div className="h-full w-[74%] rounded-full bg-primary" />
            </div>
          </div>
        </div>

        <div className="absolute bottom-[6%] right-[10%] flex gap-3">
          <HeroRoundButton icon={Stethoscope} />
          <HeroRoundButton icon={MessageCircle} />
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

function HeroRoundButton({
  icon: Icon,
}: {
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex size-14 items-center justify-center rounded-full bg-white text-[#555] shadow-[0_20px_40px_-22px_rgba(56,56,56,0.22)]">
      <Icon className="size-5" />
    </div>
  );
}

function HeroBottomCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[1.3rem] border border-white/18 bg-white/8 px-4 py-4 backdrop-blur">
      <div className="flex size-11 items-center justify-center rounded-2xl bg-white/14 text-white">
        <Icon className="size-5" />
      </div>
      <p className="mt-4 text-lg font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-white/78">{description}</p>
    </div>
  );
}

function DiscoveryCard({
  title,
  description,
  icon: Icon,
  image,
  imageClass,
  cardClass,
  large = false,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  image: string;
  imageClass?: string;
  cardClass?: string;
  large?: boolean;
}) {
  return (
    <Card
      className={cn(
        "rounded-[2rem] border-primary/10 bg-white py-0 shadow-[0_24px_60px_-36px_rgba(89,73,181,0.18)]",
        large && "lg:row-span-2",
        cardClass,
      )}
    >
      <CardContent className={cn("flex h-full flex-col p-6", large && "min-h-[470px]")}>
        <div className={cn("relative overflow-hidden rounded-[1.7rem]", large ? "h-56" : "h-40", imageClass)}>
          <Image src={image} alt={title} fill className="object-cover" sizes="(min-width: 1024px) 380px, 100vw" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(38,28,78,0.04)_0%,rgba(38,28,78,0.35)_100%)]" />
          <div className="absolute left-4 top-4 flex size-12 items-center justify-center rounded-2xl bg-white/86 text-primary shadow-[0_16px_30px_-20px_rgba(50,33,110,0.45)] backdrop-blur">
            <Icon className="size-6" />
          </div>
        </div>
        <div className={cn("rounded-[1.7rem] bg-[linear-gradient(160deg,#f7f1ff_0%,#fff8f1_100%)] p-5", large ? "mt-4" : "mt-6")}>
          <p className={cn("font-semibold tracking-tight text-[#342d55]", large ? "text-3xl" : "text-xl")}>{title}</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function TrustPill({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.2rem] bg-white/14 px-4 py-3 backdrop-blur">
      <p className="text-xs uppercase tracking-[0.18em] text-white/64">{label}</p>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function HowItWorksCard({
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
    <Card className="rounded-[1.9rem] border-primary/10 bg-white py-0 shadow-[0_24px_60px_-36px_rgba(89,73,181,0.18)]">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
            <Icon className="size-5" />
          </div>
          <span className="text-sm font-semibold text-primary">0{index}</span>
        </div>
        <p className="mt-8 text-xl font-semibold tracking-tight text-[#342d55]">{title}</p>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function TrustLabel({
  icon: Icon,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
}) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/92">
      <Icon className="size-4" />
      {text}
    </div>
  );
}

function VisualStoryCard({
  title,
  subtitle,
  icon: Icon,
}: {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-[1.8rem] bg-white/7 p-5 backdrop-blur">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-white/12 text-white">
        <Icon className="size-5" />
      </div>
      <p className="mt-6 text-xl font-semibold">{title}</p>
      <p className="mt-3 text-sm leading-7 text-white/72">{subtitle}</p>
    </div>
  );
}
