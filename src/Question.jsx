import React from 'react';
import './Question.css';

const Question = ({ question, handleAnswerClick, answerSelected }) => {
  return (
    <div className="question-container">
      <h2>{question.text}</h2>
      <div className="options-container">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswerClick(option.text, option.isCorrect)}
            className={answerSelected ? (option.isCorrect ? 'correct' : 'incorrect') : ''}
            disabled={answerSelected}
          >
            {option.text}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Question;