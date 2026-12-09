import { useSyncExternalStore } from 'react'
import { isPageId, type PageId } from '../lib/pages'

const DEFAULT_PAGE: PageId = 'home'

function readPageFromHash(): PageId {
  const hash = window.location.hash.slice(1)
  return isPageId(hash) ? hash : DEFAULT_PAGE
}

function subscribeToHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useHashRoute(): PageId {
  return useSyncExternalStore(subscribeToHash, readPageFromHash, () => DEFAULT_PAGE)
}
