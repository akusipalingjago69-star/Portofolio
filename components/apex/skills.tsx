'use client'

import { motion } from 'motion/react'
import { education, languages, skills } from '@/lib/resume'
import { Reveal, easeOut } from './reveal'

export function Skills() {
  return (
    <section id="skills" className="flex scroll-mt-24 flex-col gap-16 py-24">
      <div className="flex flex-col gap-8">
        <Reveal>
          <h2 className="text-5xl font-semibold tracking-tight text-primary">Skills &amp; Tools</h2>
        </Reveal>
        <motion.ul
          className="flex flex-wrap gap-3"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          variants={{ show: { transition: { staggerChildren: 0.04 } } }}
        >
          {skills.map((skill) => (
            <motion.li
              key={skill}
              variants={{
                hidden: { opacity: 0, y: 20, scale: 0.8 },
                show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: easeOut } },
              }}
              whileHover={{ y: -3 }}
              className="cursor-default rounded-full border border-border bg-card/60 px-4 py-2 text-sm font-semibold backdrop-blur-md transition-colors hover:border-primary hover:text-primary"
            >
              {skill}
            </motion.li>
          ))}
        </motion.ul>
      </div>

      <div className="grid grid-cols-1 gap-12 sm:grid-cols-2">
        <Reveal className="flex flex-col gap-5">
          <h3 className="text-2xl font-semibold tracking-tight text-primary">Languages</h3>
          <ul className="flex flex-col gap-3">
            {languages.map((lang) => (
              <li key={lang} className="text-base font-semibold">
                {lang}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col gap-5">
          <h3 className="text-2xl font-semibold tracking-tight text-primary">Education &amp; Certificates</h3>
          <ul className="flex flex-col gap-5">
            {education.map((item) => (
              <li key={item.title} className="flex flex-col gap-1">
                <span className="text-base font-semibold">{item.title}</span>
                <span className="text-sm leading-relaxed text-muted-foreground">{item.detail}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
