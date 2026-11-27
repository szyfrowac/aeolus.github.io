"use client";

import { Landmark, Ban, AlertCircle, Mail } from "lucide-react";

export default function RefundPolicy() {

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
            Refund Policy
          </h1>
          <p className={`${mutedTextColor} text-lg`}>
            Last Updated: April 04, 2026
          </p>
        </div>

        {/* Content Section */}
        <div className="space-y-12 leading-relaxed text-fog/85">
          <section className="bg-hull/30 p-6 rounded-xl border border-strut/50">
            <p>
              This policy outlines the financial terms for workshops, events, and merchandise organized by <strong>Aeolus</strong> at BITS Pilani, Hyderabad Campus. Because our primary payment gateway is integrated with the university’s SWD system, specific constraints apply.
            </p>
          </section>

          {/* SWD Integration */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <Landmark className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>1. SWD Portal Payments</h2>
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
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>2. Non-Refundable Status</h2>
            </div>
            <p>
              Unless explicitly stated otherwise at the time of purchase, all registrations for Aeolus workshops and events are <strong>non-refundable</strong>.
            </p>
            <div className="bg-hull/50 p-5 rounded-lg border border-strut">
              <p className="text-sm text-haze italic">
                Reasoning: Funds collected are immediately allocated for procurement of drone components, safety equipment, and logistics required for the event. Once materials are purchased based on registration counts, we cannot issue reversals.
              </p>
            </div>
          </section>

          {/* Exceptional Cases */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <AlertCircle className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>3. Exceptional Circumstances</h2>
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
          <section className="mt-16 p-8 rounded-2xl bg-hull/40 border border-strut backdrop-blur-sm">
            <h2 className={`text-xl font-bold font-display ${textColor} mb-4`}>Dispute a Transaction?</h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gate/10 rounded-lg">
                  <Mail className={`h-5 w-5 ${accentColor}`} />
                </div>
                <span className="text-sm">aeolus@hyderabad.bits-pilani.ac.in</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gate/10 rounded-lg text-haze">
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