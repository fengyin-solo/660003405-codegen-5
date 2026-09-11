export interface WordNode {
  id: string; word: string; language: string; meaning: string
  family: string; era?: string; x?: number; y?: number
}
export interface WordLink {
  source: string; target: string
  type: 'cognate' | 'derived' | 'borrowed' | 'reconstructed'
  description?: string
}
export interface CognateSet {
  root: string; meaning: string
  languages: Record<string, string>
  period: string; family: string
}
export interface LanguageFamily {
  id: string; name: string; color: string; languages: string[]; era: string
}
export interface FlashCard {
  id: string; root: string; meaning: string
  languages: Record<string, string>; family: string
}
export interface CardRecord {
  cardId: string; root: string; meaning: string
  correct: number; wrong: number; lastResult: 'correct' | 'wrong'; lastStudied: number
}
