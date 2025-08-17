const mongoose = require('mongoose');
const Question = require('./models/Question');
const Exam = require('./models/Exam');

async function checkDatabase() {
  try {
    await mongoose.connect('mongodb://localhost:27017/online_exam_system', {});
    
    console.log('Connected to MongoDB');
    
    // Check questions
    const questions = await Question.find({});
    console.log(`\nQuestions found: ${questions.length}`);
    
    if (questions.length > 0) {
      questions.forEach((q, i) => {
        console.log(`${i+1}. "${q.question}" (Type: ${q.type}, Subject: ${q.subject}, Department: ${q.department}, Points: ${q.points})`);
      });
    }
    
    // Check exams
    const exams = await Exam.find({}).populate('questions');
    console.log(`\nExams found: ${exams.length}`);
    
    if (exams.length > 0) {
      exams.forEach((e, i) => {
        console.log(`${i+1}. "${e.title}" (Subject: ${e.subject}, Department: ${e.department}, Questions: ${e.questions.length})`);
      });
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.disconnect();
  }
}

checkDatabase();
