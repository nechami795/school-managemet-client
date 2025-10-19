import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { FiEdit, FiTrash } from 'react-icons/fi';
import { useLocation } from 'react-router';
import usePageTitle from '../hooks/usePageTitle';
import { useSelector } from 'react-redux';

const WeeklySchedule = ({ teacherId: propsTeacherId }) => {

    usePageTitle("Weekly Schedule");

      const userObj = useSelector((state) => state.userSlice);
  const user = userObj.user;

    const location = useLocation();
    const teacherId = propsTeacherId || location.state?.teacherId;

    const [schedule, setSchedule] = useState([]);
    const [editDialogVisible, setEditDialogVisible] = useState(false);
    const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);
    const [classToDelete, setClassToDelete] = useState(null);
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [newSubject, setNewSubject] = useState('');
    const [addLessonDialogVisible, setAddLessonDialogVisible] = useState(false);
    const [selectedClassId, setSelectedClassId] = useState(null);
    const [selectedDay, setSelectedDay] = useState(null);
    const [selectedHour, setSelectedHour] = useState(null);
    const [editSubject, setEditSubject] = useState('');
    const [editClassId, setEditClassId] = useState(null);
    const [subjectToEdit, setSubjectToEdit] = useState(null);
    const [userRole, setUserRole] = useState(null);


    useEffect(() => {
        const fetchSchedule = async () => {
            const token = localStorage.getItem('token');

            try {
                const response = await axios.get(`http://localhost:8080/schedule/getTeacherSchedule/${teacherId}`, {
                    headers: {
                        Authorization: token,
                    },
                });
                setSchedule(response.data);
            } catch (error) {
                console.error('Error fetching schedule:', error);
            }
        };

        const fetchClasses = async () => {
            const token = localStorage.getItem('token');
            try {
                const response = await axios.get('http://localhost:8080/class/getAllClasses', {
                    headers: {
                        Authorization: token,
                    },
                });
                setClasses(response.data);
            } catch (error) {
                console.error('Error fetching classes:', error);
            }
        };

        const fetchSubjects = async () => {
            const token = localStorage.getItem('token');

            try {
                const response = await axios.get('http://localhost:8080/subject/getSubjects', {
                    headers: {
                        Authorization: token,
                    },
                }); // הנחתי שיש API כזה
                setSubjects(response.data);
            } catch (error) {
                console.error('Error fetching subjects:', error);
            }
        };

        if (teacherId) {
            fetchSchedule();
            fetchClasses();
            fetchSubjects();
            setUserRole(user.role);
        } else {
            console.error("teacherId is not defined");
        }
    }, [teacherId, schedule]);

    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const hours = ['1', '2', '3', '4', '5', '6', '7', '8'];

    const openAddLessonDialog = (day, hour) => {
        setSelectedClassId(null);
        setNewSubject('');
        setSelectedDay(day);
        setSelectedHour(hour);
        setAddLessonDialogVisible(true);
    };

    const openEditDialog = (subject) => {
        if (subject) {
            setEditSubject(subject.subject);
            setEditClassId(subject.classId);
            setSubjectToEdit(subject);
            setEditDialogVisible(true);
        }
    };

    const updateSchedule = async () => {
        if (subjectToEdit && subjectToEdit._id) {
            const updatedSchedule = {
                teacherId: teacherId,
                subject: editSubject,
                classId: editClassId._id,
                day: subjectToEdit.day,
                time: subjectToEdit.time,
            };
            const token = localStorage.getItem('token');

            try {
                const response = await axios.put(`http://localhost:8080/schedule/updateSchedule/${subjectToEdit._id}`, updatedSchedule, {
                    headers: {
                        Authorization: token,
                    },
                });
                const updatedScheduleList = schedule.map(entry =>
                    entry._id === subjectToEdit._id ? response.data : entry
                );
                setSchedule(updatedScheduleList);
                setEditDialogVisible(false);
            } catch (error) {
                console.error('Error updating schedule:', error);
            }
        }
    };

    const handleDeleteLesson = async (subjectId) => {
        const token = localStorage.getItem('token');

        try {
            await axios.delete(`http://localhost:8080/schedule/deleteSchedule/${subjectId}`, {
                headers: {
                    Authorization: token,
                },
            });
            const updatedSchedule = schedule.filter(entry => entry._id !== subjectId);
            setSchedule(updatedSchedule);
            setConfirmDeleteVisible(false);
        } catch (error) {
            console.error('Error deleting schedule:', error);
        }
    };

    const createSchedule = async () => {
        try {
            const newSchedule = {
                teacherId: teacherId,
                subject: newSubject._id,
                classId: selectedClassId._id,
                day: selectedDay,
                time: selectedHour,
            };
            const token = localStorage.getItem('token');

            const response = await axios.post('http://localhost:8080/schedule/createSchedule', newSchedule, {
                headers: {
                    Authorization: token,
                },
            });
            setSchedule(prevSchedule => [...prevSchedule, response.data]); // ע
            setAddLessonDialogVisible(false);
            //fetchSchedule(); // הוספת קריאה זו

        } catch (error) {
            console.error('Error creating schedule:', error);
        }
    };

    const openDeleteConfirmation = (subject) => {
        setClassToDelete(subject);
        setConfirmDeleteVisible(true);
    };

    const deleteClass = async () => {
        if (classToDelete) {
            await handleDeleteLesson(classToDelete._id);
        }
        setConfirmDeleteVisible(false);
    };


