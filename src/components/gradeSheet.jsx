import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputNumber } from 'primereact/inputnumber';
import 'primereact/resources/themes/saga-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle';
import { useSelector } from 'react-redux';
import GradeSubjectGraphs from './gradeSubjectGraphs';
import { Toast } from 'primereact/toast';

const GradeSheet = () => {

  usePageTitle("grade sheet");
  const { studentId } = useParams();
  const [gradesData, setGradesData] = useState([]);
  const [editingRows, setEditingRows] = useState({});
  const [expandedRows, setExpandedRows] = useState(null);

  const [showGraphDialog, setShowGraphDialog] = useState(false);
  const [selectedSubjectForGraph, setSelectedSubjectForGraph] = useState('');
  const userObj = useSelector((state) => state.userSlice);
  const user = userObj.user;

  const toast = React.useRef(null);

  const showToast = (severity, summary, detail) => {
    toast.current.show({
      severity,
      summary,
      detail,
      life: 3000
    });
  };

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `http://localhost:8080/grade/getGradesByStudentId/${studentId}`,
          { headers: { Authorization: token } }
        );
        const grades = response.data;

        const processed = grades.reduce((acc, grade) => {
          const subjectName = grade.examId?.subject?.name;
          const gradeId = grade._id;
          const examDate = grade.examId?.examDate;
          const gradeValue = grade.grade;

          if (!subjectName || !gradeId) return acc;

          let subject = acc.find(s => s.subject === subjectName);
          if (!subject) {
            subject = { subject: subjectName, exams: [] };
            acc.push(subject);
          }
          subject.exams.push({ gradeId, examDate, grade: gradeValue });
          return acc;
        }, []);

        setGradesData(processed);
      } catch (error) {
        console.error('Error fetching grades:', error);
      }
    };

    fetchGrades();
  }, [studentId]);

  const calcAverage = (exams) => {
    if (!exams.length) return 0;
    const sum = exams.reduce((acc, e) => acc + e.grade, 0);
    return (sum / exams.length).toFixed(2);
  };

  const onRowEditInit = (event) => {
    setEditingRows(prev => ({ ...prev, [event.data.gradeId]: true }));
  };

  const onRowEditCancel = (event) => {
    setEditingRows(prev => {
      const copy = { ...prev };
      delete copy[event.data.gradeId];
      return copy;
    });
  };

  const onRowEditSave = async (event) => {
    const { newData } = event;
    if (newData.grade < 0 || newData.grade > 100) {
      showToast('warn', 'Warning', 'Please enter a valid grade between 0 and 100');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:8080/grade/updateGrade/${newData.gradeId}`,
        { grade: newData.grade },
        { headers: { Authorization: token } }
      );

      setGradesData(prev => {
        const copy = [...prev];
        for (let subject of copy) {
          const examIndex = subject.exams.findIndex(e => e.gradeId === newData.gradeId);
          if (examIndex !== -1) {
            subject.exams[examIndex] = { ...newData };
            break;
          }
        }
        return copy;
      });

      onRowEditCancel(event);
      showToast('success', 'Success', 'Grade updated successfully');

    } catch (error) {
      showToast('error', 'Error', 'Failed to update grade');
      console.error("Error updating grade:", error);
    }
  };

  const gradeEditor = (options) => {
    return (
      <InputNumber
        value={options.value}
        onValueChange={e => options.editorCallback(e.value)}
        mode="decimal"
        min={0}
        max={100}
        showButtons
        buttonLayout="horizontal"
        decrementButtonClassName="p-button-text"
        incrementButtonClassName="p-button-text"
        style={{ width: '100px' }}
      />
    );
  };


  const examsTableBodyTemplate = (subject) => {
    return (
      <DataTable
        value={subject.exams}
        editMode="row"
        dataKey="gradeId"
        editingRows={editingRows}
        onRowEditInit={onRowEditInit}
        onRowEditCancel={onRowEditCancel}
        onRowEditSave={onRowEditSave}
        responsiveLayout="scroll"
        className="p-datatable-sm"
      >
        <Column
          field="examDate"
          header="תאריך מבחן"
          style={{ minWidth: '200px' }}
          body={row => row.examDate ? new Date(row.examDate).toLocaleDateString('he-IL') : ''}
        />
        <Column
          field="grade"
          header="ציון"
          editor={gradeEditor}
          style={{ width: '150px', textAlign: 'right' }}
          bodyStyle={{ textAlign: 'right' }}
          sortable
        />
        {user.role !== 'student' && (
          <Column
            rowEditor
            headerStyle={{ width: '100px' }}
            bodyStyle={{ textAlign: 'center' }}
          />
        )}
      </DataTable>
    );
  };


  const openGraphDialog = (subjectName) => {
    setSelectedSubjectForGraph(subjectName);
    setShowGraphDialog(true);
  };

  const closeGraphDialog = () => {
    setShowGraphDialog(false);
    setSelectedSubjectForGraph('');
  };


  const onRowToggle = (e) => {
    setExpandedRows(e.data);
  };

  return (
    <div className="grade-sheet-container">
      <Toast ref={toast} />

      <h2 className="grade-sheet-title">Grade Sheet</h2>

      <DataTable
        value={gradesData}
        dataKey="subject"
        expandedRows={expandedRows}
        onRowToggle={onRowToggle}
        rowExpansionTemplate={examsTableBodyTemplate}
        responsiveLayout="scroll"
        className="grade-table p-datatable-gridlines p-datatable-sm"
        paginator
        rows={5}
      >
        <Column expander style={{ width: '3rem' }} />
        <Column field="subject" header="Subject" />
        <Column
          header="Average Grade"
          body={row => calcAverage(row.exams)}
          style={{ textAlign: 'right', width: '150px' }}
        />
        <Column
          header="Graphs"
          body={rowData => (
            <Button
              icon="pi pi-chart-line"
              className="graph-button p-button-rounded p-button-outlined"
              onClick={() => openGraphDialog(rowData.subject)}
            />
          )}
          style={{ textAlign: 'center', width: '120px' }}
        />
      </DataTable>

      <Dialog
        header={`Graphs for Subject: ${selectedSubjectForGraph}`}
        visible={showGraphDialog}
        style={{ width: '90vw', maxWidth: '900px' }}
        modal
        onHide={closeGraphDialog}
        className="grade-dialog"
      >
        {showGraphDialog && (
          <GradeSubjectGraphs
            studentId={studentId}
            subjectName={selectedSubjectForGraph}
          />
        )}
      </Dialog>
    </div>
  );
};

export default GradeSheet;
