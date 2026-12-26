export type Achievement = {
  id: string
  title: string
  category: 'Award' | 'Community'
  context?: string
  certificateImage: string | null
}

export const achievements: Achievement[] = [
  {
    id: 'restyai-first-prize',
    title: 'First Prize',
    category: 'Award',
    context: 'Mini Project Exhibition · RestyAI',
    certificateImage: null,
  },
  {
    id: 'gemini-club-core-member',
    title: 'Core Member',
    category: 'Community',
    context: 'Gemini Club, GDG On Campus JDCOEM',
    certificateImage: null,
  },
]
