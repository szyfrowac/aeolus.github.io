"use client";

import { Cpu, Wind, ShieldAlert, Code2, ChevronRight } from "lucide-react";

export default function DocumentationPage() {

  return (
    <div className="min-h-screen text-fog/85">

      <main className="mx-auto max-w-5xl px-6 pt-32 pb-24 md:pt-40">

        {/* Page Heading */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold font-display text-fog mb-4">
            Technical Documentation
          </h1>
          <p className="text-haze max-w-2xl text-lg leading-relaxed">
            Standard operating procedures, design guidelines, and software stack specifications for Aeolus aerial systems.
          </p>
        </div>

        {/* Technical Sections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Sidebar-style Index (Functional) */}
          <div className="md:col-span-1 space-y-6">
            <div className="p-6 rounded-xl border border-strut bg-night/50 sticky top-24">
              <h3 className="text-xs uppercase tracking-widest font-bold text-haze mb-4 font-display">Index</h3>
              <ul className="space-y-3 text-sm">
                <li><a href="#mechanical" className="flex items-center text-fog/85 hover:text-gate group"><ChevronRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transition-all" /> Airframe Design</a></li>
                <li><a href="#avionics" className="flex items-center text-fog/85 hover:text-gate group"><ChevronRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transition-all" /> Flight Controller</a></li>
                <li><a href="#software" className="flex items-center text-fog/85 hover:text-gate group"><ChevronRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transition-all" /> ROS2 & Simulation</a></li>
                <li><a href="#safety" className="flex items-center text-fog/85 hover:text-gate group"><ChevronRight className="h-3 w-3 mr-2 opacity-0 group-hover:opacity-100 transition-all" /> Safety Protocols</a></li>
              </ul>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="md:col-span-2 space-y-16">
            
            {/* Mechanical Section */}
            <section id="mechanical" className="space-y-4 scroll-mt-24">
              <div className="flex items-center gap-3 text-fog mb-4">
                <Wind className="h-6 w-6 text-gate" />
                <h2 className="text-2xl font-bold font-display">Mechanical Engineering</h2>
              </div>
              <p className="text-haze leading-relaxed">
                Aeolus frames are designed for high strength-to-weight ratios. We primarily utilize 3K Carbon Fiber and 3D-printed TPU for vibration dampening.
              </p>
              <div className="p-4 rounded-lg bg-night border border-strut text-sm">
                <p className="text-gate font-bold mb-2">Design Standards:</p>
                <ul className="list-disc pl-5 space-y-1 text-haze">
                  <li>Standard 5-inch Racing Quad geometry</li>
                  <li>Structural stress analysis using SolidWorks Simulation</li>
                  <li>Tolerance standards for motor mount holes (M3 standard)</li>
                </ul>
              </div>
            </section>

            {/* Avionics Section */}
            <section id="avionics" className="space-y-4 scroll-mt-24">
              <div className="flex items-center gap-3 text-fog mb-4">
                <Cpu className="h-6 w-6 text-gate" />
                <h2 className="text-2xl font-bold font-display">Avionics & Electronics</h2>
              </div>
              <p className="text-haze leading-relaxed">
                Our flight stacks are built on high-performance STM32-based controllers. Reliability in power distribution and EMI shielding is critical.
              </p>
              <div className="grid grid-cols-1 gap-4">
                 <div className="p-4 rounded-lg border border-strut bg-night/30">
                    <span className="text-xs font-bold text-haze uppercase tracking-widest">Stack Specification</span>
                    <p className="text-fog/85 mt-1">PX4 / ArduPilot compatible hardware with ELRS 2.4GHz for ultra-low latency control links.</p>
                 </div>
              </div>
            </section>

            {/* Software Section */}
            <section id="software" className="space-y-4 scroll-mt-24">
              <div className="flex items-center gap-3 text-fog mb-4">
                <Code2 className="h-6 w-6 text-gate" />
                <h2 className="text-2xl font-bold font-display">Software Stack</h2>
              </div>
              <p className="text-haze leading-relaxed">
                Autonomous navigation is handled via onboard companion computers running ROS2.
              </p>
              <ul className="space-y-2 text-sm text-haze">
                <li className="flex items-start gap-2"><div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" /> <strong>Environment:</strong> Ubuntu 22.04 LTS</li>
                <li className="flex items-start gap-2"><div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" /> <strong>Framework:</strong> ROS2 Humble</li>
                <li className="flex items-start gap-2"><div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" /> <strong>Simulation:</strong> Gazebo Garden / SITL</li>
              </ul>
            </section>

            {/* Safety Section */}
            <section id="safety" className="space-y-4 scroll-mt-24">
              <div className="flex items-center gap-3 text-fog mb-4">
                <ShieldAlert className="h-6 w-6 text-gate" />
                <h2 className="text-2xl font-bold font-display">Safety Protocols</h2>
              </div>
              <div className="border-l-2 border-red-500/50 pl-6 py-2">
                <p className="text-sm font-bold text-red-400 mb-1">Pre-Arm Requirement</p>
                <p className="text-haze text-sm">Props must be removed for all bench testing involving motor signal calibration. No exceptions.</p>
              </div>
            </section>

          </div>
        </div>
      </main>
    </div>
  );
}