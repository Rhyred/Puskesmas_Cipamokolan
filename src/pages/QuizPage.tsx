import { MythBuster } from '../components/education/MythBuster'
import { PageIntro } from '../components/layout/PageIntro'
import { Reveal } from '../components/motion/Reveal'
import { Quiz } from '../components/quiz/Quiz'

export function QuizPage() {
  return (
    <>
      <PageIntro
        tag="Uji pengetahuan"
        title="Kuis &amp; Mitos vs. Fakta Hipertensi"
        description="Uji pemahamanmu lewat tebak Mitos atau Fakta dan kuis singkat pilihan ganda. Kuis ini untuk edukasi, bukan alat diagnosis."
      />
      <Reveal>
        <MythBuster />
      </Reveal>
      <Reveal className="section-block">
        <Quiz />
      </Reveal>
    </>
  )
}
