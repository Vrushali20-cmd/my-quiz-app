import React from 'react';
import './Summary.css';

const Summary = ({ userAnswers }) => {
  return (
    <div className="summary-section">
      <h2>Quiz Summary</h2>
      {userAnswers.map((answer, index) => (
        <div key={index} className="summary-item">
          <h3>Question {index + 1}:</h3>
          <p>{answer.question}</p>
          <p>
            Your Answer: <span className={answer.isCorrect ? 'correct' : 'incorrect'}>
              {answer.userAnswer}
            </span>
          </p>
          <p>
            Correct Answer: <span className="correct">
              {answer.correctAnswer}
            </span>
          </p>
        </div>
      ))}
    </div>
  );
};

export default Summary;