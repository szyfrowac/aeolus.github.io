"use client";

import Link from 'next/link';
import { LifeBuoy, BookOpen, MessageSquare, AlertTriangle, Mail } from "lucide-react";

export default function SupportPage() {

  // Theme Constants
  const textColor = "text-fog";
  const mutedTextColor = "text-haze";
  const accentColor = "text-gate";

  return (
    <div className="min-h-screen text-fog/85">

      <main className="mx-auto w-full max-w-4xl px-4 md:px-6 pt-32 pb-24 md:pt-40">

        {/* Hero Header */}
        <div className="mb-16 border-b border-strut pb-10">
          <h1 className={`text-4xl md:text-5xl font-bold tracking-tight ${textColor} font-display mb-4`}>
            Support Center
          </h1>
          <p className={`${mutedTextColor} text-lg`}>
            Last Updated: April 04, 2026
          </p>
        </div>

        {/* Content Section */}
        <div className="space-y-12 leading-relaxed text-fog/85">
          <section className="bg-hull/30 p-6 rounded-xl border border-strut/50">
            <p>
              Welcome to the Aeolus Support Center. Whether you are a club member working in the workshop or a partner interested in our UAV research, we are here to assist you with technical resources and guidance.
            </p>
          </section>

          {/* FAQ & Documentation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="space-y-4">
              <div className="flex items-center space-x-3 mb-2">
                <LifeBuoy className={`h-6 w-6 ${accentColor}`} />
                <h2 className={`text-2xl font-bold font-display ${textColor}`}>FAQs</h2>
              </div>
              <p className="text-sm">
                Quick answers to common questions about recruitment, workshop hours, and project eligibility can be found in our <Link href="/#join" className={accentColor}>FAQ section</Link>.
              </p>
            </section>

            <section className="space-y-4">
              <div className="flex items-center space-x-3 mb-2">
                <BookOpen className={`h-6 w-6 ${accentColor}`} />
                <h2 className={`text-2xl font-bold font-display ${textColor}`}>Guides</h2>
              </div>
              <p className="text-sm">
                Access step-by-step tutorials on flight controller setup and aerodynamic simulations on our <Link href="/documentation" className={accentColor}>Documentation page</Link>.
              </p>
            </section>
          </div>

          {/* Contact Support */}
          <section className="space-y-6">
            <div className="flex items-center space-x-3 mb-2">
              <MessageSquare className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>Contact the Team</h2>
            </div>
            <div className="bg-hull/50 p-6 rounded-lg border border-strut space-y-4">
              <p>Can’t find what you’re looking for? Reach out to our technical leads:</p>
              <ul className="space-y-3">
                <li className="flex items-center space-x-3">
                  <Mail className={`h-5 w-5 ${accentColor}`} />
                  <a href="mailto:aeolus@hyderabad.bits-pilani.ac.in" className="text-sm font-medium hover:text-gate">aeolus@hyderabad.bits-pilani.ac.in</a>
                </li>
                <li className="text-sm text-haze italic">
                  Response Time: 24-48 business hours.
                </li>
              </ul>
            </div>
          </section>

          {/* Issue Reporting */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <AlertTriangle className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>Report an Issue</h2>
            </div>
            <p>
              Encountered a bug on the site or a safety concern in the workshop? Please notify the Web Team or Safety Officers immediately. Provide project details, screenshots, or logs where applicable.
            </p>
          </section>

          {/* Feedback */}
          <section className="mt-16 p-8 rounded-2xl bg-hull/40 border border-strut backdrop-blur-sm">
            <h2 className={`text-xl font-bold font-display ${textColor} mb-4`}>Feedback</h2>
            <p className="text-sm mb-4">
              We are constantly optimizing our digital tools and workshop protocols. Share your suggestions with the Nucleus team to help us improve.
            </p>
            {/* Wrap the button in an anchor tag for external redirection */}
            <a href="mailto:aeolus@hyderabad.bits-pilani.ac.in?subject=Website%20feedback" className="inline-block rounded border border-gate/60 px-4 py-2 font-display text-sm font-medium text-gate hover:bg-gate/10">
                Email your feedback
            </a>
          </section>
        </div>
      </main>
    </div>
  );
}