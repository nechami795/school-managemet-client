import React from 'react';
import { Card } from 'primereact/card';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ScrollTop } from 'primereact/scrolltop';
import { Divider } from 'primereact/divider';
import usePageTitle from '../hooks/usePageTitle';
//import './styles.css'; // ייבוא הקובץ שהכנת

// ...existing imports...

const Menu = () => {
  const navigate = useNavigate();
  const userObj = useSelector((state) => state.userSlice);
  const user = userObj.user;
  usePageTitle("Menu Dashboard");
  const pages = [];

  switch (user.role) {
    case 'admin':
      pages.push(
        { name: 'Students', path: '/students', icon: 'pi pi-users', color: '#3B82F6', description: 'Manage student records and academic progress' },
        { name: 'Teachers', path: '/teachers', icon: 'pi pi-user', color: '#10B981', description: 'Oversee teaching staff and assignments' },
        { name: 'Classes', path: '/classes', icon: 'pi pi-building', color: '#8B5CF6', description: 'Monitor class schedules and activities' },
        { name: 'Settings', path: '/setting', icon: 'pi pi-cog', color: '#F59E0B', description: 'Configure system preferences and options' }
      );
      break;
    case 'teacher':
      pages.push(
        { name: 'Classes', path: '/Classes', icon: 'pi pi-users', color: '#3B82F6', description: 'View and manage your class schedules' },
        { name: 'Weekly Schedule', path: '/weeklySchedule', icon: 'pi pi-calendar', color: '#8B5CF6', teacherId: user._id, description: 'Plan and organize your weekly activities' }
      );
      break;
    case 'student':
      pages.push(
        { name: 'Grade Sheet', path: `/gradeSheet/${user._id}`, icon: 'pi pi-book', color: '#3B82F6', description: 'Track your academic performance' },
        { name: 'Exam Schedule', path: `/examSchedule`, icon: 'pi pi-calendar', color: '#F97316', classId: user.classId, description: 'Stay updated with upcoming exams' }
      );
      break;
    default:
      pages.push(
        { name: 'Home', path: '/', icon: 'pi pi-home', color: '#F59E0B', description: 'Return to main dashboard' }
      );
  }

  return (
    <div className="surface-ground px-4 py-8 md:px-6 lg:px-8">
      <div className="text-900 font-bold text-6xl mb-4 text-center">
        <Card className="surface-card shadow-2 border-round p-4">
          <div className="text-900 font-medium text-xl mb-3">Welcome to School Management System</div>
          <div className="text-600 font-medium">Empowering Education Through Technology</div>
          <div className="text-500 mt-3">
            {user.role === 'admin' && "Streamline your administrative tasks and enhance educational oversight"}
            {user.role === 'teacher' && "Manage your classes and schedules with ease"}
            {user.role === 'student' && "Track your academic journey and stay organized"}
          </div>
        </Card>
      </div>

      <Divider align="center">
        <span className="text-600 font-medium">Quick Access</span>
      </Divider>

      <div className="grid">
        {pages.map((page, index) => (
          <div key={index} className="col-12 md:col-6 lg:col-3 p-3">
            <Card 
              className="shadow-2 surface-card cursor-pointer hover:shadow-8 transition-duration-300"
              onClick={() => {
                if (page.teacherId) {
                  navigate(page.path, { state: { teacherId: page.teacherId } });
                }
                else if (page.classId) {
                  navigate(page.path, { state: { classId: page.classId } });
                } else {
                  navigate(page.path);
                }
              }}
            >
              <div className="flex flex-column align-items-center text-center p-4">
                <div 
                  className="flex align-items-center justify-content-center border-circle w-4rem h-4rem mb-3"
                  style={{ backgroundColor: `${page.color}20` }}
                >
                  <i className={`${page.icon} text-2xl`} style={{ color: page.color }}></i>
                </div>
                <div className="text-900 font-medium text-xl mb-2">{page.name}</div>
                <div className="text-600 line-height-3">{page.description}</div>
              </div>
            </Card>
          </div>
        ))}
      </div>

      <Divider align="center">
        <span className="text-600 font-medium">System Features</span>
      </Divider>

      <div className="text-center p-4">
        <Card className="surface-card shadow-1">
          <div className="text-900 font-medium mb-3">Comprehensive School Management</div>
          <div className="text-600 line-height-3">
            Access all your educational tools in one place. Streamline communication, 
            track progress, and enhance the learning experience with our integrated platform.
          </div>
        </Card>
      </div>

      <ScrollTop 
        threshold={100} 
        className="w-2rem h-2rem border-round bg-primary" 
        icon="pi pi-arrow-up"
      />
    </div>
  );
};

export default Menu;