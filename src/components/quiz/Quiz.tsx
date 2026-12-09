import { motion } from 'motion/react'
import { useId, useState, type FormEvent } from 'react'
import { QUIZ_QUESTIONS } from '../../data/content'
import { CountUp } from '../motion/CountUp'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']
const EMPTY_ANSWERS: (number | null)[] = QUIZ_QUESTIONS.map(() => null)

export function Quiz() {
  const [answers, setAnswers] = useState<(number | null)[]>(EMPTY_ANSWERS)
  const [submitted, setSubmitted] = useState(false)
  const groupId = useId()

  const answeredCount = answers.filter(answer => answer !== null).length
  const isComplete = answeredCount === QUIZ_QUESTIONS.length
  const score = QUIZ_QUESTIONS.reduce((total, question, index) => total + (answers[index] === question.answerIndex ? 1 : 0), 0)
  const misses = QUIZ_QUESTIONS.flatMap((question, index) =>
    answers[index] === question.answerIndex
      ? []
      : [`${index + 1}. Jawaban yang tepat: ${OPTION_LETTERS[question.answerIndex]}. ${question.options[question.answerIndex]}`],
  )

  function chooseOption(questionIndex: number, optionIndex: number) {
    setAnswers(current => current.map((answer, index) => (index === questionIndex ? optionIndex : answer)))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }

  function resetQuiz() {
    setAnswers(EMPTY_ANSWERS)
    setSubmitted(false)
  }

  return (
    <form className="card quiz" onSubmit={handleSubmit}>
      <div className="quiz-progress" aria-hidden="true">
        <motion.i animate={{ width: `${(answeredCount / QUIZ_QUESTIONS.length) * 100}%` }} transition={{ duration: 0.4 }} />
      </div>
      <p className="muted" aria-live="polite">
        {answeredCount} dari {QUIZ_QUESTIONS.length} pertanyaan terjawab
      </p>

      {QUIZ_QUESTIONS.map((question, questionIndex) => (
        <fieldset className="quizq" key={question.question}>
          <legend>
            {questionIndex + 1}. {question.question}
          </legend>
          {question.options.map((option, optionIndex) => (
            <label className="option" key={option}>
              <input
                type="radio"
                name={`${groupId}-${questionIndex}`}
                value={optionIndex}
                checked={answers[questionIndex] === optionIndex}
                onChange={() => chooseOption(questionIndex, optionIndex)}
              />
              <span>
                {OPTION_LETTERS[optionIndex]}. {option}
              </span>
            </label>
          ))}
        </fieldset>
      ))}

      <div className="actions">
        <button className="btn" type="submit">
          Periksa jawaban
        </button>
        {answeredCount > 0 && (
          <button className="btn outline" type="button" onClick={resetQuiz}>
            Ulangi kuis
          </button>
        )}
      </div>

      {submitted && !isComplete && (
        <p className="notice" role="alert">
          Masih ada {QUIZ_QUESTIONS.length - answeredCount} pertanyaan yang belum dijawab.
        </p>
      )}

      {submitted && isComplete && (
        <motion.div className="result" role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <b>
            Skor kamu: <CountUp value={score} />/{QUIZ_QUESTIONS.length}
          </b>
          <p>
            {score === QUIZ_QUESTIONS.length
              ? 'Bagus! Kamu memahami dasar edukasi hipertensi.'
              : 'Terima kasih sudah mencoba. Pelajari kembali materi edukasi untuk memperkuat pemahaman.'}
          </p>
          {misses.length > 0 && (
            <ul>
              {misses.map(miss => (
                <li key={miss}>{miss}</li>
              ))}
            </ul>
          )}
          <small>Kuis ini bersifat edukatif dan bukan penilaian klinis.</small>
        </motion.div>
      )}
    </form>
  )
}
