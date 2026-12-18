export const dokkaiTrainingPath = 'practice/dokkai-training'
export const dokkaiTrainingHash = `#${dokkaiTrainingPath}`

export function canUseDokkaiTraining({ level, needsUnlock }) {
  return level === 'N1' && !needsUnlock
}

export function practiceDestination({ hash, level, needsUnlock }) {
  if (hash !== dokkaiTrainingHash || level !== 'N1') return 'practice'
  return canUseDokkaiTraining({ level, needsUnlock }) ? 'training' : 'unlock'
}

export function practiceHashForLevel(hash, level) {
  return level !== 'N1' && hash === dokkaiTrainingHash ? '#practice' : hash
}
