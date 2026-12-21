'use client'

import Image from 'next/image'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import type { Project } from '@/lib/resume'
import { easeOut } from './reveal'

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <motion.a
      href={project.href}
      className="group relative block aspect-square overflow-hidden rounded-2xl border border-border bg-card"
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay: index * 0.1, ease: easeOut }}
      whileHover={{ y: -6 }}
    >
      <Image
        src={project.image}
        alt={`${project.title} project preview`}
        fill
        sizes="(min-width: 768px) 280px, 50vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent transition-opacity duration-500 group-hover:from-background" />
      <span className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-foreground/0 text-foreground transition-all duration-500 group-hover:rotate-45 group-hover:bg-primary group-hover:text-primary-foreground">
        <ArrowUpRight className="size-5" aria-hidden="true" />
      </span>
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4">
        <h4 className="text-lg font-bold">{project.title}</h4>
        <p className="text-sm leading-relaxed text-foreground/80 transition-transform duration-500 group-hover:-translate-y-0.5">
          {project.description}
        </p>
      </div>
    </motion.a>
  )
}
