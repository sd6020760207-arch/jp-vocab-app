export type Jlpt =
  | 'N5'
  | 'N4'
  | 'N3'
  | 'N2'
  | 'N1'


export interface Word {
  jp: string
  hiragana: string
  zh: string
  pos: string


  sentence: string
  sentenceZh: string
  sentenceBlank: string


  jlpt: Jlpt
  levelId: number
  levelTitle?: string
}


export interface Level {
  id: number
  title: string
  jlpt: Jlpt
  words: Word[]
}


export interface LevelRecord {
  clearCount: number
  lastClearedAt: number | null
  nextAvailableAt: number | null
  completed: boolean
}


export type QuestionType =
  | 'jp-to-zh'
  | 'zh-to-jp'
  | 'fill'


export interface GameQuestion {
  id: string
  type: QuestionType
  question: string
  answer: string
  word: Word
}


export interface GameState {
  lastWord: Word | null
  queue: GameQuestion[]
  correctCount: number
  wrongCount: number
  firstWrongQuestionIds: string[]
}
