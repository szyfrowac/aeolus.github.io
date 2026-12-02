"use client";

import { Landmark, Ban, AlertCircle, Mail } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";

export default function RefundPolicy() {
  const accentColor = "text-haze";

  return (
    <div className="min-h-screen text-fog/85">

      <main className="mx-auto w-full max-w-4xl px-5 pb-24 md:px-8">

        <PageIntro title="Refund Policy" eyebrow="Club policy" measure="Last Updated: April 04, 2026" />
        <div className="mt-4" />

        {/* Content Section */}
        <div className="space-y-12 leading-relaxed text-fog/85">
          <section className="lab-card p-6">
            <p>
              This policy outlines the financial terms for workshops, events, and merchandise organized by <strong>Aeolus</strong> at BITS Pilani, Hyderabad Campus. Because our primary payment gateway is integrated with the university’s SWD system, specific constraints apply.
            </p>
          </section>

          {/* SWD Integration */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <Landmark className={`h-6 w-6 ${accentColor}`} />
              <h2 className="lab-title text-xl md:text-2xl">1. SWD Portal Payments</h2>
            </div>
            <p>
              Most financial transactions (workshop registrations, club fees, competition entries) are processed through the official <strong>BITS Pilani SWD Website</strong>.
            </p>
            <ul className="list-disc pl-6 space-y-2 border-l-2 border-gate/30 ml-2">
              <li>Payments made via SWD are subject to the university’s central financial policies.</li>
              <li>Aeolus does not receive “direct cash” for these transactions; funds are managed by the Student Welfare Division.</li>
              <li>Requests for refunds for SWD transactions must be directed to the SWD office, and their decision is final.</li>
            </ul>
          </section>

          {/* Non-Refundable Policy */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <Ban className={`h-6 w-6 ${accentColor}`} />
              <h2 className="lab-title text-xl md:text-2xl">2. Non-Refundable Status</h2>
            </div>
            <p>
              Unless explicitly stated otherwise at the time of purchase, all registrations for Aeolus workshops and events are <strong>non-refundable</strong>.
            </p>
            <div className="bg-hull/50 p-5 rounded-sm border border-strut">
              <p className="text-sm text-haze italic">
                Reasoning: Funds collected are immediately allocated for procurement of drone components, safety equipment, and logistics required for the event. Once materials are purchased based on registration counts, we cannot issue reversals.
              </p>
            </div>
          </section>

          {/* Exceptional Cases */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <AlertCircle className={`h-6 w-6 ${accentColor}`} />
              <h2 className="lab-title text-xl md:text-2xl">3. Exceptional Circumstances</h2>
            </div>
            <p>
              In the rare event that Aeolus or SWD BPC decides to issue a refund (e.g., event cancellation or double billing), the process will be handled as follows:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Refunds will only be processed if Aeolus receives the corresponding funds from SWD BPC for that specific reversal.</li>
              <li>Approved refunds may take 10-15 business days to reflect in your account or mess bill balance, depending on SWD processing cycles.</li>
            </ul>
          </section>

          {/* Contact Box */}
          <section className="mt-16 p-8 rounded-sm bg-hull/40 border border-strut backdrop-blur-sm">
            <h2 className="lab-title mb-4 text-xl">Dispute a Transaction?</h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gate/10 rounded-sm">
                  <Mail className={`h-5 w-5 ${accentColor}`} />
                </div>
                <span className="text-sm">aeolus@hyderabad.bits-pilani.ac.in</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gate/10 rounded-sm text-haze">
                  <Landmark className="h-5 w-5" />
                </div>
                <span className="text-sm">SWD Office, BITS Pilani Hyderabad</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}