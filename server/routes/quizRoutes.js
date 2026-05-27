const express = require("express");
const Quiz = require("../models/Quiz");
const Result = require("../models/Result");
const Score = require("../models/Score"); // Import the Score model

const router = express.Router();

// ✅ Create quiz manually
router.post("/", async (req, res) => {
  try {
    const {
      title,
      topic,
      class: classLevel,
      lessonTitle,
      lessonDescription,
      videoUrl,
      questions,
    } = req.body;

    if (!title || !classLevel || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        message: "Title, class, and at least one question are required",
      });
    }

    const preparedQuestions = questions.map((question) => ({
      text: question.text || "",
      correctIndex: Number(question.correctIndex) || 0,
      options: (question.options || []).map((option) => {
        if (typeof option === "string") {
          return { text: option, image: "" };
        }
        return {
          text: option.text || "",
          image: option.image || "",
        };
      }),
    }));

    const quiz = await Quiz.create({
      title,
      topic: topic || title,
      class: Number(classLevel),
      lessonTitle,
      lessonDescription,
      videoUrl,
      questions: preparedQuestions,
    });

    res.json({
      message: "Quiz created successfully",
      quiz,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


// 🎯 Get quiz by class
router.get("/random/:class", async (req, res) => {
  try {
    const classLevel = Number(req.params.class);
    const topic = req.query.topic;

    console.log(`🔍 Fetching random quiz for Class: ${classLevel}, Topic: ${topic}`);

    let matchStage = { class: classLevel };

    // optional topic filter
    if (topic) {
      matchStage.topic = { $regex: new RegExp(`^${topic}$`, "i") };
    }

    const quiz = await Quiz.aggregate([
      { $match: matchStage },
      { $sample: { size: 1 } }
    ]);

    if (!quiz.length) {
      console.log(`❌ No quiz found for Class: ${classLevel}, Topic: ${topic}`);
      return res.status(404).json({
        message: "No quiz found for this class",
      });
    }

    console.log(`✅ Found quiz: ${quiz[0].topic} - ${quiz[0]._id}`);
    res.json(quiz[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});



// ✅ SAVE QUIZ RESULT
router.post("/submit", async (req, res) => {
  try {
    const { studentId, quizId, class: studentClass, score, total } = req.body;

    // ✅ Strong validation
    if (!studentId || !quizId || !studentClass) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const result = await Result.create({
      studentId,
      quizId, 
      class: studentClass,
      score,
      total,
    });

    // Create or update the Score document
    await Score.findOneAndUpdate(
      { studentId, quizId },
      { studentId, quizId, score, total },
      { upsert: true, new: true } // Create if not exists, return new document
    );

    res.json({
      message: "✅ Score saved successfully",
      result,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
