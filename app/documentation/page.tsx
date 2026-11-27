"use client";

import dynamic from "next/dynamic";
import { Cpu, Wind, ShieldAlert, Code2, ChevronRight } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";

const DronePropLottie = dynamic(
  () => import("@/components/site/drone-lottie").then((m) => m.DronePropLottie),
  { ssr: false }
);

export default function DocumentationPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 md:px-8">
      <PageIntro title="Technical documentation" eyebrow="Flight Stack & SOPs" accent="led">
        Standard operating procedures, design guidelines, and software stack specifications for Aeolus aerial systems.
      </PageIntro>

      <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
        {/* Sidebar Index + Live Bench Status */}
        <div className="space-y-6 md:col-span-1">
          <div className="sticky top-24 space-y-5">
            <div className="rounded-xl border border-strut bg-hull/60 p-6">
              <h2 className="mb-4 font-display text-xs font-bold uppercase tracking-widest text-haze">Index</h2>
              <ul className="space-y-3 text-sm">
                <li>
                  <a href="#mechanical" className="group flex items-center text-fog/85 hover:text-gate">
                    <ChevronRight className="mr-2 h-3 w-3 opacity-0 transition-all group-hover:opacity-100" /> Airframe
                    Design
                  </a>
                </li>
                <li>
                  <a href="#avionics" className="group flex items-center text-fog/85 hover:text-gate">
                    <ChevronRight className="mr-2 h-3 w-3 opacity-0 transition-all group-hover:opacity-100" /> Flight
                    Controller
                  </a>
                </li>
                <li>
                  <a href="#software" className="group flex items-center text-fog/85 hover:text-gate">
                    <ChevronRight className="mr-2 h-3 w-3 opacity-0 transition-all group-hover:opacity-100" /> ROS2
                    &amp; Simulation
                  </a>
                </li>
                <li>
                  <a href="#safety" className="group flex items-center text-fog/85 hover:text-gate">
                    <ChevronRight className="mr-2 h-3 w-3 opacity-0 transition-all group-hover:opacity-100" /> Safety
                    Protocols
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-strut bg-hull/40 p-4">
              <DronePropLottie size={52} label="Quadrotor motor spin telemetry animation" />
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-wider text-led">Bench Telemetry</p>
                <p className="mt-0.5 text-xs leading-relaxed text-haze">
                  Hover the rotor icon to test 4-in-1 ESC spin-up direction (props off on bench).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="space-y-16 md:col-span-2">
          <section id="mechanical" className="scroll-mt-24 space-y-4">
            <div className="mb-4 flex items-center gap-3 text-fog">
              <Wind className="h-6 w-6 text-gate" />
              <h2 className="font-display text-2xl font-bold">Mechanical Engineering</h2>
            </div>
            <p className="leading-relaxed text-haze">
              Aeolus frames are designed for high strength-to-weight ratios. We primarily utilize 3K Carbon Fiber and
              3D-printed TPU for vibration dampening.
            </p>
            <div className="rounded-lg border border-strut bg-hull/50 p-4 text-sm">
              <p className="mb-2 font-bold text-gate">Design Standards:</p>
              <ul className="list-disc space-y-1 pl-5 text-haze">
                <li>Standard 5-inch Racing Quad geometry</li>
                <li>Structural stress analysis using SolidWorks Simulation</li>
                <li>Tolerance standards for motor mount holes (M3 standard)</li>
              </ul>
            </div>
          </section>

          <section id="avionics" className="scroll-mt-24 space-y-4">
            <div className="mb-4 flex items-center gap-3 text-fog">
              <Cpu className="h-6 w-6 text-gate" />
              <h2 className="font-display text-2xl font-bold">Avionics &amp; Electronics</h2>
            </div>
            <p className="leading-relaxed text-haze">
              Our flight stacks are built on high-performance STM32-based controllers. Reliability in power distribution
              and EMI shielding is critical.
            </p>
            <div className="rounded-lg border border-strut bg-hull/40 p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-haze">Stack Specification</span>
              <p className="mt-1 text-fog/85">
                PX4 / ArduPilot compatible hardware with ELRS 2.4GHz for ultra-low latency control links.
              </p>
            </div>
          </section>

          <section id="software" className="scroll-mt-24 space-y-4">
            <div className="mb-4 flex items-center gap-3 text-fog">
              <Code2 className="h-6 w-6 text-gate" />
              <h2 className="font-display text-2xl font-bold">Software Stack</h2>
            </div>
            <p className="leading-relaxed text-haze">
              Autonomous navigation is handled via onboard companion computers running ROS2.
            </p>
            <ul className="space-y-2 text-sm text-haze">
              <li className="flex items-start gap-2">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-led" />
                <span>
                  <strong className="text-fog">Environment:</strong> Ubuntu 22.04 LTS
                </span>
              </li>
              <li className="flex items-start gap-2">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-led" />
                <span>
                  <strong className="text-fog">Framework:</strong> ROS2 Humble
                </span>
              </li>
              <li className="flex items-start gap-2">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-led" />
                <span>
                  <strong className="text-fog">Simulation:</strong> Gazebo Garden / SITL
                </span>
              </li>
            </ul>
          </section>

          <section id="safety" className="scroll-mt-24 space-y-4">
            <div className="mb-4 flex items-center gap-3 text-fog">
              <ShieldAlert className="h-6 w-6 text-gate" />
              <h2 className="font-display text-2xl font-bold">Safety Protocols</h2>
            </div>
            <div className="border-l-2 border-red-500/60 py-2 pl-6">
              <p className="mb-1 text-sm font-bold text-red-400">Pre-Arm Requirement</p>
              <p className="text-sm text-haze">
                Props must be removed for all bench testing involving motor signal calibration. No exceptions.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
