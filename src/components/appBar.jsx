import { Menubar } from 'primereact/menubar';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { OverlayPanel } from 'primereact/overlaypanel';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../store/UserSlice';
import { useEffect, useRef } from 'react';

const AppBar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const userObj = useSelector((state) => state.userSlice);
  const user = userObj.user;

  const op = useRef(null);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
  };

  const handleLogin = () => {
    navigate('/');
  };

  const start = (
    <span 
      className="app-logo" 
      onClick={() => navigate('/menu')}
      style={{
        display: 'inline-block',
        height: '70px',       
        overflow: 'visible',  
        lineHeight: 0,        
      }}
    >
      <img 
        src="/logo2.png" 
        alt="Logo" 
        className="logo-image" 
        style={{
          height: '100%',         
          transform: 'scale(1)',  
          transformOrigin: 'center',
          display: 'block',
          paddingLeft: '2rem', 
          paddingLeft: '2rem', 
        }} 
      />
    </span>
  );

 const end = user?.firstName ? (
    <div className="flex align-items-center gap-3">
      <Avatar
        label={user.firstName[0]}
        shape="circle"
        className="user-avatar"
        size="large"
        onClick={(e) => op.current.toggle(e)}
      />
      <OverlayPanel ref={op} dismissable showCloseIcon>
        <div className="user-panel">
           <p><strong>Name:</strong> {user.firstName} {user.lastName}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> {user.role}</p>
          <Button
            label="Logout"
            icon="pi pi-sign-out"
            className="logout-button p-button-outlined"
            onClick={handleLogout}
          />
        </div>
      </OverlayPanel>
    </div>
  ) : (
    <Button
      label="Login"
      icon="pi pi-sign-in"
      className="login-button p-button-outlined"
      onClick={handleLogin}
    />
  );

  return (
    <div className="app-bar">
      <Menubar
        start={start}
        end={end}
        className="p-menubar"
      />
    </div>
  );
};

export default AppBar;