import { Reveal } from '../motion/Reveal'

interface PageIntroProps {
  tag: string
  title: string
  description: string
}

export function PageIntro({ tag, title, description }: PageIntroProps) {
  return (
    <Reveal className="subhero">
      <span className="tag">{tag}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </Reveal>
  )
}
