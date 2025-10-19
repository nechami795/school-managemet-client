import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { MultiSelect } from "primereact/multiselect";
import { InputTextarea } from "primereact/inputtextarea";
import { Divider } from "primereact/divider";
import axios from "axios";
import { Dropdown } from "primereact/dropdown";
import usePageTitle from "../hooks/usePageTitle";
import { Card } from "primereact/card";
import { Toast } from "primereact/toast";

const AdminSettings = () => {

  usePageTitle("admin settings");
  const [className, setClassName] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [recipientType, setRecipientType] = useState("");
  const [selectedRecipient, setSelectedRecipient] = useState([]);
  const [message, setMessage] = useState("");
  const [recipientList, setRecipientList] = useState([]);
  const [allClasses, setAllClasses] = useState([]);
  const [selectedClassToDelete, setSelectedClassToDelete] = useState(null);
  const toast = React.useRef(null);

  const showToast = (severity, summary, detail) => {
    toast.current.show({
      severity,
      summary,
      detail,
      life: 3000
    });
  };
  const recipientOptions = [
    { label: "Student", value: "student" },
    { label: "Class", value: "class" },
    { label: "Teacher", value: "teacher" },
  ];

  const fetchClasses = async () => {
    const token = localStorage.getItem('token');

    try {
      const response = await axios.get("http://localhost:8080/class/getAllClasses", {
        headers: {
          Authorization: token,
        },
      });
      const classOptions = response.data.map((c) => ({
        label: c.name,
        value: c._id,
      }));
      setAllClasses(classOptions);
      return classOptions;
    } catch (error) {
      console.error("error fetch classes", error.message);
      return [];
    }
  };

  const handleStudents = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token found in localStorage");

      const response = await axios.get("http://localhost:8080/student/getAllStudents", {
        headers: { Authorization: token },
      });

      return response.data.map((student) => ({
        label: `${student.firstName} ${student.lastName}`,
        value: student._id,
      }));
    } catch (error) {
      console.error("error fetch students", error.message);
      return [];
    }
  };

  const handleTeachers = async () => {
    const token = localStorage.getItem('token');

    try {
      const response = await axios.get("http://localhost:8080/teacher/getAllTeachers", {
        headers: {
          Authorization: token,
        },
      });
      return response.data.map((teacher) => ({
        label: `${teacher.firstName} ${teacher.lastName}`,
        value: teacher._id,
      }));
    } catch (error) {
      console.error("error fetch teachers", error.message);
      return [];
    }
  };

  const handleClasses = async () => {
    return await fetchClasses();
  };

  const getRecipientList = async () => {
    if (recipientType === "student") return await handleStudents();
    if (recipientType === "class") return await handleClasses();
    if (recipientType === "teacher") return await handleTeachers();
    return [];
  };

  useEffect(() => {
    const fetchRecipients = async () => {
      const list = await getRecipientList();
      setRecipientList(list);
      setSelectedRecipient([]);
    };
    if (recipientType) {
      fetchRecipients();
    } else {
      setRecipientList([]);
      setSelectedRecipient([]);
    }
  }, [recipientType]);

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleAddClass = async () => {
    if (!className.trim()) {
      showToast('warn', 'Error', 'Please enter a class name');
      return;
    }
    const token = localStorage.getItem('token');

    try {
      const response = await axios.post("http://localhost:8080/class/createClass", {
        className: className.trim(),
      }, {
        headers: {
          Authorization: token,
        },
      });
      showToast('success', 'Success', 'Class added successfully');

      setClassName("");
      fetchClasses();
    } catch (error) {
      showToast('error', 'Error', 'Failed to add class');

    }
  };

  const handleDeleteClass = async () => {
    if (!selectedClassToDelete) {
      showToast('warn', 'Error', 'Please select a class to delete');
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `http://localhost:8080/class/deletClass/${selectedClassToDelete}`,
        {
          headers: {
            Authorization: token
          },
        }
      );
      showToast('success', 'Success', 'Class deleted successfully');


      setSelectedClassToDelete(null);
      fetchClasses();
    } catch (error) {
      showToast('error', 'Error', 'Failed to delete class');
    }
  };

  const handleAddSubject = async () => {
    if (!subjectName.trim()) {
      showToast('warn', 'Error', 'Please enter a subject name');
      return;
    }
    const token = localStorage.getItem('token');

    try {
      const response = await axios.post("http://localhost:8080/subject/createSubject", {
        name: subjectName.trim(),
      }, {
        headers: {
          Authorization: token,
        },
      });
      showToast('success', 'Success', 'Subject added successfully');


      setSubjectName("");
    } catch (error) {
      showToast('error', 'Error', 'Failed to add subject');

    }
  };

  const handleSendMessage = async () => {
    if (selectedRecipient.length === 0 || !recipientType || !message.trim()) {
      showToast('warn', 'Error', 'Please fill in all fields');

      return;
    }

    try {
      const token = localStorage.getItem('token');

      const response = await axios.post("http://localhost:8080/sendMail/sendMail", {
        recipientType,
        recipients: selectedRecipient,
        message,
      }, {
        headers: {
          Authorization: token,
        },
      });
      showToast('success', 'Success', 'Message sent successfully');

      setMessage("");
      setSelectedRecipient([]);
      setRecipientType(null);
    } catch (error) {
      console.error("שגיאה בשליחת הודעה:", error.response?.data || error.message);
      showToast('error', 'Error', 'Failed to send message');

    }
  };

  return (
    <div className="settings-container">
      <Toast ref={toast} position="top-center" />

      <Card className="settings-card">
        <h2 className="settings-title">
          <i className="pi pi-cog mr-2" style={{ color: '#8B5CF6' }}></i>
          Admin Settings
        </h2>

        <Divider align="center">
          <span className="text-600 font-medium">Class Management</span>
        </Divider>

        <div className="p-inputgroup">
          <InputText
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            placeholder="Class Name"
          />
          <Button
            label="Add Class"
            icon="pi pi-plus"
            className="add-class-btn"
            onClick={handleAddClass}
          />
        </div>

        <div style={{ marginBottom: "1.5rem" }}>
          <Dropdown
            value={selectedClassToDelete}
            options={allClasses}
            onChange={(e) => setSelectedClassToDelete(e.value)}
            placeholder="Select Class to Delete"
          />
          <Button
            label="Delete Class"
            icon="pi pi-trash"
            className="delete-class-btn p-button-outlined"
            onClick={handleDeleteClass}
            disabled={!selectedClassToDelete}
            style={{ width: "100%" }}
          />
        </div>

        <Divider align="center">
          <span className="text-600 font-medium">Subject Management</span>
        </Divider>

        <div className="p-inputgroup">
          <InputText
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            placeholder="Subject Name"
          />
          <Button
            label="Add Subject"
            icon="pi pi-plus"
            className="add-subject-btn"
            onClick={handleAddSubject}
          />
        </div>

        <Divider align="center">
          <span className="text-600 font-medium">Send Messages</span>
        </Divider>

        <div>
          <Dropdown
            value={recipientType}
            options={recipientOptions}
            onChange={(e) => setRecipientType(e.value)}
            placeholder="Select Recipient Type"
          />
          {recipientType && (
            <MultiSelect
              value={selectedRecipient}
              options={recipientList}
              onChange={(e) => setSelectedRecipient(e.value)}
              placeholder={`Select ${recipientType}(s)`}
              filter
              display="chip"
            />
          )}
          <InputTextarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter your message"
            rows={4}
          />
          <Button
            label="Send Message"
            icon="pi pi-send"
            className="send-message-btn p-button-outlined"
            onClick={handleSendMessage}
            disabled={!recipientType || selectedRecipient.length === 0 || !message}
            style={{ width: "100%" }}
          />
        </div>
      </Card>
    </div>
  );
};

export default AdminSettings;
