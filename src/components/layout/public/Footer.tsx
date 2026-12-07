import { ArrowRight, Building2, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-[#4A1224] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="size-9 rounded-xl bg-white/15 text-[#F4E1E4] border border-white/15 flex items-center justify-center">
                <Building2 className="size-5" />
              </div>
              <span className="font-bold text-lg tracking-tight text-white">
                Housing<span className="text-[#F6EAD9]">Management</span>
              </span>
            </Link>

            <p className="text-xs md:text-sm text-white/80 leading-relaxed max-w-sm">
              Online rental housing and room reservation platform. Connect with
              verified landlords, book rooms, and complete payments securely
              with bKash.
            </p>

            <div className="flex items-center gap-2 pt-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#F4E1E4] text-xs md:text-sm font-medium border border-white/15">
                <ShieldCheck className="size-4 text-[#C99E64]" />
                <span>Verified Landlord Management</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#F6EAD9]">
              Discover
            </h4>
            <ul className="space-y-2.5 text-xs md:text-sm">
              <li>
                <Link
                  href="/all-rooms"
                  className="text-white/75 hover:text-white transition-colors"
                >
                  All Rental Rooms
                </Link>
              </li>
              <li>
                <Link
                  href="/properties"
                  className="text-white/75 hover:text-white transition-colors"
                >
                  Properties
                </Link>
              </li>
              <li>
                <Link
                  href="/landloard"
                  className="text-white/75 hover:text-white transition-colors"
                >
                  Landlords
                </Link>
              </li>
              <li>
                <Link
                  href="/about-us"
                  className="text-white/75 hover:text-white transition-colors"
                >
                  About Platform
                </Link>
              </li>
            </ul>
          </div>

          {/* For Landlords & Tenants */}
          <div className="space-y-3">
            <h4 className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#F6EAD9]">
              Portals
            </h4>
            <ul className="space-y-2.5 text-xs md:text-sm">
              <li>
                <Link
                  href="/landloard-apply"
                  className="text-white/75 hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <span>Apply as Landlord</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-white/75 hover:text-white transition-colors"
                >
                  User Login
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-white/75 hover:text-white transition-colors"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-white/75 hover:text-white transition-colors"
                >
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#F6EAD9]">
              Administration
            </h4>
            <ul className="space-y-2.5 text-xs md:text-sm text-white/80">
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-[#C99E64] shrink-0" />
                <a
                  href="mailto:milonmondolmd33@gmail.com"
                  className="hover:text-white transition-colors break-all"
                >
                  milonmondolmd33@gmail.com
                </a>
              </li>
              <li className="text-xs md:text-sm text-white/70 leading-relaxed">
                Platform Administrator &amp; Support Contact for
                HousingManagement.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-[#2E0916]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs md:text-sm text-white/75">
          <p>
            &copy; {new Date().getFullYear()} HousingManagement. All rights
            reserved.
          </p>

          <div className="flex items-center gap-6">
            <Link
              href="/about-us"
              className="hover:text-white transition-colors"
            >
              About Us
            </Link>
            <Link
              href="/contact"
              className="hover:text-white transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
