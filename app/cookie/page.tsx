"use client";

import { Cookie, ShieldCheck, Settings, Info } from "lucide-react";

export default function CookiePolicy() {

  // Theme Constants
  const textColor = "text-fog";
  const mutedTextColor = "text-haze";
  const accentColor = "text-gate";

  return (
    <div className="min-h-screen text-fog/85">

      <main className="mx-auto w-full max-w-4xl px-4 md:px-6 pt-32 pb-24 md:pt-40">

        {/* Header Section */}
        <div className="mb-16 border-b border-strut pb-10">
          <h1 className={`text-4xl md:text-5xl font-bold tracking-tight ${textColor} font-display mb-4`}>
            Cookie Policy
          </h1>
          <p className={`${mutedTextColor} text-lg`}>
            Last Updated: April 04, 2026
          </p>
        </div>

        {/* Content Section */}
        <div className="space-y-12 leading-relaxed text-fog/85">
          <section className="bg-hull/30 p-6 rounded-xl border border-strut/50">
            <p>
              This Cookie Policy explains how <strong>Aeolus</strong> uses cookies and similar technologies to recognize you when you visit our website. It explains what these technologies are and why we use them, as well as your rights to control our use of them.
            </p>
          </section>

          {/* What are Cookies */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <Info className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>1. What are Cookies?</h2>
            </div>
            <p>
              Cookies are small data files that are placed on your computer or mobile device when you visit a website. Cookies are widely used by website owners in order to make their websites work, or to work more efficiently, as well as to provide reporting information.
            </p>
          </section>

          {/* Why we use them */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <Settings className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>2. Why We Use Cookies</h2>
            </div>
            <p>We use first-party and third-party cookies for several reasons:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-hull/50 p-5 rounded-lg border border-strut">
                <h3 className={`${textColor} font-bold mb-2`}>Essential Cookies</h3>
                <p className="text-sm text-haze">Strictly necessary to provide you with services available through our Website, such as theme persistence (Dark Mode).</p>
              </div>
              <div className="bg-hull/50 p-5 rounded-lg border border-strut">
                <h3 className={`${textColor} font-bold mb-2`}>Analytics Cookies</h3>
                <p className="text-sm text-haze">Help us understand how our technical blogs are being read so we can improve our drone research content.</p>
              </div>
            </div>
          </section>

          {/* Security */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <ShieldCheck className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>3. Safety & Privacy</h2>
            </div>
            <p>
              Cookies used by Aeolus do not store sensitive personal information like your BITS ID password or private project files. They are primarily used to enhance the user experience and ensure the website operates smoothly during high-traffic recruitment cycles.
            </p>
          </section>

          {/* Control */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3 mb-2">
              <Cookie className={`h-6 w-6 ${accentColor}`} />
              <h2 className={`text-2xl font-bold font-display ${textColor}`}>4. Controlling Cookies</h2>
            </div>
            <p>
              You have the right to decide whether to accept or reject cookies. You can set or amend your web browser controls to accept or refuse cookies. If you choose to reject cookies, you may still use our website though your access to some functionality and areas may be restricted.
            </p>
          </section>

          {/* Contact Box */}
          <section className="mt-16 p-8 rounded-2xl bg-hull/40 border border-strut backdrop-blur-sm">
            <h2 className={`text-xl font-bold font-display ${textColor} mb-4`}>Questions about our usage?</h2>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gate/10 rounded-lg">
                <Settings className={`h-5 w-5 ${accentColor}`} />
              </div>
              <span className="text-sm">Reach out to the Web Development team at: aeolus@hyderabad.bits-pilani.ac.in</span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}