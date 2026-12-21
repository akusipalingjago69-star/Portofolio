'use client'

import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { jobs, type Job } from '@/lib/resume'
import { ProjectCard } from './project-card'
import { Reveal, easeOut } from './reveal'

function JobEntry({ job }: { job: Job }) {
  return (
    <article className="relative flex flex-col gap-8 pb-20 pl-8 md:pl-10">
      <motion.span
        className="absolute -left-1.5 top-2.5 size-3 rounded-full bg-primary"
        initial={{ scale: 0 }}
        whileInView={{ scale: [0, 1.6, 1] }}
        viewport={{ once: true, margin: '0px 0px -40% 0px' }}
        transition={{ duration: 0.6, ease: easeOut }}
        aria-hidden="true"
      />
      <Reveal className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 className="text-2xl font-semibold uppercase tracking-tight text-primary md:text-3xl">{job.role}</h3>
          <span className="text-lg font-semibold text-primary">{job.period}</span>
        </div>
        <p className="text-base text-foreground/90">{job.company}</p>
      </Reveal>

      <Reveal delay={0.1}>
        <p className="text-base leading-relaxed md:text-lg md:leading-relaxed">{job.summary}</p>
      </Reveal>

      {job.projects.length > 0 && (
        <div className="flex flex-col gap-4">
          <Reveal>
            <h4 className="text-base font-semibold text-primary">Selected Projects</h4>
          </Reveal>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {job.projects.map((project, i) => (
              <ProjectCard key={project.title} project={project} index={i} />
            ))}
          </div>
        </div>
      )}

      <ul className="flex flex-col gap-4">
        {job.highlights.map((item, i) => (
          <motion.li
            key={item}
            className="flex gap-2 text-base leading-relaxed"
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{ duration: 0.6, delay: i * 0.06, ease: easeOut }}
          >
            <span className="text-primary" aria-hidden="true">
              {'—'}
            </span>
            {item}
          </motion.li>
        ))}
      </ul>
    </article>
  )
}

export function Experience() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 60%', 'end 60%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 })

  return (
    <section id="experience" className="flex scroll-mt-24 flex-col gap-12 py-24">
      <Reveal>
        <h2 className="text-5xl font-semibold tracking-tight text-primary">Work Experience</h2>
      </Reveal>
      <div ref={ref} className="relative">
        <span className="absolute inset-y-0 left-0 w-px bg-border" aria-hidden="true" />
        <motion.span
          className="absolute inset-y-0 left-0 w-px origin-top bg-primary"
          style={{ scaleY: progress }}
          aria-hidden="true"
        />
        {jobs.map((job) => (
          <JobEntry key={job.company} job={job} />
        ))}
      </div>
    </section>
  )
}
