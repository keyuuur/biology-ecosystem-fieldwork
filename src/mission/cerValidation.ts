import type {
  CerResponse,
  ClaimPathwayDefinition,
  MissionDefinition,
} from './types'

export type CerPartValidation = {
  valid: boolean
  issues: string[]
  missingOrganismIds: string[]
}

export type CerStructureValidation = {
  claim: CerPartValidation
  reasoning: CerPartValidation
}

const words = (value: string): string[] =>
  value.trim().match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/gi) ?? []

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const pluralizeLastWord = (phrase: string): string => {
  const parts = phrase.split(' ')
  const last = parts.at(-1) ?? ''
  if (!last || last.endsWith('s') || last === 'deer') {
    return phrase
  }
  const plural =
    last === 'mouse'
      ? 'mice'
      : last.endsWith('f')
        ? `${last.slice(0, -1)}ves`
        : /(s|x|z|ch|sh)$/.test(last)
          ? `${last}es`
          : /[^aeiou]y$/.test(last)
            ? `${last.slice(0, -1)}ies`
            : `${last}s`
  return [...parts.slice(0, -1), plural].join(' ')
}

const organismTerms = (
  organismId: string,
  mission: MissionDefinition,
): string[] => {
  const organism = mission.organisms.find((item) => item.id === organismId)
  const baseTerms = [organismId.replaceAll('-', ' '), organism?.displayName ?? '']
    .map(normalize)
    .filter(Boolean)
  return [...new Set(baseTerms.flatMap((term) => [term, pluralizeLastWord(term)]))]
}

const missingOrganismReferences = (
  value: string,
  pathway: ClaimPathwayDefinition,
  mission: MissionDefinition,
): string[] => {
  const normalizedValue = ` ${normalize(value)} `
  return pathway.organismIds.filter((organismId) =>
    organismTerms(organismId, mission).every(
      (term) => !normalizedValue.includes(` ${term} `),
    ),
  )
}

const endsAsSentence = (value: string): boolean => /[.!?]["')\]]?$/.test(value.trim())

export const validateClaimStructure = (
  claim: string,
  pathway: ClaimPathwayDefinition,
  mission: MissionDefinition,
): CerPartValidation => {
  const trimmed = claim.trim()
  const starter = pathway.claimStarter.trim()
  const missingOrganismIds = missingOrganismReferences(trimmed, pathway, mission)
  const issues: string[] = []

  if (trimmed.length === 0) {
    issues.push('Claim is required.')
  } else {
    if (normalize(trimmed) === normalize(starter)) {
      issues.push('Expand the claim starter in your own words.')
    }
    if (words(trimmed).length < words(starter).length + 4) {
      issues.push('Add at least four words to the claim starter.')
    }
    if (!endsAsSentence(trimmed)) {
      issues.push('End the claim as a complete sentence.')
    }
    if (missingOrganismIds.length > 0) {
      issues.push('Name all three organisms in the selected pathway.')
    }
  }

  return { valid: issues.length === 0, issues, missingOrganismIds }
}

export const validateReasoningStructure = (
  reasoning: string,
  pathway: ClaimPathwayDefinition,
  mission: MissionDefinition,
): CerPartValidation => {
  const trimmed = reasoning.trim()
  const normalizedReasoning = normalize(trimmed)
  const missingOrganismIds = missingOrganismReferences(trimmed, pathway, mission)
  const issues: string[] = []

  if (trimmed.length === 0) {
    issues.push('Reasoning is required.')
  } else {
    if (words(trimmed).length < 12) {
      issues.push('Use at least 12 words in the reasoning.')
    }
    if (!endsAsSentence(trimmed)) {
      issues.push('End the reasoning as a complete sentence.')
    }
    if (!/(^| )energy( |$)/.test(normalizedReasoning)) {
      issues.push('Explain what happens to energy.')
    }
    if (
      !/(^| )(eat|eats|eating|ate|feed|feeds|feeding|fed|consume|consumes|consumed|consuming)( |$)/.test(
        normalizedReasoning,
      )
    ) {
      issues.push('Connect the transfer to eating or feeding.')
    }
    if (missingOrganismIds.length > 0) {
      issues.push('Connect all three organisms in the selected pathway.')
    }
  }

  return { valid: issues.length === 0, issues, missingOrganismIds }
}

export const validateCerStructure = (
  cer: CerResponse,
  pathway: ClaimPathwayDefinition,
  mission: MissionDefinition,
): CerStructureValidation => ({
  claim: validateClaimStructure(cer.claim, pathway, mission),
  reasoning: validateReasoningStructure(cer.reasoning, pathway, mission),
})
