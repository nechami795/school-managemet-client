import React, { useEffect, useState, useRef } from 'react';
import { Chart } from 'primereact/chart';
import axios from 'axios';

const LineChart = React.memo(({ examData }) => {
  const data = {
    labels: examData.map(e => e.date),
    datasets: [
      {
        label: 'Your Grade', data: examData.map(e => e.grade),
        fill: false,
        borderColor: '#3B82F6',
        backgroundColor: '#3B82F620',
        tension: 0.4,
      },
      {
        label: 'Class Average',
        data: examData.map(e => e.classAverage ?? null),
        fill: false,
        borderColor: '#10B981',
        backgroundColor: '#10B98120',
        tension: 0.4,
      },
    ],
  };

  return <Chart type="line" data={data} />;
});
const GradeSubjectGraphs = ({ studentId, subjectName }) => {
  const [examData, setExamData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedExam, setSelectedExam] = useState('');
  const [gradeForSelectedExam, setGradeForSelectedExam] = useState(null);
  const [classAverageForSelectedExam, setClassAverageForSelectedExam] = useState(null);

  const classAveragesCache = useRef({});

  useEffect(() => {
    classAveragesCache.current = {};
    setSelectedExam('');
    setGradeForSelectedExam(null);
    setClassAverageForSelectedExam(null);

    const fetchGrades = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `http://localhost:8080/grade/getGradesByStudentId/${studentId}`,
          { headers: { Authorization: token } }
        );

        const subjectGrades = response.data.filter(
          grade => grade.examId?.subject?.name === subjectName
        );

        const exams = await Promise.all(subjectGrades.map(async grade => {
          const examId = grade.examId?._id;
          const date = new Date(grade.examId.examDate).toLocaleDateString('he-IL');
          const studentGrade = grade.grade;

          if (!classAveragesCache.current[examId]) {
            try {
              const avgRes = await axios.get(
                `http://localhost:8080/grade/averageGradeOfClassByExamId/${examId}`,
                { headers: { Authorization: token } }
              );
              classAveragesCache.current[examId] = avgRes.data.averageGrade;
            } catch (err) {
              classAveragesCache.current[examId] = null;
            }
          }

          return {
            examId: examId.toString(),
            date,
            grade: studentGrade,
            classAverage: classAveragesCache.current[examId],
          };
        }));

        setExamData(exams);
      } catch (error) {
        console.error('Error fetching grades:', error);
        setExamData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchGrades();
  }, [studentId, subjectName]);

  useEffect(() => {
    if (!selectedExam) {
      setGradeForSelectedExam(null);
      setClassAverageForSelectedExam(null);
      return;
    }

    const selected = examData.find(e => e.examId === selectedExam);
    if (!selected) {
      setGradeForSelectedExam(null);
      setClassAverageForSelectedExam(null);
      return;
    }

    setGradeForSelectedExam(selected.grade);
    setClassAverageForSelectedExam(selected.classAverage ?? null);
  }, [selectedExam, examData]);

  const barChartData = {
    labels: ['You', 'Class Average'],
    datasets: [
      {
        label: 'Selected Exam Grade',
        backgroundColor: ['#3B82F620', '#10B98120'],
        borderColor: ['#3B82F6', '#10B981'],
        borderWidth: 2,
        data: [
          gradeForSelectedExam ?? 0,
          classAverageForSelectedExam ?? 0,
        ],
      },
    ],
  };
  return (
    <div className="grade-graphs-container">
      <h2 className="grade-graphs-title">Graphs for Subject: {subjectName}</h2>

      {loading ? (
        <p className="loading-text">Loading data...</p>
      ) : examData.length === 0 ? (
        <p className="no-data-text">No exams available for this subject.</p>
      ) : (
        <>
          <h4 className="text-900 font-medium mb-3">Grades Over Time</h4>
          <LineChart examData={examData} />

          <div className="mt-4">
            <label htmlFor="examSelect" className="text-900 font-medium mr-2">
              Select exam for comparison:
            </label>
            <select
              id="examSelect"
              value={selectedExam}
              onChange={e => setSelectedExam(e.target.value)}
              className="exam-select"
            >
              <option value="" disabled>-- Select Exam --</option>
              {examData.map(exam => (
                <option key={exam.examId} value={exam.examId}>
                  Exam on {exam.date}
                </option>
              ))}
            </select>

            {selectedExam && (
              <>
                <h4 className="text-900 font-medium mt-4 mb-3">
                  Personal Grade vs Class Average Comparison
                </h4>
                <Chart type="bar" data={barChartData} />
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default GradeSubjectGraphs;
