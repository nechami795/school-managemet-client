import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { Chart } from 'primereact/chart';

const Graph = ({ classId, teacherId }) => {
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedTest, setSelectedTest] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [tests, setTests] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [chartData, setChartData] = useState(null);
  const [grades, setGrades] = useState([]);
  const [yearlyData, setYearlyData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!teacherId) return;
    const fetchSubjects = async () => {
      try {
        const token = localStorage.getItem('token');

        const response = await axios.get(`http://localhost:8080/subject/getSubjectsByTeacherId/${teacherId}`, {
          headers: {
            Authorization: token,
          },
        });
        setSubjects(response.data);
        setError(null);
      } catch (err) {
        setError('Error fetching subjects: ' + err.message);
      }
    };
    fetchSubjects();
  }, [teacherId]);

  useEffect(() => {
    if (!selectedSubject || !classId || !teacherId) {
      setTests([]);
      return;
    }

    const fetchExams = async () => {
      const token = localStorage.getItem('token');

      try {
        const response = await axios.get('http://localhost:8080/exam/getExamsBySubjectAndClass', {
          params: { subjectId: selectedSubject, classId, teacherId }, headers: {
            Authorization: token,
          },
        },);
        setTests(response.data);
        setError(null);
      } catch (err) {
        setError('Error fetching exams: ' + err.message);
      }
    };

    const fetchYearlyAverage = async () => {
      const token = localStorage.getItem('token');

      try {
        const year = new Date().getFullYear();
        const response = await axios.get('http://localhost:8080/grade/getAverageGradeBySubjectOfYear', {
          params: { subjectId: selectedSubject, classId, teacherId, year }, headers: {
            Authorization: token,
          },
        },);
        console.log('Received data from server:', response.data);

        const exams = response.data;
        const labels = exams.map(e => new Date(e.examDate).toLocaleDateString('en-US'));
        const averages = exams.map(e => e.averageGrade);

        setYearlyData({
          labels,
          datasets: [{
            label: 'Exam Average by Date',
            backgroundColor: '#42A5F5',
            data: averages
          }],
        });
      } catch (err) {
        setError('Error loading yearly average: ' + err.message);
        setYearlyData(null);
      }
    };

    fetchExams();
    fetchYearlyAverage();
  }, [selectedSubject, classId, teacherId]);

  const fetchGrades = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');

    try {
      const response = await axios.get(`http://localhost:8080/grade/getGradesByExamAndClass/${selectedTest}`, {
        headers: {
          Authorization: token,
        },
      });
      const grades = response.data;
      setGrades(grades);

      if (!grades.length) {
        setChartData(null);
        setLoading(false);
        return;
      }

      const labels = grades.map(g => `${g.studentId.firstName} ${g.studentId.lastName}`);
      const studentScores = grades.map(g => g.grade);
      const average = studentScores.reduce((a, b) => a + b, 0) / studentScores.length;
      const averageScores = new Array(studentScores.length).fill(average);

      setChartData({
        labels,
        datasets: [
          { label: 'Student Grade', backgroundColor: '#42A5F5', data: studentScores },
          { label: 'Class Average', backgroundColor: '#66BB6A', data: averageScores },
        ],
      });
      setError(null);
    } catch (err) {
      setError('Error loading grades: ' + err.message);
      setChartData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedTest) fetchGrades();
  }, [selectedTest]);

  const calculateMedian = (grades) => {
    const values = grades.map(g => g.grade).sort((a, b) => a - b);
    const mid = Math.floor(values.length / 2);
    return (values.length % 2 === 0)
      ? ((values[mid - 1] + values[mid]) / 2).toFixed(2)
      : values[mid].toFixed(2);
  };

  const calculateStdDev = (grades) => {
    const values = grades.map(g => g.grade);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length;
    return Math.sqrt(variance).toFixed(2);
  };

  const calculateDistribution = (grades) => {
    let group90 = 0, group80 = 0, group70 = 0, groupLow = 0;
    grades.forEach(g => {
      if (g.grade >= 90) group90++;
      else if (g.grade >= 80) group80++;
      else if (g.grade >= 70) group70++;
      else groupLow++;
    });
    return [group90, group80, group70, groupLow];
  };

  const chartStyle = { width: '360px', height: '250px', margin: 'auto' };


  return (
    <div className="graph-container">
      <h2 className="graph-title">Grade Analysis Dashboard</h2>
      <div className="graph-card">
        <h3 className="graph-subtitle">Select Subject</h3>
        <Dropdown
          value={selectedSubject}
          options={subjects.map(sub => ({ label: sub.name, value: sub._id }))}
          onChange={e => { setSelectedSubject(e.value); setSelectedTest(null); setSelectedFeature(null); setError(null); }}
          placeholder="Choose a subject"
          className="graph-dropdown w-full md:w-60 mb-4"
        />

        {yearlyData && (
          <div className="chart-container">
            <h3 className="graph-subtitle">Yearly Average Grades</h3>
            <Chart type="line" data={yearlyData} />
          </div>
        )}

        {selectedSubject && (
          <div className="graph-card">
            <h3 className="graph-subtitle">Select Exam</h3>
            <Dropdown
              value={selectedTest}
              options={tests.map(test => ({ label: new Date(test.examDate).toLocaleDateString('he-IL'), value: test._id }))}
              onChange={e => { setSelectedTest(e.value); setSelectedFeature(null); setError(null); }}
              placeholder="Choose an exam"
              className="graph-dropdown w-full md:w-60 mb-4"
            />
          </div>
        )}

        {selectedTest && (
          <div className="graph-card">
            <div className="graph-buttons">
              <Button
                icon="pi pi-chart-bar"
                tooltip="Average vs Grades"
                className="average-button p-button-rounded p-button-outlined"
                onClick={() => setSelectedFeature('average')}
              />
              <Button
                icon="pi pi-chart-pie"
                tooltip="Grade Distribution"
                className="distribution-button p-button-rounded p-button-outlined"
                onClick={() => setSelectedFeature('distribution')}
              />
              <Button
                icon="pi pi-calculator"
                tooltip="Standard Deviation"
                className="stddev-button p-button-rounded p-button-outlined"
                onClick={() => setSelectedFeature('stddev')}
              />
              <Button
                icon="pi pi-percentage"
                tooltip="Median"
                className="median-button p-button-rounded p-button-outlined"
                onClick={() => setSelectedFeature('median')}
              />
            </div>

            {loading && <div className="stats-display">Loading data...</div>}

            {selectedFeature === 'average' && chartData && !loading && (
              <div className="chart-container">
                <Chart type="bar" data={chartData} />
              </div>
            )}

            {selectedFeature === 'distribution' && !loading && (
              <div className="chart-container">
                <Chart type="pie" data={{
                  labels: ['90+', '80-89', '70-79', '<70'],
                  datasets: [{
                    data: calculateDistribution(grades),
                    backgroundColor: ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B']
                  }]
                }} />
              </div>
            )}

            {selectedFeature === 'stddev' && !loading && (
              <div className="stats-display">
                Standard Deviation: <strong>{calculateStdDev(grades)}</strong>
              </div>
            )}

            {selectedFeature === 'median' && !loading && (
              <div className="stats-display">
                Median Grade: <strong>{calculateMedian(grades)}</strong>
              </div>
            )}
          </div>
        )}

        {error && <div className="error-message">{error}</div>}
      </div>
    </div>
  );
};

export default Graph;
