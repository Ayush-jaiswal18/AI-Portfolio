import { Trophy, UsersRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Achievement } from '../../data/achievements'
import { Reveal } from '../ui/Reveal'

const achievementIcons: Record<Achievement['category'], LucideIcon> = {
  Award: Trophy,
  Community: UsersRound,
}

type AchievementCardProps = {
  achievement: Achievement
  index: number
}

export function AchievementCard({ achievement, index }: AchievementCardProps) {
  const AchievementIcon = achievementIcons[achievement.category]

  return (
    <Reveal
      className={`achievement-entry${achievement.category === 'Award' ? ' achievement-entry--award' : ''}`}
      delay={index * 0.06}
    >
      <article className="achievement-card">
        <span className="achievement-icon">
          <AchievementIcon aria-hidden="true" size={19} strokeWidth={1.7} />
        </span>
        <div className="achievement-content">
          <div className="achievement-card-meta">
            <span>{achievement.category}</span>
          </div>
          <h3>{achievement.title}</h3>
          {achievement.context && <p>{achievement.context}</p>}
          {achievement.certificateImage && (
            <img
              alt={`${achievement.title} certificate`}
              className="achievement-certificate"
              loading="lazy"
              src={achievement.certificateImage}
            />
          )}
        </div>
      </article>
    </Reveal>
  )
}
