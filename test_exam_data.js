// Test script to check exam data transformation
const sampleExam = {
  _id: '507f1f77bcf86cd799439011',
  title: 'Sample Exam',
  description: 'Test exam description',
  subject: 'Mathematics',
  department: 'BCA (Bachelor of Computer Applications)',
  semester: '3rd Semester',
  duration: 120,
  totalMarks: 100,
  passingMarks: 40,
  startDate: '2025-08-10T14:30:00.000Z',
  endDate: '2025-08-10T16:30:00.000Z',
  status: 'scheduled',
  instructions: ['Read all questions carefully'],
  questions: [],
  createdAt: '2025-08-09T10:00:00.000Z'
};

console.log('Original exam data:', sampleExam);

// Simulate the formatDateToTime function from frontend
const formatDateToTime = (date) => {
  if (!date) return '';
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

// Simulate the transformExamData function from frontend
const transformExamData = (backendExams) => {
  return backendExams.map(exam => {
    // Parse dates properly
    const startDate = exam.startDate ? new Date(exam.startDate) : null;
    const endDate = exam.endDate ? new Date(exam.endDate) : null;
    
    return {
      ...exam,
      // Keep semester as is from backend, or empty string if not present
      semester: exam.semester || '',
      examDate: startDate ? startDate.toISOString().split('T')[0] : '',
      timeLimit: exam.duration,
      // Format time correctly from Date object
      startTime: startDate ? formatDateToTime(startDate) : '',
      endTime: endDate ? formatDateToTime(endDate) : '',
    };
  });
};

const transformedExam = transformExamData([sampleExam])[0];
console.log('Transformed exam data:', transformedExam);

// Test the formatTime function used for display
const formatTime = (timeString) => {
  if (!timeString) return '';
  const [hours, minutes] = timeString.split(':');
  const date = new Date();
  date.setHours(parseInt(hours), parseInt(minutes));
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

console.log('Formatted start time for display:', formatTime(transformedExam.startTime));
console.log('Formatted end time for display:', formatTime(transformedExam.endTime));

// Test sample API request data
const sampleCreateRequest = {
  title: 'Test Exam',
  description: 'This is a test exam description for debugging',
  department: 'BCA (Bachelor of Computer Applications)',
  semester: '3rd Semester',
  examDate: '2025-08-10',
  timeLimit: 120,
  startTime: '14:30',
  endTime: '16:30',
  totalMarks: 100,
  passingMarks: 40,
  instructions: 'Read all questions carefully'
};

console.log('Sample create request:', sampleCreateRequest);

// Convert to backend format
const examCreateData = {
  title: sampleCreateRequest.title,
  description: sampleCreateRequest.description,
  subject: sampleCreateRequest.department.split(' ')[0], // Extract subject from department
  department: sampleCreateRequest.department,
  semester: sampleCreateRequest.semester,
  duration: parseInt(sampleCreateRequest.timeLimit),
  totalMarks: parseInt(sampleCreateRequest.totalMarks),
  passingMarks: parseInt(sampleCreateRequest.passingMarks),
  startDate: new Date(`${sampleCreateRequest.examDate}T${sampleCreateRequest.startTime}:00`).toISOString(),
  endDate: new Date(`${sampleCreateRequest.examDate}T${sampleCreateRequest.endTime}:00`).toISOString(),
  instructions: sampleCreateRequest.instructions ? [sampleCreateRequest.instructions] : [],
  settings: {
    shuffleQuestions: false,
    showResults: true,
    allowReview: true,
    negativeMarking: false,
    negativeMarkingValue: 0
  }
};

console.log('Backend create data:', examCreateData);
