import { motion } from 'motion/react'
import { useId, useState } from 'react'
import { useDriveFolders } from '../../hooks/useDriveFolders'
import { driveEmbedUrl, driveFolderUrl, FOLDER_LABEL, type FolderKind } from '../../lib/drive'

const TABS: FolderKind[] = ['cetak', 'video']

export function DriveGallery() {
  const folders = useDriveFolders()
  const [tab, setTab] = useState<FolderKind>('cetak')
  const [readyFolderId, setReadyFolderId] = useState<string | null>(null)
  const idPrefix = useId()
  const folderId = folders[tab]
  const isReady = readyFolderId === folderId

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Jenis materi">
        {TABS.map(kind => {
          const isSelected = kind === tab
          return (
            <button
              key={kind}
              id={`${idPrefix}-${kind}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`${idPrefix}-panel`}
              className={`tab-button ${isSelected ? 'active' : ''}`}
              onClick={() => setTab(kind)}
            >
              {FOLDER_LABEL[kind]}
              {isSelected && <motion.span layoutId="drive-tab" className="tab-indicator" />}
            </button>
          )
        })}
      </div>
      <div
        id={`${idPrefix}-panel`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-${tab}`}
        className="drive-frame"
      >
        {!isReady && <div className="skeleton" aria-hidden="true" />}
        <iframe
          key={folderId}
          className={isReady ? 'is-ready' : undefined}
          src={driveEmbedUrl(folderId)}
          title={`Folder ${FOLDER_LABEL[tab]} di Google Drive`}
          loading="lazy"
          onLoad={() => setReadyFolderId(folderId)}
        />
      </div>
      <p className="muted">
        <a href={driveFolderUrl(folderId)} target="_blank" rel="noopener noreferrer">
          Buka folder di Google Drive
        </a>
      </p>
    </div>
  )
}
