import { useState } from "react";
import axios from "axios";

export default function AdminQuizCreate() {
  const [quiz, setQuiz] = useState({
    title: "",
    topic: "",
    class: "",
    lessonTitle: "",
    lessonDescription: "",
    videoUrl: "",
    questions: [],
  });

  const addQuestion = () => {
    setQuiz({
      ...quiz,
      questions: [
        ...quiz.questions,
        { text: "", options: ["", "", "", ""], correctIndex: 0 },
      ],
    });
  };

  const removeQuestion = (index) => {
    setQuiz({
      ...quiz,
      questions: quiz.questions.filter((_, idx) => idx !== index),
    });
  };

  const updateQuestionText = (index, value) => {
    const updated = [...quiz.questions];
    updated[index].text = value;
    setQuiz({ ...quiz, questions: updated });
  };

  const updateOptionText = (questionIndex, optionIndex, value) => {
    const updated = [...quiz.questions];
    updated[questionIndex].options[optionIndex] = value;
    setQuiz({ ...quiz, questions: updated });
  };

  const updateCorrectIndex = (questionIndex, index) => {
    const updated = [...quiz.questions];
    updated[questionIndex].correctIndex = index;
    setQuiz({ ...quiz, questions: updated });
  };

  const validateQuiz = () => {
    if (!quiz.title.trim()) {
      return "Please enter a quiz title.";
    }

    if (!quiz.class || Number.isNaN(Number(quiz.class))) {
      return "Please enter a valid class number.";
    }

    if (quiz.questions.length === 0) {
      return "Please add at least one question.";
    }

    for (const [questionIndex, question] of quiz.questions.entries()) {
      if (!question.text.trim()) {
        return `Question ${questionIndex + 1} must have text.`;
      }

      if (!Array.isArray(question.options) || question.options.length < 2) {
        return `Question ${questionIndex + 1} must have at least two options.`;
      }

      for (const [optionIndex, option] of question.options.entries()) {
        if (!option.trim()) {
          return `Option ${optionIndex + 1} for question ${questionIndex + 1} cannot be empty.`;
        }
      }

      if (
        question.correctIndex === undefined ||
        question.correctIndex < 0 ||
        question.correctIndex >= question.options.length
      ) {
        return `Please select a correct answer for question ${questionIndex + 1}.`;
      }
    }

    return null;
  };

  const saveQuiz = async () => {
    const validationError = validateQuiz();
    if (validationError) {
      alert(validationError);
      return;
    }

    const payload = {
      ...quiz,
      class: Number(quiz.class),
      questions: quiz.questions.map((question) => ({
        text: question.text,
        correctIndex: question.correctIndex,
        options: question.options.map((option) => ({ text: option, image: "" })),
      })),
    };

    try {
      await axios.post("http://localhost:5000/api/quiz", payload);
      alert("Quiz Created ✅");
      setQuiz({
        title: "",
        topic: "",
        class: "",
        lessonTitle: "",
        lessonDescription: "",
        videoUrl: "",
        questions: [],
      });
    } catch (error) {
      console.error(error);
      alert("Unable to create quiz. Please try again.");
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">🧠 Create Quiz</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <input
          value={quiz.title}
          placeholder="Quiz Title"
          onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
          className="border p-3 rounded-xl w-full"
        />

        <input
          value={quiz.topic}
          placeholder="Quiz Topic (optional)"
          onChange={(e) => setQuiz({ ...quiz, topic: e.target.value })}
          className="border p-3 rounded-xl w-full"
        />

        <input
          type="number"
          min="1"
          max="12"
          value={quiz.class}
          placeholder="Class (1–12)"
          onChange={(e) => setQuiz({ ...quiz, class: e.target.value })}
          className="border p-3 rounded-xl w-full"
        />

        <input
          value={quiz.videoUrl}
          placeholder="Lesson Video URL (optional)"
          onChange={(e) => setQuiz({ ...quiz, videoUrl: e.target.value })}
          className="border p-3 rounded-xl w-full"
        />

        <input
          value={quiz.lessonTitle}
          placeholder="Lesson Title (optional)"
          onChange={(e) => setQuiz({ ...quiz, lessonTitle: e.target.value })}
          className="border p-3 rounded-xl w-full"
        />

        <textarea
          value={quiz.lessonDescription}
          placeholder="Lesson Description (optional)"
          rows={3}
          onChange={(e) => setQuiz({ ...quiz, lessonDescription: e.target.value })}
          className="border p-3 rounded-xl w-full"
        />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Questions</h2>
        <button
          type="button"
          onClick={addQuestion}
          className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Add Question
        </button>
      </div>

      {quiz.questions.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
          Add your first question to start building the quiz.
        </div>
      ) : (
        quiz.questions.map((question, questionIndex) => (
          <div
            key={questionIndex}
            className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex-1">
                <label className="text-sm font-semibold text-slate-700">Question {questionIndex + 1}</label>
                <input
                  value={question.text}
                  placeholder="Enter question text"
                  onChange={(e) => updateQuestionText(questionIndex, e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 p-3"
                />
              </div>

              <button
                type="button"
                onClick={() => removeQuestion(questionIndex)}
                className="mt-2 rounded-2xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 sm:mt-0"
              >
                Remove
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => (
                <label key={optionIndex} className="block rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-700">Option {optionIndex + 1}</span>
                    <label className="inline-flex items-center gap-2 text-xs text-slate-500">
                      <input
                        type="radio"
                        name={`correct-${questionIndex}`}
                        checked={question.correctIndex === optionIndex}
                        onChange={() => updateCorrectIndex(questionIndex, optionIndex)}
                      />
                      Correct
                    </label>
                  </div>
                  <input
                    value={option}
                    placeholder="Option text"
                    onChange={(e) => updateOptionText(questionIndex, optionIndex, e.target.value)}
                    className="mt-3 w-full rounded-xl border border-slate-200 p-3"
                  />
                </label>
              ))}
            </div>
          </div>
        ))
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={saveQuiz}
          className="rounded-2xl bg-emerald-600 px-6 py-3 text-white font-semibold hover:bg-emerald-700"
        >
          Save Quiz
        </button>
        <p className="text-sm text-slate-500">
          Quizzes are saved to the database immediately and do not depend on local seed utilities.
        </p>
      </div>
    </div>
  );
}
