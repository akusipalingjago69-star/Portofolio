'use client'

import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import { profile } from '@/lib/resume'

export function TopBar() {
  const { scrollY } = useScroll()
  const statusOpacity = useTransform(scrollY, [0, 200], [1, 0])
  const statusY = useTransform(scrollY, [0, 200], [0, -16])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 md:px-10 md:py-8">
        <motion.div
          className="flex items-center gap-2.5 text-base font-semibold"
          style={{ opacity: statusOpacity, y: statusY }}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-online opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-online" />
          </span>
          {profile.status}
        </motion.div>

        <motion.a
          href={profile.cvUrl}
          download
          className="group pointer-events-auto relative flex items-center gap-2 overflow-hidden rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground md:px-9"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          <span>Download CV</span>
          <span className="relative flex size-4 overflow-hidden">
            <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-full" aria-hidden="true" />
            <ArrowDown className="absolute size-4 -translate-y-full transition-transform duration-300 group-hover:translate-y-0" aria-hidden="true" />
          </span>
        </motion.a>
      </div>
    </header>
  )
}
