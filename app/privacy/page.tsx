"use client";

import { Mail, Shield, Lock, Eye, Globe } from "lucide-react";

export default function PrivacyPolicy() {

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
            Privacy Policy
          </h1>
          <p className={`${mutedTextColor} text-lg`}>
            Effective Date: April 04, 2026
          </p>
        </div>

        {/* Content Section */}
        <div className="space-y-12 leading-relaxed text-fog/85">
          <section className="bg-hull/30 p-6 rounded-xl border border-strut/50">
            <p>
              At <strong>Aeolus</strong>, we are committed to protecting the privacy of our members, students, and website visitors. This policy outlines how we handle data collected through our digital platforms and workshop operations at BITS Pilani, Hyderabad Campus.
            </p>
          </section>

          {/* Data Collection */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <Eye className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>1. Data We Collect</h2>
            </div>
            <p>We collect information necessary to manage club operations and project collaborations:</p>
            <ul className="list-disc pl-6 space-y-2 border-l-2 border-gate/30 ml-2">
              <li><strong>Personal Identification:</strong> Name, BITS email address, and discipline for membership and recruitment.</li>
              <li><strong>Technical Data:</strong> Information provided during workshop registrations or project submissions.</li>
              <li><strong>Usage Information:</strong> IP addresses and browser types collected automatically to improve website performance.</li>
            </ul>
          </section>

          {/* Usage */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <Shield className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>2. How We Use Data</h2>
            </div>
            <p>Your data is used solely for the following club-related purposes:</p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <li className="bg-hull/50 p-4 rounded-lg border border-strut">Facilitating recruitment and team placements.</li>
              <li className="bg-hull/50 p-4 rounded-lg border border-strut">Sending project updates and workshop notifications.</li>
              <li className="bg-hull/50 p-4 rounded-lg border border-strut">Maintaining workshop security and resource logs.</li>
              <li className="bg-hull/50 p-4 rounded-lg border border-strut">Analyzing website traffic to optimize our technical blog.</li>
            </ul>
          </section>

          {/* Security */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <Lock className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>3. Data Security</h2>
            </div>
            <p>
              We implement industry-standard security measures to protect your information. Membership data is stored within secured university-linked databases, and we do not sell or share personal data with third-party commercial entities.
            </p>
          </section>

          {/* International */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <Globe className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>4. Cookies & Tracking</h2>
            </div>
            <p>
              Our technical blog uses cookies to remember your theme preferences (Dark/Light mode) and to provide basic analytics on which research posts are most engaging to our readers.
            </p>
          </section>

          {/* Contact Section */}
          <section className="mt-16 p-8 rounded-2xl bg-hull/40 border border-strut backdrop-blur-sm">
            <h2 className={`text-xl font-bold font-display ${textColor} mb-4`}>Data Privacy Concerns?</h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gate/10 rounded-lg">
                  <Mail className={`h-5 w-5 ${accentColor}`} />
                </div>
                <span className="text-sm">aeolus@hyderabad.bits-pilani.ac.in</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gate/10 rounded-lg text-haze">
                  <Lock className="h-5 w-5" />
                </div>
                <span className="text-sm">Attn: Club President, BITS Hyderabad</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}