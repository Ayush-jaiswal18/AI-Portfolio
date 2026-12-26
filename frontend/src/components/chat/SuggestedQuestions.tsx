const suggestedQuestions = [
  "What are Ayush's technical skills?",
  'Tell me about his professional experience.',
  'What are his best projects?',
  'Does Ayush have experience with AI?',
  "What is Ayush's educational background?",
]

type SuggestedQuestionsProps = {
  onSelect: (question: string) => void
}

export function SuggestedQuestions({ onSelect }: SuggestedQuestionsProps) {
  return (
    <section aria-labelledby="chat-suggestions-title" className="chat-suggestions">
      <h3 id="chat-suggestions-title">QUESTIONS TO EXPLORE</h3>
      <div className="chat-suggestion-list">
        {suggestedQuestions.map((question) => (
          <button
            key={question}
            onClick={() => onSelect(question)}
            type="button"
          >
            {question}
          </button>
        ))}
      </div>
    </section>
  )
}
