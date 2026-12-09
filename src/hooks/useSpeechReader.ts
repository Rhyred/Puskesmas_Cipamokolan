import { useCallback, useEffect, useState } from 'react'

export function useSpeechReader() {
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

  const stop = useCallback(() => {
    if (!isSupported) return
    window.speechSynthesis.cancel()
    setSpeakingId(null)
  }, [isSupported])

  const toggleSpeak = useCallback(
    (id: string, text: string) => {
      if (!isSupported) return

      if (speakingId === id) {
        window.speechSynthesis.cancel()
        setSpeakingId(null)
        return
      }

      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'id-ID'
      utterance.rate = 0.94
      utterance.pitch = 1

      const voices = window.speechSynthesis.getVoices()
      const indonesianVoice = voices.find(voice => voice.lang.toLowerCase().startsWith('id'))
      if (indonesianVoice) {
        utterance.voice = indonesianVoice
      }

      utterance.onend = () => setSpeakingId(current => (current === id ? null : current))
      utterance.onerror = () => setSpeakingId(current => (current === id ? null : current))

      setSpeakingId(id)
      window.speechSynthesis.speak(utterance)
    },
    [isSupported, speakingId],
  )

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  return { isSupported, speakingId, toggleSpeak, stop }
}
