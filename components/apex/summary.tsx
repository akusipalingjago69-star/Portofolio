'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { summary } from '@/lib/resume'
import { Reveal } from './reveal'

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {children}&nbsp;
    </motion.span>
  )
}

function ScrollQuote({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] })
  const words = text.split(' ')
  const barScale = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <div className="relative pl-8">
      <span className="absolute inset-y-0 left-0 w-0.5 bg-muted" aria-hidden="true" />
      <motion.span
        className="absolute inset-y-0 left-0 w-0.5 origin-top bg-primary"
        style={{ scaleY: barScale }}
        aria-hidden="true"
      />
      <p ref={ref} className="text-3xl font-semibold leading-tight tracking-tight text-balance md:text-4xl">
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {words.map((word, i) => (
            <Word key={`${word}-${i}`} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
              {word}
            </Word>
          ))}
        </span>
      </p>
    </div>
  )
}

export function Summary() {
  return (
    <section id="summary" className="flex scroll-mt-24 flex-col gap-10 py-24">
      <Reveal>
        <h2 className="text-5xl font-semibold tracking-tight text-primary">Summary</h2>
      </Reveal>
      <div className="flex flex-col gap-6">
        {summary.paragraphs.map((p, i) => (
          <Reveal key={i} delay={i * 0.1}>
            <p className="text-base leading-relaxed md:text-lg md:leading-relaxed">{p}</p>
          </Reveal>
        ))}
      </div>
      <ScrollQuote text={summary.quote} />
    </section>
  )
}
