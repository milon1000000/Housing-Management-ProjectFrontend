import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  DoorOpen,
  Eye,
  Layers,
  Mail,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "About Us | HousingManagement",
  description:
    "Learn about HousingManagement's mission, platform features, and administrative oversight for rental housing.",
};

export default function AboutUsPage() {
  const adminEmail = "milonmondolmd33@gmail.com";

  const heroMetrics = [
    {
      label: "NID Verification",
      sublabel: "Every landlord screened",
      value: "100%",
      accent: "#DCEFE0",
    },
    {
      label: "Direct Connection",
      sublabel: "Zero broker commissions",
      value: "0%",
      accent: "#EBAF3E",
    },
  ];

  const pillars = [
    {
      title: "Landlord Verification",
      desc: "Property owners submit National ID (NID) or Passport identification and property ownership details for administrator review before listings go live.",
      icon: ShieldCheck,
      badge: "Security",
      badgeBg: "#DCEFE0",
      badgeText: "#1C6440",
    },
    {
      title: "Direct Tenant Connection",
      desc: "Tenants browse genuine rooms and properties directly without middlemen or unnecessary broker commission fees.",
      icon: UserCheck,
      badge: "Direct",
      badgeBg: "#DCEAF8",
      badgeText: "#5E99D1",
    },
    {
      title: "bKash Digital Payments",
      desc: "Integrated bKash payment gateway enabling transparent booking transactions, digital payment records, and refund processing.",
      icon: CreditCard,
      badge: "Payments",
      badgeBg: "#FBE9C4",
      badgeText: "#B87D14",
    },
    {
      title: "Role-Based Management",
      desc: "Distinct portals for Tenants to track bookings, Landlords to manage properties and rooms, and Administrators to oversee platform activity.",
      icon: Layers,
      badge: "Portals",
      badgeBg: "#F4DAD5",
      badgeText: "#DF6153",
    },
  ];

  const features = [
    {
      title: "For Tenants",
      subtitle: "Search, compare, and book rooms securely",
      points: [
        "Search and filter rooms by location, budget, and capacity",
        "View detailed property descriptions, house amenities, and photos",
        "Reserve rooms online with instant bKash checkout",
        "Manage booking requests and payment receipts in tenant dashboard",
      ],
      icon: Users,
      iconBg: "#DCEFE0",
      iconColor: "#1C6440",
      checkColor: "text-[#1C6440]",
      ctaText: "Browse Rooms",
      ctaHref: "/all-rooms",
    },
    {
      title: "For Landlords",
      subtitle: "Publish listings and manage bookings effortlessly",
      points: [
        "Apply for landlord verification with NID/Passport documentation",
        "Create and publish rental property listings across cities",
        "Add multiple rooms with custom seat capacities and rental prices",
        "Review and manage tenant booking requests directly from dashboard",
      ],
      icon: Building2,
      iconBg: "#FBE9C4",
      iconColor: "#B87D14",
      checkColor: "text-[#B87D14]",
      ctaText: "Apply as Landlord",
      ctaHref: "/landloard-apply",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#141D18] space-y-14 sm:space-y-20 pb-16">
      {/* 1. Dashboard-Style Dark Forest Green Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-12 text-white shadow-[0_12px_36px_rgba(28,100,64,0.18)]"
          style={{
            background:
              "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(circle, #DCEFE0 0%, transparent 70%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-1/3 size-96 rounded-full opacity-15"
            style={{
              background:
                "radial-gradient(circle, #EBAF3E 0%, transparent 72%)",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 text-[#DCEFE0] text-xs md:text-sm font-medium border border-white/15">
                <Sparkles className="size-4 text-[#EBAF3E]" />
                <span>About HousingManagement</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.14]">
                Modern Rental Housing Management in{" "}
                <span className="text-[#FBE9C4]">Bangladesh</span>
              </h1>

              <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
                HousingManagement is an integrated web platform built to connect
                verified landlords with prospective tenants, streamline room
                reservations, and provide secure bKash digital payment
                processing.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  href="/all-rooms"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#EBAF3E] hover:bg-[#DF9E28] text-[#141D18] px-5 py-2.5 text-sm font-bold transition-colors"
                >
                  <DoorOpen className="size-4" />
                  <span>Explore Available Rooms</span>
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                >
                  <span>Contact Administration</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              {heroMetrics.map((metric) => (
                <div
                  key={metric.label}
                  className="flex items-center justify-between gap-4 rounded-xl bg-white/[0.08] border border-white/[0.12] px-5 py-4 backdrop-blur-[2px]"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs md:text-sm font-semibold text-white">
                      {metric.label}
                    </div>
                    <div className="text-xs text-white/75">
                      {metric.sublabel}
                    </div>
                  </div>
                  <div
                    className="text-2xl font-bold tabular-nums shrink-0"
                    style={{ color: metric.accent }}
                  >
                    {metric.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Mission & Vision */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mission */}
          <div className="rounded-2xl border border-[#EBE5D8] bg-white p-7 sm:p-9 space-y-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_10px_24px_rgba(28,100,64,0.07)] transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="size-12 rounded-xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center">
                  <Target className="size-6" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#DCEFE0] text-[#1C6440] text-xs font-semibold">
                  Platform Mission
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#141D18] tracking-tight">
                Transparent &amp; Efficient Rental Access
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                To simplify the rental housing search by providing structured,
                verified room listings, removing unnecessary brokerage
                intermediaries, and enabling secure online payments between
                tenants and landlords.
              </p>
            </div>
            <div className="pt-4 border-t border-[#F0ECE3] flex items-center gap-2 text-xs md:text-sm font-semibold text-[#1C6440]">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>Direct landlord-tenant communication with clear terms</span>
            </div>
          </div>

          {/* Vision */}
          <div className="rounded-2xl border border-[#EBE5D8] bg-white p-7 sm:p-9 space-y-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_10px_24px_rgba(28,100,64,0.07)] transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="size-12 rounded-xl bg-[#DCEAF8] text-[#5E99D1] flex items-center justify-center">
                  <Eye className="size-6" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#DCEAF8] text-[#427AB1] text-xs font-semibold">
                  Platform Vision
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#141D18] tracking-tight">
                A Unified Digital Housing Ecosystem
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                To build a reliable digital standard for residential
                accommodations across major cities in Bangladesh, where finding
                and managing a rental space is dependable, structured, and fully
                documented.
              </p>
            </div>
            <div className="pt-4 border-t border-[#F0ECE3] flex items-center gap-2 text-xs md:text-sm font-semibold text-[#427AB1]">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>
                Structured verification and digital transaction records
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Architectural Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs md:text-sm font-semibold uppercase tracking-wider text-[#1C6440]">
            Key Features
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-[#141D18] tracking-tight">
            How the System Operates
          </h2>
          <p className="text-xs md:text-sm text-[#6B7280]">
            Core components designed into the HousingManagement platform to
            ensure security and transparency.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="group rounded-2xl border border-[#EBE5D8] bg-white p-6 space-y-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_10px_24px_rgba(28,100,64,0.08)] hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="size-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                    style={{
                      backgroundColor: pillar.badgeBg,
                      color: pillar.badgeText,
                    }}
                  >
                    <Icon className="size-5" />
                  </div>
                  <span
                    className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
                    style={{
                      backgroundColor: pillar.badgeBg,
                      color: pillar.badgeText,
                    }}
                  >
                    {pillar.badge}
                  </span>
                </div>
                <h3 className="font-bold text-base text-[#141D18]">
                  {pillar.title}
                </h3>
                <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Two-Sided Platform Experience */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-[#EBE5D8] bg-white p-7 sm:p-9 space-y-6 shadow-[0_2px_10px_rgba(28,100,64,0.03)] flex flex-col justify-between"
              >
                <div className="space-y-5">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="size-12 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: feat.iconBg,
                        color: feat.iconColor,
                      }}
                    >
                      <Icon className="size-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-[#141D18]">
                        {feat.title}
                      </h3>
                      <p className="text-xs text-[#6B7280]">{feat.subtitle}</p>
                    </div>
                  </div>

                  <ul className="space-y-3 pt-1 text-xs md:text-sm text-[#374151]">
                    {feat.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={cn(
                            "size-4 shrink-0 mt-0.5",
                            feat.checkColor,
                          )}
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-[#F0ECE3]">
                  <Link
                    href={feat.ctaHref}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "rounded-xl font-semibold gap-1.5 border-[#EBE5D8] bg-white hover:bg-[#DCEFE0]/60 text-[#1C6440] hover:text-[#1C6440] px-4 py-2 h-auto text-xs md:text-sm cursor-pointer",
                    )}
                  >
                    <span>{feat.ctaText}</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Platform Administration & Oversight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-7 sm:p-10 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-6">
          <div className="max-w-3xl space-y-2.5">
            <span className="text-xs md:text-sm font-semibold uppercase tracking-wider text-[#1C6440]">
              System Administration
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#141D18] tracking-tight">
              Platform Integrity &amp; Administrator Oversight
            </h2>
            <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed">
              HousingManagement is monitored through a dedicated administrative
              portal. The platform administrator actively audits landlord
              verification submissions, reviews all booking transactions, and
              handles user account statuses.
            </p>
          </div>

          <div className="p-4 sm:p-6 rounded-2xl border border-[#EBE5D8] bg-[#FAF7F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="size-11 rounded-xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center shrink-0">
                <Mail className="size-5" />
              </div>
              <div>
                <span className="text-xs text-[#6B7280] block">
                  Official Administrative Contact
                </span>
                <div className="text-sm sm:text-base font-bold text-[#141D18] break-all">
                  {adminEmail}
                </div>
              </div>
            </div>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white px-5 py-2.5 text-xs md:text-sm font-semibold transition-colors self-start sm:self-auto"
            >
              <span>Contact Administrator</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center text-white shadow-[0_8px_28px_rgba(28,100,64,0.18)] space-y-5"
          style={{
            background:
              "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-72 rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(circle, #DCEFE0 0%, transparent 70%)",
            }}
          />
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
              Start Using HousingManagement
            </h2>
            <p className="text-xs md:text-sm text-white/80 max-w-lg mx-auto leading-relaxed">
              Find rental rooms with ease or list your property directly as a
              verified landlord.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/all-rooms"
                className="inline-flex items-center gap-2 rounded-xl bg-[#EBAF3E] hover:bg-[#DF9E28] text-[#141D18] px-6 py-3 text-sm font-bold transition-colors"
              >
                <DoorOpen className="size-4" />
                <span>Browse All Rooms</span>
              </Link>

              <Link
                href="/landloard-apply"
                className="inline-flex items-center gap-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white px-6 py-3 text-sm font-semibold transition-colors"
              >
                <ShieldCheck className="size-4" />
                <span>Apply as Landlord</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
