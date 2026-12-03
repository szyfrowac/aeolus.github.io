"use client";

import { Mail, MapPin } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";

export default function TermsOfService() {
  const accentColor = "text-haze";

  return (
    <div className="min-h-screen text-fog/85">

      <main className="mx-auto w-full max-w-4xl px-5 pb-24 md:px-8">

        <PageIntro title="Terms of Service" eyebrow="Club policy" measure="Effective Date: April 04, 2026" />
        <div className="mt-4" />

        <div className="space-y-10 leading-relaxed text-fog/85">
          <section>
            <p>
              Please read these Terms of Service carefully before using the Aeolus website and services. Your access to and use of the Service is conditioned on your acceptance of and compliance with these Terms.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="lab-title text-xl md:text-2xl">1. Club Resources</h2>
            <p>
              Aeolus provides access to drone design documentation, software repositories, and workshop schedules. These resources are for the educational use of students at BITS Pilani, Hyderabad Campus. 
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="lab-title text-xl md:text-2xl">2. Intellectual Property</h2>
            <p>
              The Service and its original content, including the Aeolus logo, custom flight controller code, and aerodynamic research, remain the exclusive property of the Club and its members.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="lab-title text-xl md:text-2xl">3. User Responsibilities</h2>
            <ul className="list-disc pl-6 space-y-2 border-l-2 border-gate/30 ml-2">
              <li>You must not use our technical data for commercial gain without explicit permission.</li>
              <li>You agree not to engage in any activity that could damage our UAS hardware or digital infrastructure.</li>
              <li>All flight activities conducted under the Aeolus name must follow DGCA regulations.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="lab-title text-xl md:text-2xl">4. Limitation of Liability</h2>
            <p>
              Aerial robotics involves inherent risks. Aeolus is not responsible for any hardware damage, personal injury, or legal issues arising from the use of designs or code found on this website. <strong>Fly safely and responsibly.</strong>
            </p>
          </section>

          <section className="mt-16 p-8 rounded-sm bg-hull/40 border border-strut backdrop-blur-sm">
            <h2 className="lab-title mb-4 text-xl">Contact Us</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center space-x-3">
                <Mail className={`h-5 w-5 ${accentColor}`} />
                <span className="text-sm">aeolus@hyderabad.bits-pilani.ac.in</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className={`h-5 w-5 ${accentColor}`} />
                <span className="text-sm">F-Block Workshop, BITS Hyderabad</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}