return (
    <div className="schedule-container">
        <table className="schedule-table">
            <thead>
                <tr>
                    <th>Hours</th>
                    {daysOfWeek.map((day) => (
                        <th key={day}>{day}</th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {hours.map((hour) => (
                    <tr key={hour}>
                        <td>{hour}</td>
                        {daysOfWeek.map((day) => {
                            const subject = schedule.find(entry => entry.day === day && entry.time === hour);
                            return (
                                <td key={day}>
                                    {subject ? (
                                        <div className="lesson-cell">
                                            <div className="subject-name">{subject.subject?.name || 'לא זוהה'}</div>
                                            <div className="class-name">{subject.classId?.name || 'לא זוהה'}</div>
                                            {userRole === 'admin' && (
                                                <div className="flex gap-2">
                                                    <Button
                                                        icon="pi pi-pencil"
                                                        className="edit-lesson-button p-button-text"
                                                        onClick={() => openEditDialog(subject)}
                                                    />
                                                    <Button
                                                        icon="pi pi-trash"
                                                        className="delete-lesson-button p-button-text"
                                                        onClick={() => openDeleteConfirmation(subject)}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    ) : (userRole === 'admin' && (
                                        <Button 
                                            label="Add Lesson" 
                                            className="add-lesson-button p-button-outlined"
                                            onClick={() => openAddLessonDialog(day, hour)} 
                                        />
                                    ))}
                                </td>
                            );
                        })}
                    </tr>
                ))}
            </tbody>
        </table>

        {/* עדכון הדיאלוגים */}
        <Dialog visible={addLessonDialogVisible} header="Add Lesson" onHide={() => setAddLessonDialogVisible(false)}>
            <div className="flex flex-column gap-3">
                <div className="flex flex-column gap-2">
                    <label>Select Class:</label>
                    <Dropdown value={selectedClassId} options={classes} onChange={(e) => setSelectedClassId(e.value)} optionLabel="name" placeholder="בחר כיתה" />
                </div>
                <div className="flex flex-column gap-2">
                    <label>Select Subject:</label>
                    <Dropdown value={newSubject} options={subjects} onChange={(e) => setNewSubject(e.value)} optionLabel="name" placeholder="בחר מקצוע" />
                </div>
                <Button label="Save" className="add-lesson-button" onClick={createSchedule} />
            </div>
        </Dialog>


        <Dialog visible={confirmDeleteVisible} header="Confirm Delete" onHide={() => setConfirmDeleteVisible(false)}>
            <p>Are you sure you want to delete the lesson: {classToDelete ? classToDelete.subject.name : ''}?</p>
            <Button label="Yes" onClick={deleteClass} />
            <Button label="No" onClick={() => setConfirmDeleteVisible(false)} />
        </Dialog>

        <Dialog visible={editDialogVisible} header="Edit Lesson" onHide={() => setEditDialogVisible(false)}>
                <div>
                <label>Select Class:</label>
                    <Dropdown value={editClassId} options={classes} onChange={(e) => setEditClassId(e.value)} optionLabel="name" placeholder="בחר כיתה" />
                <label>Select Subject:</label>
                    <Dropdown value={editSubject} options={subjects} onChange={(e) => setEditSubject(e.value)} optionLabel="name" placeholder="בחר מקצוע" />
                </div>
            <Button label="Update" onClick={updateSchedule} />
            </Dialog>
        </div>
    );
};

export default WeeklySchedule;
