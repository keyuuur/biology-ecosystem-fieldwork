export type AnonymousSessionIdOptions = {
  now?: () => number
  random?: () => number
}

export const createAnonymousSessionId = (
  options: AnonymousSessionIdOptions = {},
): string => {
  const timestamp = (options.now ?? Date.now)().toString(36)
  const randomPart = (options.random ?? Math.random)()
    .toString(36)
    .slice(2, 10)
    .padEnd(8, '0')

  return `fieldwork-${timestamp}-${randomPart}`
}

