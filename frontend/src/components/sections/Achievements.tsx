import { achievements } from '../../data/achievements'
import { AchievementCard } from '../achievements/AchievementCard'
import { Reveal } from '../ui/Reveal'

export function Achievements() {
  return (
    <section
      aria-labelledby="achievements-title"
      className="content-section achievements-section"
      id="achievements"
    >
      <div className="section-shell">
        <Reveal className="section-topline">
          <p className="section-kicker">05 <span>/</span> ACHIEVEMENTS</p>
          <span className="section-side-note">Recognition, community, and sharing.</span>
        </Reveal>

        <div className="achievements-layout">
          <Reveal className="achievements-intro">
            <h2 className="section-title" id="achievements-title">
              Moments that
              <br />
              <span>moved me forward.</span>
            </h2>
            <p>
              A few milestones from project work and campus community.
            </p>
          </Reveal>

          <div className="achievements-list">
            {achievements.map((achievement, index) => (
              <AchievementCard
                achievement={achievement}
                index={index}
                key={achievement.id}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
