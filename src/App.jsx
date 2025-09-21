import React, { useState, useEffect } from 'react';
import Question from './Question';
import ProgressBar from './ProgressBar';
import Summary from './Summary';

function App() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [answerSelected, setAnswerSelected] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quizStarted, setQuizStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(15);
  const [difficulty, setDifficulty] = useState('');
  const [userAnswers, setUserAnswers] = useState([]);
  const [highScore, setHighScore] = useState(0);
  const [numQuestions, setNumQuestions] = useState(10);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [totalTime, setTotalTime] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const correctSound = new Audio('/correct.mp3');
  const incorrectSound = new Audio('/incorrect.mp3');

  const decodeHtml = (html) => {
    const text = document.createElement("textarea");
    text.innerHTML = html;
    return text.value;
  };

  useEffect(() => {
    const storedHighScore = localStorage.getItem('quizHighScore');
    if (storedHighScore) {
      setHighScore(parseInt(storedHighScore, 10));
    }
  }, []);

  useEffect(() => {
    fetch('https://opentdb.com/api_category.php')
      .then(response => response.json())
      .then(data => {
        setCategories(data.trivia_categories);
      })
      .catch(error => {
        console.error("Error fetching categories:", error);
      });
  }, []);

  useEffect(() => {
    if (quizStarted && timeRemaining === 0) {
      handleAnswerClick('', false);
    }
  
    if (quizStarted && !showScore) {
      const timer = setInterval(() => {
        setTimeRemaining((prevTime) => prevTime - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [quizStarted, timeRemaining, currentQuestionIndex, showScore]);

  useEffect(() => {
    if (timerRunning) {
      const totalTimeTimer = setInterval(() => {
        setTotalTime(prevTime => prevTime + 1);
      }, 1000);
      return () => clearInterval(totalTimeTimer);
    }
  }, [timerRunning]);
  
  const handleAnswerClick = (selectedOptionText, isCorrect) => {
    if (answerSelected) {
      return;
    }

    setAnswerSelected(true);
    
    if (isCorrect) {
      setScore(score + 1);
      correctSound.play();
    } else {
      incorrectSound.play();
    }
    
    const currentQuestion = quizQuestions[currentQuestionIndex];
    const newAnswer = {
      question: decodeHtml(currentQuestion.text),
      userAnswer: decodeHtml(selectedOptionText),
      isCorrect: isCorrect,
      correctAnswer: decodeHtml(currentQuestion.options.find(option => option.isCorrect).text),
    };
    setUserAnswers([...userAnswers, newAnswer]);

    setTimeout(() => {
      const nextQuestion = currentQuestionIndex + 1;
      if (nextQuestion < quizQuestions.length) {
        setCurrentQuestionIndex(nextQuestion);
        setAnswerSelected(false);
        setTimeRemaining(15);
      } else {
        setShowScore(true);
        setTimerRunning(false);
        if (score > highScore) {
          setHighScore(score);
          localStorage.setItem('quizHighScore', score);
        }
      }
    }, 1000);
  };

  const handleStartQuiz = (selectedDifficulty) => {
    setDifficulty(selectedDifficulty);
    setLoading(true);

    let apiUrl = `https://opentdb.com/api.php?amount=${numQuestions}&type=multiple&difficulty=${selectedDifficulty}`;
    if (selectedCategory) {
      apiUrl += `&category=${selectedCategory}`;
    }

    fetch(apiUrl)
      .then(response => response.json())
      .then(data => {
        const questions = data.results.map(item => ({
          text: decodeHtml(item.question),
          options: [...item.incorrect_answers, item.correct_answer]
            .sort(() => Math.random() - 0.5)
            .map(text => ({
              text: decodeHtml(text),
              isCorrect: text === item.correct_answer,
            })),
        }));
        setQuizQuestions(questions);
        setLoading(false);
        setQuizStarted(true);
        setTimerRunning(true);
      })
      .catch(error => {
        console.error("Error fetching questions:", error);
        setLoading(false);
      });
  };

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setShowScore(false);
    setAnswerSelected(false);
    setUserAnswers([]);
    setLoading(true);
    setQuizStarted(false);
    setTimeRemaining(15);
    setDifficulty('');
    setSelectedCategory('');
    setNumQuestions(10);
    setTotalTime(0);
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const getScoreMessage = (score, total) => {
    const percentage = (score / total) * 100;
    if (percentage === 100) {
      return "🎉 You're a quiz genius! Perfect score! 🎉";
    } else if (percentage >= 80) {
      return "Excellent job! You're a quiz master!";
    } else if (percentage >= 50) {
      return "Good effort! You're getting there!";
    } else {
      return "Keep practicing! You'll improve with time.";
    }
  };

  if (loading && quizStarted) {
    return (
      <div className={`App ${isDarkMode ? 'dark-mode' : ''}`}>
        <h1>React Quiz App</h1>
        <div className="quiz-card">
          <p>Loading questions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`App ${isDarkMode ? 'dark-mode' : ''}`}>
      <button className="dark-mode-toggle" onClick={toggleDarkMode}>
        {isDarkMode ? 'Light Mode' : 'Dark Mode'}
      </button>
      <h1>React Quiz App</h1>
      <div className="quiz-card">
        {!quizStarted ? (
          <div className="welcome-screen">
            <h2>Welcome to the Quiz!</h2>
            <p>Your current high score is: {highScore}</p>
            <p>Please select your quiz options:</p>
            <div className="quiz-options">
              <label htmlFor="num-questions">Number of Questions:</label>
              <input
                id="num-questions"
                type="number"
                min="1"
                max="50"
                value={numQuestions}
                onChange={(e) => setNumQuestions(e.target.value)}
              />
            </div>
            <div className="quiz-options">
              <label htmlFor="category-select">Select a Category:</label>
              <select
                id="category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">Any Category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {decodeHtml(category.name)}
                  </option>
                ))}
              </select>
            </div>
            <div className="difficulty-buttons">
              <button onClick={() => handleStartQuiz('easy')}>Easy</button>
              <button onClick={() => handleStartQuiz('medium')}>Medium</button>
              <button onClick={() => handleStartQuiz('hard')}>Hard</button>
            </div>
          </div>
        ) : showScore ? (
          <div className="score-section">
            <p>{getScoreMessage(score, quizQuestions.length)}</p>
            <p>You scored {score} out of {quizQuestions.length}!</p>
            <p>Time Taken: {totalTime} seconds</p>
            {score > highScore && <p className="new-high-score">🎉 New High Score! 🎉</p>}
            <p>High Score: {highScore}</p>
            <button onClick={handleRestartQuiz}>Restart Quiz</button>
            <Summary userAnswers={userAnswers} />
          </div>
        ) : (
          <>
            <div className="timer">{timeRemaining}s</div>
            <ProgressBar current={currentQuestionIndex + 1} total={quizQuestions.length} />
            <div className="question-counter">
              Question {currentQuestionIndex + 1}/{quizQuestions.length}
            </div>
            <Question
              question={quizQuestions[currentQuestionIndex]}
              handleAnswerClick={handleAnswerClick}
              answerSelected={answerSelected}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default App;