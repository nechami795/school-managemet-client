import React, { useEffect, useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ExamSchedule from './examSchedule';
import Graph from './graph';
import usePageTitle from '../hooks/usePageTitle';
import { Card } from 'primereact/card';
import { Toast } from 'primereact/toast';


const Classes = () => {
    const { user: teacher } = useSelector((state) => state.userSlice);

    usePageTitle("My Classes");

    const [classes, setClasses] = useState([]);
    const [expandedRows, setExpandedRows] = useState(null);
    const [selectedClass, setSelectedClass] = useState(null);
    const [exams, setExams] = useState([]);
    const [selectedExam, setSelectedExam] = useState(null);
    const [dialogVisible, setDialogVisible] = useState(false);
    const [dialogExamScheduleVisible, setDialogExamScheduleVisible] = useState(false);
    const [selectedClassForSchedule, setSelectedClassForSchedule] = useState(null);
    const [showGraphDialog, setShowGraphDialog] = useState(false);
    const [selectedClassForGraph, setSelectedClassForGraph] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const toast = useRef(null);

    const showToast = (severity, summary, detail) => {
        toast.current.show({
            severity,
            summary,
            detail,
            life: 3000
        });
    };

    const openExamScheduleDialog = (classObj) => {
        setSelectedClassForSchedule(classObj);
        setDialogExamScheduleVisible(true);
    };

    const openGraphDialog = (classObj) => {
        setSelectedClassForGraph(classObj);
        setShowGraphDialog(true);
    }

    const fileInputsRef = useRef({});
    const navigate = useNavigate();
    useEffect(() => {

        if (teacher && teacher._id) {
            setUserRole(teacher.role);
        }
    }, [teacher]);



    useEffect(() => {
        const fetchClasses = async () => {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: token,
                },
            };

            try {
                let response;

                if (userRole === 'teacher') {
                    response = await axios.get(`http://localhost:8080/class/getClassesByTeacher/${teacher._id}`, config);
                } else if (userRole === 'admin') {
                    response = await axios.get(`http://localhost:8080/class/getAllClasses`, config);
                }

                if (response) {
                    setClasses(response.data);
                }
            } catch (error) {
                console.error('שגיאה בקבלת הכיתות:', error);
            }
        };

        fetchClasses();
    }, [userRole, teacher?._id]);


    const loadStudents = (classObj) => (
        <DataTable value={classObj.students} responsiveLayout="scroll" stripedRows>
            <Column field="studentId" header="ID" />
            <Column field="firstName" header="First Name" />
            <Column field="lastName" header="Last Name" />
            <Column field="email" header="Email" />
            <Column
                field="grades"
                header="Grade sheet"
                body={(rowData) => (
                    <Button
                        label="View Grade sheet"
                        icon="pi pi-eye"
                        text
                        severity="info"
                        onClick={() => navigate(`/gradeSheet/${rowData._id}`)}
                    />
                )}
            />
        </DataTable>
    );

    const openExamDialog = async (classObj) => {
        setSelectedClass(classObj);
        const token = localStorage.getItem('token');
        try {
            const response = await axios.get(`http://localhost:8080/exam/getExamsByClassAndTeacher/${classObj._id}/teacher/${teacher._id}`, {
                headers: {
                    Authorization: token,
                },
            })
            setExams(response.data);
            setDialogVisible(true);
        } catch (error) {
            console.error(error);
        }

    };

    const downloadExcelTemplate = () => {
        if (!selectedExam) {
            showToast('warn', 'Warning', 'Please select an exam before downloading the template.');
            return;
        }

        const data = selectedClass.students.map((s) => ({
            studentId: s.studentId,
            firstName: s.firstName,
            lastName: s.lastName,
            email: s.email,
            grade: '',
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Grades');
        XLSX.writeFile(workbook, `grades_${selectedClass.name}_${selectedExam.subject.name}.xlsx`);
        setDialogVisible(false);
    };

    const handleFileUpload = async (e) => {
        if (!selectedExam) {
            showToast('warn', 'Warning', 'Please select an exam before uploading the file.');
            return;
        }

        const file = e.target.files[0];
        if (!file) {
            showToast('warn', 'Warning', 'Please select a file to upload.');
            return;
        }

        try {
            const data = await file.arrayBuffer();
            const workbook = XLSX.read(data);
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            const grades = XLSX.utils.sheet_to_json(sheet);
            const token = localStorage.getItem('token');
            await axios.post(
                `http://localhost:8080/grade/uploadGradesFromExcel/${selectedExam._id}`,
                { grades }, {
                headers: {
                    Authorization: token,
                },
            }
            );
            showToast('success', 'Success', 'Grades updated successfully');
        } catch (error) {
            console.error('Error uploading file:', error);
            showToast('error', 'Error', 'An error occurred. Please verify the file and try again.');
        }
    };

    const downloadStudentsExcel = (classObj) => {
        const data = classObj.students.map((s) => ({
            studentId: s.studentId,
            firstName: s.firstName,
            lastName: s.lastName,
            email: s.email,
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
        XLSX.writeFile(workbook, `students_${classObj.name}.xlsx`);
    };

    const downloadEmptyStudentsExcel = (classObj) => {
        const data = [{
            studentId: '',
            firstName: '',
            lastName: '',
            email: '',
        }];

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'NewStudents');
        XLSX.writeFile(workbook, `add_students_template_${classObj.name}.xlsx`);
    };

    // const handleStudentsExcelUpload = async (e, classId) => {
    //     const file = e.target.files[0];
    //     if (!file) {
    //         alert('Please select a file to upload.');
    //         return;
    //     }

    //     try {
    //         const data = await file.arrayBuffer();
    //         const workbook = XLSX.read(data);
    //         const sheet = workbook.Sheets[workbook.SheetNames[0]];
    //         const newStudents = XLSX.utils.sheet_to_json(sheet);

    //         console.log("Extracted students data:", newStudents);  // הדפסת הנתונים

    //         const token = localStorage.getItem('token');

    //         const response = await axios.post(
    //             `http://localhost:8080/class/addStudentsFromExcel/${classId}`,
    //             { students: newStudents },
    //             {
    //                 headers: {
    //                     Authorization: token,
    //                 },
    //             }
    //         );

    //         console.log("Server Response:", response);
    //         alert('Students added successfully');
    //         const updatedClasses = await axios.get(`http://localhost:8080/class/getClassesByTeacher/${teacher._id}`, {
    //             headers: {
    //                 Authorization: token,
    //             },
    //         });
    //         setClasses(updatedClasses.data);

    //     } catch (error) {
    //         console.error('Error uploading file:', error);
    //         alert('An error occurred. Please verify the file and try again.');
    //     }
    // };


    return (
        <div className="surface-ground px-4 py-8 md:px-6 lg:px-8">
            <Toast ref={toast} position="top-center" />
            <Card className="surface-card shadow-2 border-round">
                <div className="text-900 font-bold text-4xl mb-4 text-center">
                    <div className="text-900 font-medium text-xl mb-3">
                        <i className="pi pi-building mr-2" style={{ color: '#8B5CF6' }}></i>
                        Class Management
                    </div>
                    <div className="text-600 font-medium">
                        <i className="pi pi-users mr-2" style={{ color: '#8B5CF6' }}></i>
                        Monitor and Manage Your Classes
                    </div>
                </div>

                <DataTable
                    value={classes}
                    expandedRows={expandedRows}
                    onRowToggle={(e) => setExpandedRows(e.data)}
                    rowExpansionTemplate={loadStudents}
                    dataKey="_id"
                    stripedRows
                    className="shadow-2 border-round"
                >
                    <Column
                        expander
                        style={{ width: '3rem', backgroundColor: '#8B5CF620' }}
                    />
                    <Column
                        field="name"
                        header={<><i className="pi pi-building mr-2"></i>Class Name</>}
                        sortable
                    />
                    <Column
                        header={<><i className="pi pi-cog mr-2"></i>Actions</>}
                        body={(rowData) => (
                            <div className="flex align-items-center justify-content-between w-full px-2">
                                <div className="flex gap-2">
                                    <Button
                                        icon="pi pi-file-excel"
                                        tooltip="Export Grades"
                                        className="p-button-rounded p-button-outlined"
                                        style={{ color: '#3B82F6', borderColor: '#3B82F6' }}
                                        onClick={() => openExamDialog(rowData)}
                                    />
                                    <Button
                                        icon="pi pi-users"
                                        tooltip="Export Students"
                                        className="p-button-rounded p-button-outlined"
                                        style={{ color: '#10B981', borderColor: '#10B981' }}
                                        onClick={() => downloadStudentsExcel(rowData)}
                                    />
                                    {userRole === 'admin' && (
                                        <>
                                            <Button
                                                icon="pi pi-download"
                                                tooltip="Download Template"
                                                className="p-button-rounded p-button-outlined"
                                                style={{ color: '#8B5CF6', borderColor: '#8B5CF6' }}
                                                onClick={() => downloadEmptyStudentsExcel(rowData)}
                                            />
                                            {/* <Button
                                                icon="pi pi-upload"
                                                tooltip="Upload Students"
                                                className="p-button-rounded p-button-outlined"
                                                style={{ color: '#F59E0B', borderColor: '#F59E0B' }}
                                                onClick={() => fileInputsRef.current['grades']?.click()}
                                            />
                                            <input
                                                type="file"
                                                accept=".xlsx, .xls"
                                                ref={(el) => (fileInputsRef.current['grades'] = el)}
                                                style={{ display: 'none' }}
                                                onChange={(e) => handleStudentsExcelUpload(e, selectedClassForSchedule?._id)}  // מעביר את ה-ID של הכיתה
                                            /> */}

                                        </>
                                    )}
                                    <Button
                                        icon="pi pi-calendar"
                                        tooltip="Exam Schedule"
                                        className="p-button-rounded p-button-outlined"
                                        style={{ color: '#F97316', borderColor: '#F97316' }}
                                        onClick={() => openExamScheduleDialog(rowData)}  // שולח את כל האובייקט
                                    />
                                    <Button
                                        icon="pi pi-chart-bar"
                                        tooltip="Show Graph"
                                        className="p-button-rounded p-button-outlined"
                                        style={{ color: '#3B82F6', borderColor: '#3B82F6' }}
                                        onClick={() => openGraphDialog(rowData)}  // שולח את כל האובייקט
                                    />
                                </div>
                            </div>
                        )}
                        style={{ minWidth: '420px' }}
                    />
                </DataTable>
            </Card>

            <Dialog
                visible={dialogVisible}
                onHide={() => setDialogVisible(false)}
                header={<span className="text-900 font-medium"><i className="pi pi-file-excel mr-2"></i>Select Exam</span>}
                className="border-round-2xl"
                style={{ width: '30vw', minWidth: '300px' }}
                breakpoints={{ '960px': '75vw', '640px': '90vw' }}
            >
                <div className="flex flex-column gap-4">
                    <Dropdown
                        value={selectedExam}
                        options={exams}
                        onChange={(e) => setSelectedExam(e.value)}
                        optionLabel="subject.name"
                        placeholder="Select an exam"
                        className="w-full"
                    />
                    <div className="flex gap-2 justify-content-end">
                        <Button
                            label="Download Template"
                            icon="pi pi-download"
                            className="p-button-outlined"
                            onClick={downloadExcelTemplate}
                            disabled={!selectedExam}
                        />
                        <Button
                            label="Upload Grades"
                            icon="pi pi-upload"
                            className="p-button-outlined p-button-success"
                            onClick={() => document.getElementById('gradeUpload').click()}
                            disabled={!selectedExam}
                        />
                        <input
                            id="gradeUpload"
                            type="file"
                            accept=".xlsx"
                            onChange={handleFileUpload}
                            style={{ display: 'none' }}
                        />
                    </div>
                </div>
            </Dialog>

            <Dialog
                visible={dialogExamScheduleVisible}
                onHide={() => setDialogExamScheduleVisible(false)}
                header={
                    <span className="text-900 font-medium">
                        <i className="pi pi-calendar mr-2"></i>
                        {`Exam Schedule - ${selectedClassForSchedule?.name || ''}`}
                    </span>
                }
                className="border-round-2xl"
                style={{ width: '90vw', minWidth: '400px' }}
                breakpoints={{ '960px': '75vw', '640px': '90vw' }}
            >
                <div className="card">
                    {selectedClassForSchedule && (
                        <ExamSchedule
                            classId={selectedClassForSchedule._id}
                            teacherId={teacher?._id}
                            className={selectedClassForSchedule}  
                        />
                    )}
                </div>
            </Dialog>

            <Dialog
                visible={showGraphDialog}
                onHide={() => setShowGraphDialog(false)}
                header={
                    <span className="text-900 font-medium">
                        <i className="pi pi-chart-bar mr-2"></i>
                        {`Grade Analysis - ${selectedClassForGraph?.name || ''}`}
                    </span>
                }
                className="border-round-2xl"
                style={{ width: '60vw' }}
                breakpoints={{ '960px': '75vw', '640px': '90vw' }}
            >
                <div className="card">
                    {selectedClassForGraph && (
                        <div className="surface-card p-4 border-round">
                            <Graph
                                classId={selectedClassForGraph._id}
                                teacherId={teacher?._id}
                                className={selectedClassForGraph.name}
                            />
                        </div>
                    )}
                </div>
            </Dialog>
        </div>
    );
};

export default Classes;