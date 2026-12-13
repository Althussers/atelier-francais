import { describe, expect, it } from 'vitest'
import { courses, lessons } from '../../src/content/lessons'
import { vocab } from '../../src/content/vocab'

function unique(values: string[], label: string) {
  const seen = new Set<string>()
  for (const value of values) {
    const key = value.trim().normalize('NFC')
    expect(key, label).not.toBe('')
    expect(seen.has(key), label + ' 重复 ' + key).toBe(false)
    seen.add(key)
  }
}

function filled(values: string[], label: string) {
  expect(values.length, label).toBeGreaterThan(0)
  for (const value of values) expect(value, label).toMatch(/\S/u)
}

describe('第一阶段课程数据质量', () => {
  it('五个阶段都有学习路径，实体 ID 不会相互覆盖', () => {
    expect(courses.map((c) => c.level)).toEqual(['A0', 'A1', 'A2', 'B1', 'B2'])
    for (const course of courses) filled(course.units, course.level)
    expect(lessons.filter((l) => l.level === 'A0').length).toBeGreaterThanOrEqual(6)
    expect(lessons.filter((l) => l.level === 'A1').length).toBeGreaterThanOrEqual(2)
    unique(
      lessons.map((l) => l.id),
      '课程',
    )
    unique(
      lessons.flatMap((l) => l.points.map((p) => p.id)),
      '知识点',
    )
    unique(
      lessons.flatMap((l) => [...l.practice, ...l.homework].map((e) => e.id)),
      '试题',
    )
    unique(
      vocab.map((w) => w.id),
      '词汇',
    )
  })

  it('百词以上，具有发音、例句、形态及课程来源', () => {
    expect(
      new Set(vocab.map((w) => w.fr.toLowerCase().normalize('NFC'))).size,
    ).toBeGreaterThanOrEqual(100)
    for (const word of vocab) {
      filled(
        [
          word.fr,
          word.ipa,
          word.pos,
          word.zh,
          word.phrase,
          word.form,
          word.example,
          word.translation,
          word.theme,
          word.related,
        ],
        word.id,
      )
      expect(
        vocab.some((t) => t.fr === word.related),
        word.fr + ' 关联词 ' + word.related,
      ).toBe(true)
      expect(word.ipa, word.fr).not.toMatch(/[\u4e00-\u9fa5]/u)
      expect(
        lessons.some((l) => l.id === word.lesson),
        word.fr + ' ' + word.lesson,
      ).toBe(true)
    }
  })

  for (const lesson of lessons) {
    it(lesson.id + ' 教学要素齐备，表格完整，核心词可查询', () => {
      filled(
        [
          lesson.title,
          lesson.fr,
          lesson.goal,
          lesson.recap,
          lesson.readingTip,
          lesson.output,
          lesson.model,
        ],
        lesson.id,
      )
      filled(lesson.summary, lesson.id)
      filled(lesson.words, lesson.id)
      expect(lesson.minutes).toBeGreaterThan(0)
      expect(lesson.points.length).toBeGreaterThan(0)
      expect(lesson.dialogue.length).toBeGreaterThan(1)
      filled(lesson.dialogue.flat(), lesson.id)
      for (const p of lesson.points) {
        filled([p.title, p.rule, p.contrast, p.mistake], p.id)
        filled(p.examples.flat(), p.id)
        if (p.table) {
          expect(p.table.length, p.id).toBeGreaterThan(1)
          for (const row of p.table) expect(row, p.id).toHaveLength(p.table[0].length)
        }
      }
      for (const word of lesson.words)
        expect(
          vocab.some((w) => w.fr === word),
          word,
        ).toBe(true)
    })

    it(lesson.id + ' 听力、练习与作业可评分，选项中只有一个正确项', () => {
      expect(lesson.practice.length).toBeGreaterThanOrEqual(2)
      expect(lesson.homework.length).toBeGreaterThanOrEqual(2)
      expect(lesson.practice.some((q) => q.audio?.trim())).toBe(true)
      const all = [...lesson.practice, ...lesson.homework]
      for (const point of lesson.points)
        expect(
          all.some((q) => q.topic === point.id),
          point.id,
        ).toBe(true)
      for (const q of all) {
        filled([q.prompt, q.explanation], q.id)
        filled(q.answers, q.id)
        expect(
          lesson.points.map((p) => p.id),
          q.id,
        ).toContain(q.topic)
        if (q.options) {
          expect(q.options.length, q.id).toBeGreaterThanOrEqual(2)
          unique(q.options, q.id)
          expect(
            q.options.filter((o) => q.answers.includes(o)),
            q.id,
          ).toHaveLength(1)
        }
      }
    })
  }
})
