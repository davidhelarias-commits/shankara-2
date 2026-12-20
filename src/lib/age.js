import { MIN_AGE } from './constants'

export function ageFrom(dob) {
  const d = new Date(dob)
  if (isNaN(d)) return 0
  const n = new Date()
  let a = n.getFullYear() - d.getFullYear()
  const m = n.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && n.getDate() < d.getDate())) a--
  return a
}
export const isEligible = (dob) => ageFrom(dob) >= MIN_AGE
