import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { quizSchema } from "../schemas/quizSchema";
import { questions } from "../data/questions";
import "./Quiz.css";

export default function Quiz() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [visited, setVisited] = useState({ 1: true });
  const [finished, setFinished] = useState(false);

  const currentQuestion = questions[currentIndex];

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(quizSchema),
    mode: "onChange",
    defaultValues: {
      answer: answers[currentQuestion.id] || "",
    },
  });

  const selectedAnswer = watch("answer");

  const saveCurrentAnswer = (value) => {
    if (!value) return answers;
    const updated = {
      ...answers,
      [currentQuestion.id]: value,
    };
    setAnswers(updated);
    return updated;
  };

  const goToQuestion = (index) => {
    saveCurrentAnswer(selectedAnswer);
    const targetQuestion = questions[index];
    setCurrentIndex(index);
    setVisited((prev) => ({ ...prev, [targetQuestion.id]: true }));
    setValue("answer", answers[targetQuestion.id] || "", {
      shouldValidate: false,
    });
  };

  const onSubmit = (values) => {
    const updatedAnswers = saveCurrentAnswer(values.answer);

    if (currentIndex < questions.length - 1) {
      const nextIndex = currentIndex + 1;
      const nextQuestion = questions[nextIndex];
      setCurrentIndex(nextIndex);
      setVisited((prev) => ({ ...prev, [nextQuestion.id]: true }));
      setValue("answer", updatedAnswers[nextQuestion.id] || "", {
        shouldValidate: false,
      });
    } else {
      setFinished(true);
    }
  };

  const handleSkip = () => {
    if (currentIndex < questions.length - 1) {
      const nextIndex = currentIndex + 1;
      const nextQuestion = questions[nextIndex];
      setCurrentIndex(nextIndex);
      setVisited((prev) => ({ ...prev, [nextQuestion.id]: true }));
      setValue("answer", answers[nextQuestion.id] || "", {
        shouldValidate: false,
      });
    }
  };

  const handleFinalSubmit = () => {
    saveCurrentAnswer(selectedAnswer);
    setFinished(true);
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      goToQuestion(currentIndex - 1);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setVisited({ 1: true });
    setCurrentIndex(0);
    setFinished(false);
    reset({ answer: "" });
  };

  const correctCount = questions.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctAnswer ? 1 : 0);
  }, 0);

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const wrongCount = answeredCount - correctCount;
  const unansweredCount = questions.length - answeredCount;

  if (finished) {
    return (
      <div className="quiz-page">
        <div className="quiz-header-badge">Quiz Application UI</div>
        <div className="quiz-card result-card">
          <h2>Quiz Completed!</h2>
          <p className="score-text">
            Score: {correctCount} / {questions.length}
          </p>

          <div className="stats-grid">
            <div className="stat-box correct">
              <span>Correct</span>
              <strong>{correctCount}</strong>
            </div>
            <div className="stat-box wrong">
              <span>Wrong</span>
              <strong>{wrongCount}</strong>
            </div>
            <div className="stat-box empty">
              <span>Skipped</span>
              <strong>{unansweredCount}</strong>
            </div>
          </div>

          <button type="button" className="nav-btn" onClick={handleRestart}>
            Restart Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-page">
      <div className="quiz-header-badge">Quiz Application UI</div>

      <div className="quiz-card">
        <h2 className="quiz-title">Mathematics Quiz</h2>

        <div className="quiz-layout">
          <div className="quiz-main">
            <div className="question-box">
              <h4>Question {currentIndex + 1}</h4>
              <p>{currentQuestion.question}</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="options-list">
                {currentQuestion.options.map((option) => (
                  <label
                    key={option}
                    className={`option-item ${
                      selectedAnswer === option ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      value={option}
                      {...register("answer")}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>

              {errors.answer && (
                <span className="error-msg">{errors.answer.message}</span>
              )}

              <div className="nav-buttons">
                <button
                  type="button"
                  className="nav-btn"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                >
                  Prev
                </button>

                {currentIndex < questions.length - 1 ? (
                  <>
                    <button
                      type="button"
                      className="nav-btn skip-btn"
                      onClick={handleSkip}
                    >
                      Skip
                    </button>
                    <button type="submit" className="nav-btn next-btn">
                      Next
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="nav-btn submit-btn"
                    onClick={handleFinalSubmit}
                  >
                    Submit
                  </button>
                )}
              </div>
            </form>

            <div className="explanation-box">
              <h4>Explanation</h4>
              <p>{currentQuestion.explanation}</p>
            </div>
          </div>

          <div className="quiz-sidebar">
            <div className="sidebar-top">
              <span>
                Question {currentIndex + 1}/{questions.length}
              </span>
              <button
                type="button"
                className="sidebar-submit-btn"
                onClick={handleFinalSubmit}
              >
                Submit
              </button>
            </div>

            <div className="legend">
              <span className="legend-item">
                <i className="dot current" /> Current
              </span>
              <span className="legend-item">
                <i className="dot answered" /> Answered
              </span>
              <span className="legend-item">
                <i className="dot skipped" /> Empty
              </span>
            </div>

            <div className="question-grid">
              {questions.map((q, index) => {
                const isAnswered = Boolean(answers[q.id]);
                const isCurrent = index === currentIndex;
                const isSkipped = !isAnswered && visited[q.id];

                let circleClass = "q-circle";
                if (isCurrent) circleClass += " current";
                else if (isAnswered) circleClass += " answered";
                else if (isSkipped) circleClass += " skipped";

                return (
                  <button
                    key={q.id}
                    type="button"
                    className={circleClass}
                    onClick={() => goToQuestion(index)}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}