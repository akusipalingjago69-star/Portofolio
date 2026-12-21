'use client'

import { MotionConfig } from 'motion/react'
import { ScrollBackground } from '@/components/apex/scroll-background'
import { TopBar } from '@/components/apex/top-bar'
import { Hero } from '@/components/apex/hero'
import { Summary } from '@/components/apex/summary'
import { Experience } from '@/components/apex/experience'
import { Skills } from '@/components/apex/skills'
import { LinksSection } from '@/components/apex/links-section'
import { DockNav } from '@/components/apex/dock-nav'

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollBackground />
      <TopBar />
      <main className="relative z-10 mx-auto max-w-6xl px-5 md:px-10">
        <div className="max-w-xl">
          <Hero />
          <Summary />
          <Experience />
          <Skills />
          <LinksSection />
        </div>
      </main>
      <DockNav />
    </MotionConfig>
  )
}
