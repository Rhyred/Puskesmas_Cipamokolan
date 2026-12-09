import useSWR, { mutate } from 'swr'
import { DEFAULT_DRIVE_FOLDERS, type DriveFolders, type FolderKind } from '../lib/drive'

const DRIVE_FOLDERS_KEY = 'drive-folders'

export function useDriveFolders(): DriveFolders {
  const { data } = useSWR<DriveFolders>(DRIVE_FOLDERS_KEY, null, {
    fallbackData: DEFAULT_DRIVE_FOLDERS,
    revalidateOnFocus: false,
  })
  return data ?? DEFAULT_DRIVE_FOLDERS
}

export function setDriveFolder(kind: FolderKind, folderId: string): void {
  void mutate<DriveFolders>(
    DRIVE_FOLDERS_KEY,
    current => ({ ...(current ?? DEFAULT_DRIVE_FOLDERS), [kind]: folderId }),
    { revalidate: false },
  )
}
