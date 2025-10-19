
import React, { useState, useEffect, useRef } from 'react';
import { classNames } from 'primereact/utils';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Toast } from 'primereact/toast';
import { Button } from 'primereact/button';
import { Toolbar } from 'primereact/toolbar';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import axios from 'axios';
import { Dropdown } from 'primereact/dropdown';
import { useNavigate } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle';
import { Card } from 'primereact/card';



const Students = () => {
    const navigate = useNavigate();
    usePageTitle("students");

    let emptyStudent = {
        studentId: '',
        firstName: '',
        lastName: '',
        email: '',
        classId: {},

    };
    const [students, setStudents] = useState([]);
    const [studentDialog, setStudentDialog] = useState(false);
    const [deleteStudentDialog, setDeleteStudentDialog] = useState(false);
    const [deleteStudentsDialog, setDeleteStudentsDialog] = useState(false);
    const [student, setStudent] = useState(emptyStudent);
    const [selectedStudents, setSelectedStudents] = useState(null);
    const [submitted, setSubmitted] = useState(false);
    const [globalFilter, setGlobalFilter] = useState(null);
    const [allClasses, setaAllClasses] = useState([]);
    const toast = useRef(null);
    const dt = useRef(null);
    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:8080/student/getAllStudents/', {
                headers: {
                    Authorization: token
                }
            });
            setStudents(response.data);
        } catch (error) {
            console.error(error);
        }
    };
    const fetchClasses = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:8080/class/getAllClasses/', {
                headers: {
                    Authorization: token
                }
            });
            setaAllClasses(response.data);
        } catch (error) {
            console.error(error);
        }
    };
    useEffect(() => {

        fetchStudents();
        fetchClasses();
    }, []);
    const deleteStudentById = async (Student) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(`http://localhost:8080/student/deleteStudent/${Student._id}`, {
                headers: {
                    Authorization: token
                }
            });
            console.log('Student deleted:', response.data);

        } catch (error) {
            console.error(error);
        }
    }
    const updateStudentById = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`http://localhost:8080/student/updateStudent/${student._id}`, student, {
                headers: {
                    Authorization: token
                }
            });

            console.log('Student update:', response.data);

        } catch (error) {
            console.error(error);
        }
    }
    const openNew = () => {
        setStudent(emptyStudent);
        setSubmitted(false);
        setStudentDialog(true);
    };

    const hideDialog = () => {
        setSubmitted(false);
        setStudentDialog(false);
    };

    const hideDeleteStudentDialog = () => {
        setDeleteStudentDialog(false);
    };

    const hideDeleteStudentsDialog = () => {
        setDeleteStudentsDialog(false);
    };

    const editStudent = (student) => {
        setStudent({ ...student });
        setStudentDialog(true);
    };

    const confirmDeleteStudent = (student) => {
        setStudent(student);
        setDeleteStudentDialog(true);
    };
    const deleteStudent = () => {
        deleteStudentById(student);
        let _students = students.filter((val) => val.id !== student.id);
        setStudents(_students);
        setDeleteStudentDialog(false);
        setStudent(emptyStudent);
        toast.current.show({ severity: 'success', summary: 'Successful', detail: 'Student Deleted', life: 3000 });
    };
    const createStudent = async (newStudent) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:8080/student/createStudent', newStudent, {
                headers: {
                    Authorization: token
                }
            });
            console.log('Student created:', response.data);
            return response.data.student;
        } catch (error) {
            console.error(error);
        }
    }
    const onInputChange = (e, name) => {
        const val = (e.target && e.target.value) || '';
        let _student = { ...student };
        _student[`${name}`] = val;
        setStudent(_student);
    };
    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };
    const saveStudent = async () => {
        setSubmitted(true);
    
        if (
            student.firstName.trim() &&
            student.lastName.trim() &&
            isValidEmail(student.email)
        ) {
            let _students = [...students];
            let _student = { ...student };
            _student.classId = student.classId._id;
    
            if (student._id) {
                const index = findIndexById(student._id);
                _students[index] = _student;
                await updateStudentById();
                toast.current.show({ severity: 'success', summary: 'Successful', detail: 'Student Updated', life: 3000 });
            } else {
                const newStudent = await createStudent(_student);
                _students.push(newStudent);
                toast.current.show({ severity: 'success', summary: 'Successful', detail: 'Student Created', life: 3000 });
            }
    
            setStudents(_students);
            setStudentDialog(false);
            setStudent(emptyStudent);
            fetchStudents();
        } else {
            if (!isValidEmail(student.email)) {
                toast.current.show({ severity: 'error', summary: 'Invalid Email', detail: 'Please enter a valid email address.', life: 3000 });
            }
        }
    };
    

    const findIndexById = (id) => {
        let index = -1;
        for (let i = 0; i < students.length; i++) {
            if (students[i].studentId === id) {
                index = i;
                break;
            }
        }
        return index;
    };

    const exportCSV = () => {
        dt.current.exportCSV();
    };

    const confirmDeleteSelected = () => {
        setDeleteStudentsDialog(true);
    };

    const deleteSelectedStudents = async () => {
        try {
            const token = localStorage.getItem('token');

            await Promise.all(
                selectedStudents.map(student => {
                    console.log("Deleting student with ID:", student.studentId);
                    return axios.delete(`http://localhost:8080/student/deleteStudent/${student._id}`, {
                        headers: { Authorization: token }
                    });
                })
            );


            const remainingStudents = students.filter(student => !selectedStudents.includes(student));

            setStudents(remainingStudents);
            setDeleteStudentsDialog(false);
            setSelectedStudents(null);
            toast.current.show({ severity: 'success', summary: 'Successful', detail: 'Students Deleted', life: 3000 });

        } catch (error) {
            console.error(error);
            toast.current.show({ severity: 'error', summary: 'Error', detail: 'Failed to delete students', life: 3000 });
        }
    };
    const leftToolbarTemplate = () => {
        return (
            <div className="flex flex-wrap gap-2">
                <Button
                    label="New"
                    icon="pi pi-plus"
                    className="student-button"
                    onClick={openNew}
                />
                <Button
                    label="Delete"
                    icon="pi pi-trash"
                    className="delete-button"
                    onClick={confirmDeleteSelected}
                    disabled={!selectedStudents || !selectedStudents.length}
                />
            </div>
        );
    };

    // עדכון ה-rightToolbarTemplate
    const rightToolbarTemplate = () => {
        return (
            <Button
                label="Export"
                icon="pi pi-upload"
                className="export-button"
                onClick={exportCSV}
            />
        );
    };

    // עדכון ה-actionBodyTemplate
    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2" key={rowData}>
                <Button
                    icon="pi pi-pencil"
                    rounded
                    className="student-button"
                    onClick={() => editStudent(rowData)}
                />
                <Button
                    icon="pi pi-trash"
                    rounded
                    className="delete-button"
                    onClick={() => confirmDeleteStudent(rowData)}
                />
            </div>
        );
    };





    const header = (
        <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
            <h4 className="m-0">Manage Students</h4>
            <IconField iconPosition="left">
                <InputIcon className="pi pi-search" />
                <InputText type="search" onInput={(e) => setGlobalFilter(e.target.value)} placeholder="Search..." />
            </IconField>
        </div>
    );

    const studentDialogFooter = (
        <React.Fragment>
            <Button
                label="Cancel"
                icon="pi pi-times"
                className="delete-button"
                onClick={hideDialog}
            />
            <Button
                label="Save"
                icon="pi pi-check"
                className="student-button"
                onClick={saveStudent}
            />
        </React.Fragment>
    );

    const deleteStudentDialogFooter = (
        <React.Fragment>
            <Button label="No" icon="pi pi-times" outlined onClick={hideDeleteStudentDialog} />
            <Button label="Yes" icon="pi pi-check" severity="danger" onClick={deleteStudent} />
        </React.Fragment>
    );

    const deleteStudentsDialogFooter = (
        <React.Fragment>
            <Button label="No" icon="pi pi-times" outlined onClick={hideDeleteStudentsDialog} />
            <Button label="Yes" icon="pi pi-check" severity="danger" onClick={deleteSelectedStudents} />
        </React.Fragment>
    );

    const selectedClassTemplate = (option, props) => {
        if (option && option.name) {
            return (
                <div className="flex align-items-center">
                    <div>{option.name}</div>
                </div>
            );
        }

        return <span>{props.placeholder}</span>;
    };

    const classOptionTemplate = (option) => {
        return (
            <div className="flex align-items-center">
                <div>{option?.name || 'Unnamed class'}</div>
            </div>
        );
    };

    return (
        <div className="surface-ground">
            <Toast ref={toast} />
            <Card className="mb-4 w-full" style={{ margin: 0, borderRadius: 0, marginTop: '4rem' }}>
                <div className="text-900 font-bold text-4xl mb-4 text-center">
                    <div className="text-900 font-medium text-xl mb-3">
                        <i className="pi pi-users mr-2"></i>
                        Student Management
                    </div>
                    <div className="text-600 font-medium">
                        <i className="pi pi-book mr-2"></i>
                        Manage and Monitor Student Records
                    </div>
                </div>

                <Toolbar
                    className="mb-4 surface-card "
                    left={leftToolbarTemplate}
                    right={rightToolbarTemplate}
                />

                <DataTable
                    ref={dt}
                    value={students}
                    selection={selectedStudents}
                    onSelectionChange={(e) => setSelectedStudents(e.value)}
                    dataKey="studentId"
                    paginator
                    rows={10}
                    rowsPerPageOptions={[5, 10, 25]}
                    paginatorTemplate="CurrentPageReport RowsPerPageDropdown FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
                    currentPageReportTemplate="Showing {first} to {last} of {totalRecords} students"
                    globalFilter={globalFilter}
                    header={header}
                    className=" surface-card w-full"
                    emptyMessage="No students found."
                    stripedRows
                    resizableColumns
                    columnResizeMode="expand"
                    scrollable={false}
                >
                    <Column selectionMode="multiple" exportable={false} style={{ width: '3rem' }} />
                    <Column field="studentId" header="ID" sortable style={{ width: '10%' }} />
                    <Column field="firstName" header="First Name" sortable style={{ width: '15%' }} />
                    <Column field="lastName" header="Last Name" sortable style={{ width: '15%' }} />
                    <Column field="classId.name" header="Class" sortable style={{ width: '15%' }} />
                    <Column field="email" header="Email" sortable style={{ width: '20%' }} />
                    <Column
                        field="grades"
                        header="Grade Sheet"
                        body={(rowData) => (
                            <Button
                                label="View Grades"
                                icon="pi pi-eye"
                                className="view-grades-button"
                                onClick={() => navigate(`/gradeSheet/${rowData._id}`)}
                            />
                        )}
                        style={{ width: '12%' }}
                    />
                    <Column
                        body={actionBodyTemplate}
                        exportable={false}
                        style={{ width: '13%', textAlign: 'center' }}
                    />
                </DataTable>
            </Card>

            <Dialog
                visible={studentDialog}
                style={{ width: '450px' }}
                header="Student Details"
                modal
                className="p-fluid"
                footer={studentDialogFooter}
                onHide={hideDialog}
            >
                <div className="grid p-fluid">
                    <div className="col-12 mb-2">
                        <div className="p-inputgroup">
                            <span className="p-inputgroup-addon">
                                <i className="pi pi-id-card"></i>
                            </span>
                            <InputText
                                placeholder="ID"
                                id="studentId"
                                value={student.studentId}
                                onChange={(e) => onInputChange(e, 'studentId')}
                                className={classNames({ 'p-invalid': submitted && !student.studentId })}
                            />
                        </div>
                        {submitted && !student.studentId && <small className="p-error">ID is required.</small>}
                    </div>

                    <div className="col-12 md:col-6 mb-2">
                        <div className="p-inputgroup">
                            <span className="p-inputgroup-addon">
                                <i className="pi pi-user"></i>
                            </span>
                            <InputText
                                placeholder="First Name"
                                id="firstName"
                                value={student.firstName}
                                onChange={(e) => onInputChange(e, 'firstName')}
                                className={classNames({ 'p-invalid': submitted && !student.firstName })}
                            />
                        </div>
                        {submitted && !student.firstName && <small className="p-error">First name is required.</small>}
                    </div>

                    <div className="col-12 md:col-6 mb-2">
                        <div className="p-inputgroup">
                            <span className="p-inputgroup-addon">
                                <i className="pi pi-user"></i>
                            </span>
                            <InputText
                                placeholder="Last Name"
                                id="lastName"
                                value={student.lastName}
                                onChange={(e) => onInputChange(e, 'lastName')}
                                className={classNames({ 'p-invalid': submitted && !student.lastName })}
                            />
                        </div>
                        {submitted && !student.lastName && <small className="p-error">Last name is required.</small>}
                    </div>

                    <div className="field">
                    <label htmlFor="email">Email</label>
                    <InputText
                        id="email"
                        value={student.email}
                        onChange={(e) => onInputChange(e, 'email')}
                        required
                        className={submitted && (!student.email || !isValidEmail(student.email)) ? 'p-invalid' : ''}
                    />
                    {submitted && !student.email && <small className="p-error">Email is required.</small>}
                    {submitted && student.email && !isValidEmail(student.email) && <small className="p-error">Invalid email format.</small>}
                </div>
                    <div className="col-12">
                        <div className="p-inputgroup">
                            <span className="p-inputgroup-addon">
                                <i className="pi pi-building"></i>
                            </span>
                            <Dropdown
                                value={student.classId}
                                onChange={(e) => {
                                    setStudent(prev => ({
                                        ...prev,
                                        classId: e.value
                                    }));
                                }}
                                options={allClasses}
                                optionLabel="name"
                                placeholder="Select Class"
                                filter
                                valueTemplate={selectedClassTemplate}
                                itemTemplate={classOptionTemplate}
                                className={classNames({ 'p-invalid': submitted && !student.classId })}
                            />
                        </div>
                        {submitted && !student.classId && <small className="p-error">Class is required.</small>}
                    </div>
                </div>
            </Dialog>

            <Dialog
                visible={deleteStudentDialog}
                style={{ width: '450px' }}
                header="Confirm Delete"
                modal
                footer={deleteStudentDialogFooter}
                onHide={hideDeleteStudentDialog}
            >
                <div className="confirmation-content flex align-items-center">
                    <i className="pi pi-exclamation-triangle mr-3" style={{ fontSize: '2rem', color: '#ff4d4d' }} />
                    <span>Are you sure you want to delete <b>{student.firstName} {student.lastName}</b>?</span>
                </div>
            </Dialog>

            <Dialog
                visible={deleteStudentsDialog}
                style={{ width: '450px' }}
                header="Confirm Delete"
                modal
                footer={deleteStudentsDialogFooter}
                onHide={hideDeleteStudentsDialog}
            >
                <div className="confirmation-content flex align-items-center">
                    <i className="pi pi-exclamation-triangle mr-3" style={{ fontSize: '2rem', color: '#ff4d4d' }} />
                    <span>Are you sure you want to delete the selected students?</span>
                </div>
            </Dialog>
        </div>
    );
}
export default Students