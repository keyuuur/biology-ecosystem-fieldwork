import type { FoodWebEdge } from './types'

export const foodWebEdgeKey = (edge: FoodWebEdge): string =>
  `${edge.fromId}->${edge.toId}`

export const sameFoodWebEdge = (
  first: FoodWebEdge,
  second: FoodWebEdge,
): boolean => first.fromId === second.fromId && first.toId === second.toId

export const uniqueFoodWebEdges = (edges: FoodWebEdge[]): FoodWebEdge[] => {
  const seen = new Set<string>()

  return edges.filter((edge) => {
    const key = foodWebEdgeKey(edge)
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}

