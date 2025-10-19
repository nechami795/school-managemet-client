import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card } from 'primereact/card';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import usePageTitle from '../hooks/usePageTitle';
import { Toast } from 'primereact/toast';

const ExamSchedule = ({ classId: propsClassId }) => {
  const location = useLocation();

  const classId = propsClassId || location.state?.classId;

  const userObj = useSelector((state) => state.userSlice);
  const user = userObj.user;

  usePageTitle('Exam Schedule');
  const isStudent = user.role === 'student';

  const [events, setEvents] = useState([]);
  const [showDialog, setShowDialog] = useState(false);

  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);

  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [examDate, setExamDate] = useState(null);
  const [editingExamId, setEditingExamId] = useState(null);

  const [showEventDialog, setShowEventDialog] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [classObj, setClassObj] = useState(null);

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
    console.log('Component mounted, fetching data...');
    fetchData();
  }, []);

  useEffect(() => {
    console.log('classId:', classId);
    console.log('classes:', classes);
    if (classId && classes.length > 0) {
      const foundClass = classes.find((c) => c._id === classId);
      console.log('Found class object:', foundClass);

      setClassObj(foundClass || null);
      fetchExams(classId);
    }
  }, [classId, classes]);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const config = {
      headers: {
        Authorization: token,
      },
    };

    try {
      const [teacherRes, subjectRes, classRes] = await Promise.all([
        axios.get('http://localhost:8080/teacher/getAllTeachers', config),
        axios.get('http://localhost:8080/subject/getSubjects', config),
        axios.get('http://localhost:8080/class/getAllClasses', config),
      ]);

      setTeachers(teacherRes.data || []);
      setSubjects(subjectRes.data || []);
      setClasses(classRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      setTeachers([]);
      setSubjects([]);
      setClasses([]);
    }
  };

  const fetchExams = async (id) => {
    console.log(`Fetching exams for classId: ${id}`);
    const token = localStorage.getItem('token');

    try {
      const response = await axios.get(`http://localhost:8080/exam/getExamByClassId/${id}`, {
        headers: {
          Authorization: token,
        }
      },);
      console.log('Raw exams from server:', response.data);
      const formatted = response.data.map((exam) => ({
        id: exam._id,
        title: `${exam.subject?.name || '---'} --- ${exam.teacherId?.firstName || ''} ${exam.teacherId?.lastName || ''}`,
        date: exam.examDate.split('T')[0],
        backgroundColor: '#f59e0b',
      }));
      console.log('Formatted events:', formatted);

      setEvents(formatted);
    } catch (error) {
      console.error('error fetching exams:', error);
      setEvents([]);
    }
  };

  const handleDateClick = (arg) => {
    if (isStudent) return;
    console.log('Date clicked:', arg.dateStr);

    setSelectedTeacher(null);
    setSelectedSubject(null);
    setSelectedClass(classObj);
    setExamDate(new Date(arg.dateStr));
    setEditingExamId(null);
    setShowDialog(true);
  };

  const handleSave = async () => {
    console.log('Saving exam...');
    if (!selectedTeacher || !selectedSubject || !selectedClass || !examDate) {
      showToast('warn', 'Warning', 'All fields are required, please fill them');
      return;
    }

    const payload = {
      teacherId: selectedTeacher._id,
      subject: selectedSubject._id,
      classId: selectedClass._id,
      examDate: examDate.toISOString(),
    };
    console.log('Payload to save:', payload);
    const token = localStorage.getItem('token');

    try {
      if (editingExamId) {
        console.log(`Updating exam with ID: ${editingExamId}`);

        await axios.put(`http://localhost:8080/exam/updateExam/${editingExamId}`, payload, {
          headers: {
            Authorization: token,
          }
        });
        showToast('success', 'Success', 'Exam updated successfully');

      } else {
        console.log('Creating new exam');

        await axios.post('http://localhost:8080/exam/createExam', payload, {
          headers: {
            Authorization: token,
          }
        });
        showToast('success', 'Success', 'Exam created successfully');

      }
      await fetchExams(selectedClass._id);
      setShowDialog(false);
      setEditingExamId(null);
    } catch (error) {
      console.error('Error saving exam:', error.response?.data || error.message);
      showToast('error', 'Error', 'Failed to save exam, please try again');
    }
  };

  const handleEventClick = async (clickInfo) => {
    const examId = clickInfo.event.id;
    console.log('Event clicked. Exam ID:', examId);
    const token = localStorage.getItem('token');

    try {
      const { data } = await axios.get(`http://localhost:8080/exam/getExamById/${examId}`, {
        headers: {
          Authorization: token,
        }
      });
      console.log('Fetched exam data:', data);
      setSelectedTeacher(data.teacherId);
      setSelectedSubject(data.subject);
      setSelectedClass(data.classId);
      setExamDate(new Date(data.examDate));
      setEditingExamId(data._id);
      setSelectedEvent(clickInfo.event);
      setShowEventDialog(true);
    } catch (error) {
      console.error('Error fetching exam for editing:', error);
      showToast('error', 'Error', 'Failed to load exam details, please try again');
    }
  };

  const handleDelete = async () => {
    if (!editingExamId) return;
    console.log('Deleting exam with ID:', editingExamId);
    const token = localStorage.getItem('token');

    try {
      await axios.delete(`http://localhost:8080/exam/deleteExam/${editingExamId}`, {
        headers: {
          Authorization: token,
        }
      });
      await fetchExams(selectedClass._id);
      setShowEventDialog(false);
      setEditingExamId(null);
      showToast('success', 'Success', 'Exam deleted successfully');

    } catch (error) {
      console.error('Error deleting exam:', error.response?.data || error.message);
      showToast('error', 'Error', 'Failed to delete exam, please try again');
    }
  };

  const handleEditOpen = () => {
    setShowEventDialog(false);
    setShowDialog(true);
  };

  if (!classObj) return <div>Loading class information...</div>;

  return (
    <Card className="exam-schedule-card p-4 my-4 shadow-md">
      <Toast ref={toast} />
      <div className="exam-schedule-header">
        <h2 className="exam-schedule-title">
          <i className="pi pi-calendar"></i>
          Exam Schedule - {classObj.name}
        </h2>
        {!isStudent && (
          <Button
            label="Add Exam"
            icon="pi pi-plus"
            className="add-exam-btn p-button-outlined"
            onClick={() => {
              setSelectedTeacher(null);
              setSelectedSubject(null);
              setSelectedClass(classObj);
              setExamDate(null);
              setEditingExamId(null);
              setShowDialog(true);
            }}
          />
        )}
      </div>

      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        events={events}
        height="auto"
        dateClick={handleDateClick}
        eventClick={handleEventClick}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,dayGridYear',
        }}
        eventDisplay="block"
        eventContent={(arg) => {
          const [subject, teacher] = arg.event.title.split(' --- ');
          return (
            <div className="text-sm">
              <i className="pi pi-book mr-2 text-blue-500"></i>
              <b>{subject}</b>
              <br />
              <span className="text-gray-600">{teacher}</span>
            </div>
          );
        }}
      />
      {!isStudent && (
        <Dialog
          header={editingExamId ? 'Update Exam' : 'Add Exam'}
          visible={showDialog}
          onHide={() => setShowDialog(false)}
          className="exam-dialog"
        >
          <div className="exam-details">
            <Dropdown
              options={teachers}
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.value)}
              optionLabel="firstName"
              placeholder="Select teacher"
              className="w-full"
            />
            <Dropdown
              options={subjects}
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.value)}
              optionLabel="name"
              placeholder="Select subject"
              className="w-full"
            />
            <Dropdown
              options={classes}
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.value)}
              optionLabel="name"
              placeholder="Select class"
              className="w-full"
            />
            <Calendar value={examDate} onChange={(e) => setExamDate(e.value)} dateFormat="yy-mm-dd" className="w-full" />
            <Button label="Save" icon="pi pi-check" onClick={handleSave} />
          </div>
        </Dialog>)}

      <Dialog
        header="Exam Details"
        visible={showEventDialog}
        onHide={() => setShowEventDialog(false)}
        className="exam-details-dialog"
        footer={
          !isStudent ? (
            <div className="flex justify-end gap-2">
              <Button label="Delete" icon="pi pi-trash" className="delete-btn p-button-outlined" onClick={handleDelete} />
              <Button label="Update" icon="pi pi-pencil" className="update-btn p-button-outlined" onClick={handleEditOpen} />
              <Button label="Cancel" icon="pi pi-times" className="p-button-outlined" onClick={() => setShowEventDialog(false)} />
            </div>
          ) : (
            <div className="flex justify-end">
              <Button label="Close" icon="pi pi-times" className="p-button-outlined" onClick={() => setShowEventDialog(false)} />
            </div>
          )
        }
      >
        <div className="exam-details">
          <div className="exam-detail-item">
            <i className="pi pi-building"></i>
            <span className="exam-detail-label">Class:</span>
            <span>{selectedClass?.name || '---'}</span>
          </div>
          <div className="exam-detail-item">
            <i className="pi pi-user"></i>
            <span className="exam-detail-label">Teacher:</span>
            <span>{selectedTeacher ? `${selectedTeacher.firstName} ${selectedTeacher.lastName}` : '---'}</span>
          </div>
          <div className="exam-detail-item">
            <i className="pi pi-book"></i>
            <span className="exam-detail-label">Subject:</span>
            <span>{selectedSubject?.name || '---'}</span>
          </div>
          <div className="exam-detail-item">
            <i className="pi pi-calendar"></i>
            <span className="exam-detail-label">Date:</span>
            <span>{examDate ? examDate.toLocaleDateString() : '---'}</span>
          </div>
        </div>
      </Dialog>
    </Card>
  );
};

export default ExamSchedule;
