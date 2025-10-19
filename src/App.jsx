import './App.css'
// import 'primereact/resources/themes/saga-orange/theme.css'; // או כל נושא אחר
// import 'primereact/resources/primereact.min.css';
// import 'primeicons/primeicons.css';
// import './index.css'
import { Route, Routes } from 'react-router-dom'
import React, { lazy, Suspense, useEffect } from 'react';
import AppBar from './components/appBar';
import { useDispatch } from 'react-redux';
import { setUser } from './store/UserSlice';
import NotFound from './components/NotFound';



const LazyMenu = lazy(() => import('./components/menu'))
const LazyLogin = lazy(() => import('./components/login'));
const LazyStudents = lazy(() => import('./components/students')); // טעינה עצלנית של הסטודנטים
const LazyTeachers = lazy(() => import('./components/teachers')); // טעינה עצלנית של הסטודנטים
const LazyGradeSheet = lazy(() => import('./components/gradeSheet')); // טעינה עצלנית של הסטודנטים
const LazyClasses = lazy(() => import('./components/classes'));
const LazyWeeklySchedule = lazy(() => import('./components/weeklySchedule'));
const LazyAdminSetting = lazy(() => import('./components/setting')); 
const LazyExamSchedule = lazy(()=> import('./components/examSchedule'))
const LazyGradeSubjectGraph = lazy(() => import('./components/gradeSubjectGraphs')); // טעינה עצלנית של הסטודנטים
function App() {

  const dispatch = useDispatch();
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      dispatch(setUser(JSON.parse(savedUser)));
    }
  }, []);

  return (
    <>
      <AppBar />
      <Routes>
         <Route path="/" element={<Suspense fallback={"loading..."}><LazyLogin /></Suspense>} />         
        <Route path="/menu" element={<Suspense fallback={"loading..."}><LazyMenu /></Suspense>}/>
        <Route path="students" element={<Suspense fallback={"loading..."}><LazyStudents /></Suspense>} />
        <Route path="teachers" element={<Suspense fallback={"loading..."}><LazyTeachers /></Suspense>} />
        <Route path="gradeSheet/:studentId" element={<Suspense fallback={"loading..."}><LazyGradeSheet /></Suspense>} />
        <Route path="classes" element={<Suspense fallback={"loading..."}><LazyClasses /></Suspense>} />
        <Route path="/weeklySchedule" element={<Suspense fallback={"loading..."}><LazyWeeklySchedule /></Suspense>} />
        <Route path="/setting" element={<Suspense fallback={"loading..."}><LazyAdminSetting /></Suspense>} />
       <Route path="/examSchedule" element={<Suspense fallback={"loading..."}>< LazyExamSchedule/></Suspense>} />
       <Route path="/gradeSubjectGraphs/:studentId/:subjectName" element={<Suspense fallback={"loading..."}><LazyGradeSubjectGraph /></Suspense>} />
<Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;

