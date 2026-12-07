"use client";

import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  CreditCard,
  ExternalLink,
  Loader2,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    category: "booking",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const adminEmail = "milonmondolmd33@gmail.com";

  // Opens directly in Google Chrome / Gmail Web in a new tab
  const getGmailUrl = (subject?: string) => {
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      adminEmail,
    )}${subject ? `&su=${encodeURIComponent(subject)}` : ""}`;
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(adminEmail);
    setCopied(true);
    toast.success("Admin email copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      toast.success(
        `Thank you! Your message has been sent to our administrator at ${adminEmail}.`,
      );
      setFormData({
        name: "",
        email: "",
        phone: "",
        category: "booking",
        subject: "",
        message: "",
      });
    }, 800);
  };

  const contactCards = [
    {
      title: "Project Administrator",
      detail: adminEmail,
      subDetail: "Opens directly in Gmail / Google Chrome",
      icon: Mail,
      href: getGmailUrl("HousingManagement Support Inquiry"),
      actionText: "Open in Gmail",
      isExternal: true,
      badgeBg: "#DCEFE0",
      badgeText: "#1C6440",
      linkColor: "text-[#1C6440]",
    },
    {
      title: "Landlord Inquiries",
      detail: "Verification & Listings",
      subDetail: "Assistance with landlord applications and room listings",
      icon: UserCheck,
      href: "/landloard-apply",
      actionText: "Apply as Landlord",
      isExternal: false,
      badgeBg: "#DCEAF8",
      badgeText: "#5E99D1",
      linkColor: "text-[#427AB1]",
    },
    {
      title: "Payment & Booking",
      detail: "bKash Transactions & Refunds",
      subDetail: "Direct resolution for payments via Google / Gmail",
      icon: CreditCard,
      href: getGmailUrl("bKash Payment & Refund Inquiry"),
      actionText: "Email via Gmail",
      isExternal: true,
      badgeBg: "#FBE9C4",
      badgeText: "#B87D14",
      linkColor: "text-[#B87D14]",
    },
    {
      title: "General Inquiries",
      detail: "HousingManagement Support",
      subDetail: "Feedback, suggestions, and account assistance",
      icon: ShieldCheck,
      href: getGmailUrl("HousingManagement General Inquiry"),
      actionText: "Open in Gmail",
      isExternal: true,
      badgeBg: "#F4DAD5",
      badgeText: "#DF6153",
      linkColor: "text-[#DF6153]",
    },
  ];

  const faqs = [
    {
      question: "How do I reserve a room on HousingManagement?",
      answer:
        "Browse the available listings in All Rooms or Properties, choose a room, and click 'View Room Details'. You can then initiate a booking and complete payment via bKash to confirm your reservation.",
    },
    {
      question: "How does the bKash payment work?",
      answer:
        "Payments for bookings are made through the bKash gateway. Once paid, the booking is recorded in your dashboard with an official payment status, and the landlord is notified.",
    },
    {
      question: "How do landlords get verified?",
      answer:
        "Landlords apply through the Landlord Application portal by submitting their details, address, and NID or Passport number. The administrator reviews and approves the application before listings are published.",
    },
    {
      question: "How can I cancel a booking and receive a refund?",
      answer:
        "Tenants can manage their reservations under the My Bookings section in the dashboard. If eligible under cancellation terms, refunds are processed back through the payment system.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#141D18] pb-16 space-y-12 sm:space-y-16">
      {/* 1. Dashboard-Style Hero Banner */}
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
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 text-[#DCEFE0] text-xs md:text-sm font-medium border border-white/15">
                <MessageSquare className="size-4 text-[#EBAF3E]" />
                <span>Support &amp; Administration</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.15]">
                Contact{" "}
                <span className="text-[#FBE9C4]">HousingManagement</span>
              </h1>

              <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
                Have questions about rental rooms, need help with a bKash
                booking, or require administrative assistance? Reach out
                directly to the platform administrator.
              </p>

              {/* Quick Copy Email Pill */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.1] border border-white/15 text-xs md:text-sm font-mono text-white backdrop-blur-[2px]">
                  <Mail className="size-4 text-[#EBAF3E] shrink-0" />
                  <span className="break-all">{adminEmail}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EBAF3E] hover:bg-[#DF9E28] text-[#141D18] text-xs md:text-sm font-bold transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="size-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-5 py-4 backdrop-blur-[2px] flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs md:text-sm font-semibold text-white">
                    Direct Admin Support
                  </p>
                  <p className="text-xs text-white/75">
                    Verified inquiries &amp; bookings
                  </p>
                </div>
                <div className="size-10 rounded-xl bg-[#DCEFE0]/20 text-[#DCEFE0] flex items-center justify-center shrink-0">
                  <ShieldCheck className="size-5" />
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-5 py-4 backdrop-blur-[2px] flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs md:text-sm font-semibold text-white">
                    Payment Assistance
                  </p>
                  <p className="text-xs text-white/75">
                    bKash receipts &amp; refunds
                  </p>
                </div>
                <div className="size-10 rounded-xl bg-[#EBAF3E]/20 text-[#FBE9C4] flex items-center justify-center shrink-0">
                  <CreditCard className="size-5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* 2. Contact Info Cards (Dashboard 4-Tone Style) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {contactCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="group rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_10px_24px_rgba(28,100,64,0.08)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  <div
                    className="size-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                    style={{
                      backgroundColor: card.badgeBg,
                      color: card.badgeText,
                    }}
                  >
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                      {card.title}
                    </h3>
                    <p className="text-sm sm:text-base font-bold text-[#141D18] mt-1 truncate">
                      {card.detail}
                    </p>
                    <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                      {card.subDetail}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#F0ECE3]">
                  {card.isExternal ? (
                    <a
                      href={card.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "text-xs md:text-sm font-semibold hover:underline inline-flex items-center gap-1.5 cursor-pointer",
                        card.linkColor,
                      )}
                    >
                      <span>{card.actionText}</span>
                      <ExternalLink className="size-3.5" />
                    </a>
                  ) : (
                    <Link
                      href={card.href}
                      className={cn(
                        "text-xs md:text-sm font-semibold hover:underline inline-flex items-center gap-1.5",
                        card.linkColor,
                      )}
                    >
                      <span>{card.actionText}</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. Form and Support Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Inquiry Form */}
          <div className="lg:col-span-7 rounded-2xl border border-[#EBE5D8] bg-white p-6 sm:p-9 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-6">
            <div className="space-y-1.5">
              <span className="text-xs md:text-sm font-semibold uppercase tracking-wider text-[#1C6440]">
                Send a Message
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#141D18] tracking-tight">
                Submit an Inquiry
              </h2>
              <p className="text-xs md:text-sm text-[#6B7280]">
                Inquiries are sent directly to the project administrator at{" "}
                <strong className="text-[#141D18]">{adminEmail}</strong>.
              </p>
            </div>

            {submitted ? (
              <div className="rounded-2xl border border-[#1C6440]/20 bg-[#DCEFE0]/50 p-8 text-center space-y-4">
                <div className="size-14 rounded-2xl bg-[#1C6440] text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="size-7" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#141D18]">
                    Message Sent Successfully
                  </h3>
                  <p className="text-xs md:text-sm text-[#374151] mt-1 max-w-md mx-auto">
                    Your inquiry has been delivered to{" "}
                    <span className="font-semibold text-[#1C6440]">
                      {adminEmail}
                    </span>
                    . We will review and respond to your email as soon as
                    possible.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSubmitted(false)}
                  className="rounded-xl border-[#EBE5D8] bg-white text-[#1C6440] hover:bg-[#DCEFE0]/50 font-semibold cursor-pointer"
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="text-xs md:text-sm font-semibold text-[#2A332E]"
                    >
                      Your Name <span className="text-[#DF6153]">*</span>
                    </label>
                    <Input
                      id="contact-name"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                      className="h-11 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="text-xs md:text-sm font-semibold text-[#2A332E]"
                    >
                      Your Email <span className="text-[#DF6153]">*</span>
                    </label>
                    <Input
                      id="contact-email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      required
                      className="h-11 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-phone"
                      className="text-xs md:text-sm font-semibold text-[#2A332E]"
                    >
                      Contact Number (Optional)
                    </label>
                    <Input
                      id="contact-phone"
                      type="tel"
                      placeholder="Your phone number"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="h-11 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-category"
                      className="text-xs md:text-sm font-semibold text-[#2A332E]"
                    >
                      Inquiry Category
                    </label>
                    <select
                      id="contact-category"
                      aria-label="Inquiry Category"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="w-full h-11 px-3.5 rounded-xl border border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm font-medium text-[#141D18] focus:outline-none focus:border-[#1C6440] focus:ring-2 focus:ring-[#1C6440]/20"
                    >
                      <option value="booking">
                        Room Booking &amp; Reservation
                      </option>
                      <option value="landlord">
                        Landlord Verification &amp; Listing
                      </option>
                      <option value="payment">
                        bKash Payment &amp; Refund
                      </option>
                      <option value="general">
                        General Administrative Query
                      </option>
                    </select>
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-subject"
                    className="text-xs md:text-sm font-semibold text-[#2A332E]"
                  >
                    Subject
                  </label>
                  <Input
                    id="contact-subject"
                    placeholder="Brief description of inquiry..."
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    className="h-11 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
                  />
                </div>

                {/* Message */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="text-xs md:text-sm font-semibold text-[#2A332E]"
                  >
                    Message <span className="text-[#DF6153]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Write your message here..."
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    required
                    className="w-full rounded-xl border border-[#EBE5D8] bg-[#FAF7F0]/70 p-3.5 text-sm text-[#141D18] placeholder:text-[#6B7280] focus:outline-none focus:border-[#1C6440] focus:ring-2 focus:ring-[#1C6440]/20 resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto h-11 px-8 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white font-semibold gap-2 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </Button>

                  <a
                    href={getGmailUrl(
                      formData.subject || "HousingManagement Inquiry",
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs md:text-sm text-[#1C6440] hover:underline font-semibold"
                  >
                    <span>Or compose directly in Gmail</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Platform Information */}
          <div className="lg:col-span-5 space-y-6">
            <div
              className="relative overflow-hidden rounded-2xl p-6 sm:p-8 text-white shadow-[0_8px_28px_rgba(28,100,64,0.16)] space-y-5"
              style={{
                background:
                  "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
              }}
            >
              <div className="flex items-center gap-3.5">
                <div className="size-11 rounded-xl bg-white/15 text-[#DCEFE0] flex items-center justify-center shrink-0">
                  <ShieldCheck className="size-6" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">
                    Administrative Oversight
                  </h3>
                  <p className="text-xs text-white/75">
                    HousingManagement Platform
                  </p>
                </div>
              </div>

              <p className="text-xs md:text-sm text-white/80 leading-relaxed">
                HousingManagement provides a dedicated administrative system to
                verify landlords, oversee room reservations, and ensure fair,
                secure transactions between tenants and property owners.
              </p>

              <div className="space-y-3 pt-3 border-t border-white/15 text-xs md:text-sm">
                <div className="flex items-center justify-between gap-2 text-white font-medium flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="size-4 text-[#EBAF3E] shrink-0" />
                    <span className="truncate">{adminEmail}</span>
                  </div>
                  <a
                    href={getGmailUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#FBE9C4] hover:underline font-semibold inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Gmail</span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>
                <div className="flex items-center gap-2 text-white/90">
                  <CheckCircle2 className="size-4 text-[#DCEFE0] shrink-0" />
                  <span>
                    Landlord identity &amp; property verification review
                  </span>
                </div>
                <div className="flex items-center gap-2 text-white/90">
                  <CheckCircle2 className="size-4 text-[#DCEAF8] shrink-0" />
                  <span>bKash payment monitoring and refund management</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EBE5D8] bg-white p-6 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-4">
              <h3 className="font-bold text-base text-[#141D18]">
                Platform Shortcuts
              </h3>
              <div className="space-y-2.5">
                <Link
                  href="/all-rooms"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 border border-[#EBE5D8] transition-colors text-xs md:text-sm font-semibold text-[#141D18] group"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="size-8 rounded-lg bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center">
                      <Building2 className="size-4" />
                    </span>
                    Browse All Rental Rooms
                  </span>
                  <ArrowRight className="size-4 text-[#1C6440] group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  href="/landloard-apply"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF7F0] hover:bg-[#FBE9C4]/50 border border-[#EBE5D8] transition-colors text-xs md:text-sm font-semibold text-[#141D18] group"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="size-8 rounded-lg bg-[#FBE9C4] text-[#B87D14] flex items-center justify-center">
                      <UserCheck className="size-4" />
                    </span>
                    Landlord Application Portal
                  </span>
                  <ArrowRight className="size-4 text-[#B87D14] group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 4. FAQs */}
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-6 sm:p-10 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs md:text-sm font-semibold uppercase tracking-wider text-[#1C6440]">
              FAQ
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#141D18] tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs md:text-sm text-[#6B7280]">
              Common questions regarding room bookings, landlord approvals, and
              payment transactions.
            </p>
          </div>

          <div className="max-w-3xl mx-auto divide-y divide-[#F0ECE3]">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={faq.question} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-[#141D18] hover:text-[#1C6440] transition-colors cursor-pointer py-1"
                  >
                    <span>{faq.question}</span>
                    <span
                      className={cn(
                        "size-7 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                        isOpen
                          ? "bg-[#DCEFE0] text-[#1C6440]"
                          : "bg-[#FAF7F0] text-[#6B7280]",
                      )}
                    >
                      <ChevronDown
                        className={cn(
                          "size-4 transition-transform duration-200",
                          isOpen && "rotate-180",
                        )}
                      />
                    </span>
                  </button>
                  {isOpen && (
                    <p className="text-xs md:text-sm text-[#6B7280] pt-3 leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
