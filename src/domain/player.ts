export const MIN_LEVEL = 1
export const MAX_LEVEL = 10
export const DEFAULT_LEVEL = 5
export const MAX_NAME_LENGTH = 30

export type Player = {
  id: string
  name: string
  level: number
  isPresent: boolean
}
