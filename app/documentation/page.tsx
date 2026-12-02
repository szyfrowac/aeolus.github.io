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
      <PageIntro title="Technical docs" eyebrow="Flight stack & procedures" measure="4 sections · read before you fly">
        How we design frames, wire flight controllers, run the software, and stay safe on the bench. Start here before
        your first build.
      </PageIntro>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
        {/* Sidebar Index + Live Bench Status */}
        <div className="space-y-6 md:col-span-1">
          <div className="sticky top-24 space-y-5">
            <div className="lab-card p-6">
              <h2 className="lab-label mb-4 text-haze">Index</h2>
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

            <div className="lab-card flex items-center gap-4 p-4">
              <DronePropLottie size={52} label="Quadrotor motor spin telemetry animation" />
              <div>
                <p className="lab-label text-fog/90">Bench check</p>
                <p className="mt-0.5 text-xs leading-relaxed text-haze">
                  Hover the rotor icon to test 4-in-1 ESC spin-up direction (props off on bench).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="space-y-16 md:col-span-2">
          <section data-reveal id="mechanical" className="scroll-mt-24 space-y-4">
            <div className="mb-4 flex items-end justify-between gap-3 border-b border-strut pb-4 text-fog">
              <h2 className="lab-title text-2xl md:text-3xl">Mechanical Engineering</h2>
              <span className="flex items-center gap-2 font-mono text-xs text-haze">
                <Wind className="h-4 w-4" /> 07.1
              </span>
            </div>
            <p className="leading-relaxed text-haze">
              Aeolus frames are designed for high strength-to-weight ratios. We primarily utilize 3K Carbon Fiber and
              3D-printed TPU for vibration dampening.
            </p>
            <div className="lab-card p-4 text-sm">
              <p className="lab-label mb-3 text-fog/90">Design standards</p>
              <ul className="list-disc space-y-1 pl-5 text-haze">
                <li>Standard 5-inch Racing Quad geometry</li>
                <li>Structural stress analysis using SolidWorks Simulation</li>
                <li>Tolerance standards for motor mount holes (M3 standard)</li>
              </ul>
            </div>
          </section>

          <section data-reveal id="avionics" className="scroll-mt-24 space-y-4">
            <div className="mb-4 flex items-end justify-between gap-3 border-b border-strut pb-4 text-fog">
              <h2 className="lab-title text-2xl md:text-3xl">Avionics &amp; Electronics</h2>
              <span className="flex items-center gap-2 font-mono text-xs text-haze">
                <Cpu className="h-4 w-4" /> 07.2
              </span>
            </div>
            <p className="leading-relaxed text-haze">
              Our flight stacks are built on high-performance STM32-based controllers. Reliability in power distribution
              and EMI shielding is critical.
            </p>
            <div className="lab-card p-4">
              <span className="lab-label text-haze">Stack specification</span>
              <p className="mt-1 text-fog/85">
                PX4 / ArduPilot compatible hardware with ELRS 2.4GHz for ultra-low latency control links.
              </p>
            </div>
          </section>

          <section data-reveal id="software" className="scroll-mt-24 space-y-4">
            <div className="mb-4 flex items-end justify-between gap-3 border-b border-strut pb-4 text-fog">
              <h2 className="lab-title text-2xl md:text-3xl">Software Stack</h2>
              <span className="flex items-center gap-2 font-mono text-xs text-haze">
                <Code2 className="h-4 w-4" /> 07.3
              </span>
            </div>
            <p className="leading-relaxed text-haze">
              Autonomous navigation is handled via onboard companion computers running ROS2.
            </p>
            <ul className="space-y-2 text-sm text-haze">
              <li className="flex items-start gap-2">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-haze" />
                <span>
                  <strong className="text-fog">Environment:</strong> Ubuntu 22.04 LTS
                </span>
              </li>
              <li className="flex items-start gap-2">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-haze" />
                <span>
                  <strong className="text-fog">Framework:</strong> ROS2 Humble
                </span>
              </li>
              <li className="flex items-start gap-2">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-haze" />
                <span>
                  <strong className="text-fog">Simulation:</strong> Gazebo Garden / SITL
                </span>
              </li>
            </ul>
          </section>

          <section data-reveal id="safety" className="scroll-mt-24 space-y-4">
            <div className="mb-4 flex items-end justify-between gap-3 border-b border-strut pb-4 text-fog">
              <h2 className="lab-title text-2xl md:text-3xl">Safety Protocols</h2>
              <span className="flex items-center gap-2 font-mono text-xs text-haze">
                <ShieldAlert className="h-4 w-4" /> 07.4
              </span>
            </div>
            <div className="border-l-2 border-gate py-2 pl-6">
              <p className="lab-label mb-2 text-gate">Pre-arm rule</p>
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
