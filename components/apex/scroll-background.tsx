'use client'

import Image from 'next/image'
import { motion, useMotionTemplate, useScroll, useSpring, useTransform } from 'motion/react'

export function ScrollBackground() {
  const { scrollY } = useScroll()
  const smooth = useSpring(scrollY, { stiffness: 120, damping: 30, mass: 0.4 })

  const blur = useTransform(smooth, [0, 700], [0, 48])
  const scale = useTransform(smooth, [0, 700], [1.04, 1.18])
  const shade = useTransform(smooth, [0, 700], [0.15, 0.55])
  const filter = useMotionTemplate`blur(${blur}px)`

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        className="absolute inset-0"
        style={{ filter, scale }}
        initial={{ opacity: 0, scale: 1.15 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <Image
          src="/images/hero.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_center]"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
      <motion.div className="absolute inset-0 bg-background" style={{ opacity: shade }} />
    </div>
  )
}
