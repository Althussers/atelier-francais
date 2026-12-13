export type Level = 'A0' | 'A1' | 'A2' | 'B1' | 'B2'
export type Skill = 'recognize' | 'recall' | 'produce' | 'transfer'
export interface Exercise {
  id: string
  topic: string
  skill: Skill
  prompt: string
  options?: string[]
  answers: string[]
  explanation: string
  audio?: string
  context?: string
}
export interface Vocabulary {
  id: string
  fr: string
  ipa: string
  pos: string
  zh: string
  phrase: string
  form: string
  example: string
  translation: string
  level: Level
  theme: string
  lesson: string
  related: string
}
export interface KnowledgePoint {
  id: string
  title: string
  rule: string
  contrast: string
  mistake: string
  examples: [string, string][]
  table?: string[][]
}
export interface Lesson {
  id: string
  level: Level
  title: string
  fr: string
  goal: string
  minutes: number
  recap: string
  points: KnowledgePoint[]
  dialogue: [string, string][]
  readingTip: string
  words: string[]
  practice: Exercise[]
  homework: Exercise[]
  output: string
  model: string
  summary: string[]
}
export interface Course {
  level: Level
  title: string
  goal: string
  units: string[]
}
export type Source = 'lesson' | 'practice' | 'homework' | 'review' | 'exam'
export interface ExerciseAttempt {
  listening?: { rate: number; repeats: number; issue?: string }
  id: string
  at: number
  exercise: Exercise
  answer: string
  correct: boolean
  source: Source
  lessonId?: string
}
export interface Assignment {
  id: string
  lessonId: string
  title: string
  created: number
  due: number
  exercises: Exercise[]
}
export interface AssignmentSubmission {
  id: string
  assignmentId: string
  at: number
  attempts: ExerciseAttempt[]
}
export interface UserSettings {
  minutes: number
  newWords: number
  reviewLimit: number
  theme: 'light' | 'dark' | 'auto'
  voice: string
  intensity: '轻松' | '标准' | '强化'
}
export interface UserNote {
  id: string
  title: string
  body: string
  at: number
}
export interface LearningSession {
  id: string
  at: number
  seconds: number
  page: string
}
export interface State {
  settings: UserSettings
  attempts: ExerciseAttempt[]
  assignments: Assignment[]
  submissions: AssignmentSubmission[]
  completed: Record<string, number>
  progress: Record<string, number>
  favorites: string[]
  notes: UserNote[]
  sessions: LearningSession[]
  drafts: Record<string, string>
  customWords: Vocabulary[]
  lastLesson: string
}
export interface ReviewItem {
  topic: string
  due: number
  stage: number
  last: ExerciseAttempt
  mastery: number
}
