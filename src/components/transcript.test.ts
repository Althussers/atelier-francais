import { expect, it } from 'vitest'
import { differences } from './transcript'
it('aligns omitted, substituted and extra French words without phonetic scores', () => {
  expect(differences('J’aime le thé.', "j'aime le thé")).toEqual([])
  expect(differences('Je vois le petit chat.', 'Je vois le chat.')).toEqual([
    { before: 'petit', after: '' },
  ])
  expect(differences('Il est ici.', 'Ah ! Il est là.')).toEqual([
    { before: '', after: 'ah' },
    { before: 'ici', after: 'là' },
  ])
})
