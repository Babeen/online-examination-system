const mongoose = require('mongoose');
const Exam = require('./models/Exam');
const Question = require('./models/Question');

async function checkExamQuestions() {
  try {
    await mongoose.connect('mongodb://localhost:27017/online_exam_system');
    
    console.log('Checking Exam-Question Relationships...\n');
    
    const exams = await Exam.find({}).populate('questions');
    
    exams.forEach((exam, i) => {
      console.log(`${i+1}. "${exam.title}" (Subject: ${exam.subject})`);
      console.log(`   Department: ${exam.department}`);
      console.log(`   Questions (${exam.questions.length}):`);
      
      if (exam.questions.length === 0) {
        console.log('   ❌ No questions assigned to this exam!');
      } else {
        exam.questions.forEach((q, qi) => {
          console.log(`   ${qi+1}. "${q.question.substring(0,50)}..."`);
          console.log(`      Type: ${q.type}, Subject: ${q.subject}, Points: ${q.points}`);
        });
      }
      console.log('');
    });
    
    // Special check for Account exam
    const accountExam = exams.find(e => e.title.toLowerCase().includes('account'));
    if (accountExam) {
      console.log('🎯 ACCOUNT EXAM DETAILS:');
      console.log(`Title: ${accountExam.title}`);
      console.log(`Questions: ${accountExam.questions.length}`);
      if (accountExam.questions.length > 0) {
        console.log('Question details:');
        accountExam.questions.forEach(q => {
          console.log(`- "${q.question}"`);
          console.log(`  Subject: ${q.subject}, Department: ${q.department}`);
        });
      }
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.disconnect();
  }
}

checkExamQuestions();
