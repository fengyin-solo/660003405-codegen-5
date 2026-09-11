import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { COGNATE_SETS } from '../mock/data'
import type { FlashCard, CardRecord } from '../types'

const STORAGE_KEY = 'etymology-study-records'

function loadRecords(): Record<string, CardRecord> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}

export const useStudyStore = defineStore('study', () => {
  // 全部卡片：由词义生成（正面=词义，背面=词根+各语言词汇）
  const allCards: FlashCard[] = COGNATE_SETS.map((cs, i) => ({
    id: 'card_' + i,
    root: cs.root,
    meaning: cs.meaning,
    languages: cs.languages,
    family: cs.family,
  }))

  const records = ref<Record<string, CardRecord>>(loadRecords())
  const deck = ref<FlashCard[]>([])
  const currentIndex = ref(0)
  const flipped = ref(false)
  const sessionCorrect = ref(0)
  const sessionWrong = ref(0)
  const sessionDone = ref(false)
  const reviewMode = ref(false)

  const currentCard = computed(() => deck.value[currentIndex.value] || null)
  const progress = computed(() => ({
    total: deck.value.length,
    done: Math.min(currentIndex.value, deck.value.length),
    correct: sessionCorrect.value,
    wrong: sessionWrong.value,
  }))
  const wrongCards = computed(() =>
    allCards.filter(c => records.value[c.id]?.lastResult === 'wrong')
  )
  const masteredCount = computed(() =>
    allCards.filter(c => records.value[c.id]?.lastResult === 'correct').length
  )

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.value))
  }

  function shuffle<T>(arr: T[]): T[] {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  function startSession(wrongOnly = false) {
    reviewMode.value = wrongOnly
    const source = wrongOnly ? wrongCards.value : allCards
    deck.value = shuffle(source)
    currentIndex.value = 0
    sessionCorrect.value = 0
    sessionWrong.value = 0
    sessionDone.value = false
    flipped.value = false
  }

  function flip() {
    if (currentCard.value) flipped.value = !flipped.value
  }

  function answer(correct: boolean) {
    const card = currentCard.value
    if (!card || !flipped.value) return
    const prev = records.value[card.id]
    records.value[card.id] = {
      cardId: card.id,
      root: card.root,
      meaning: card.meaning,
      correct: (prev?.correct || 0) + (correct ? 1 : 0),
      wrong: (prev?.wrong || 0) + (correct ? 0 : 1),
      lastResult: correct ? 'correct' : 'wrong',
      lastStudied: Date.now(),
    }
    persist()
    if (correct) sessionCorrect.value++
    else sessionWrong.value++
    flipped.value = false
    if (currentIndex.value + 1 >= deck.value.length) {
      sessionDone.value = true
    } else {
      currentIndex.value++
    }
  }

  function resetRecords() {
    records.value = {}
    persist()
  }

  return {
    allCards, records, deck, currentIndex, flipped,
    sessionCorrect, sessionWrong, sessionDone, reviewMode,
    currentCard, progress, wrongCards, masteredCount,
    startSession, flip, answer, resetRecords,
  }
})
