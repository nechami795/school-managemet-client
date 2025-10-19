import React from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle';

const NotFound = () => {
    const navigate = useNavigate();
    usePageTitle("404 - Page Not Found");

    return (
        <div className="surface-ground px-4 py-8 md:px-6 lg:px-8 flex align-items-center justify-content-center min-h-screen">
            <Card className="surface-card shadow-2 border-round w-full md:w-8 p-6">
                <div className="flex flex-column align-items-center text-center">
                    <div
                        className="flex align-items-center justify-content-center border-circle w-6rem h-6rem mb-4"
                        style={{ backgroundColor: '#F9731620' }}
                    >
                        <i className="pi pi-exclamation-triangle text-4xl" style={{ color: '#F97316' }}></i>
                    </div>

                    <div className="text-900 font-bold text-4xl mb-4">Page Not Found</div>
                    <div className="text-600 font-medium mb-6">The page you're looking for doesn't exist or you don't have the right permissions</div>

                    <Button
                        label="Return to Main Menu"
                        icon="pi pi-home"
                        className="p-button-outlined"
                        style={{
                            backgroundColor: '#3B82F620',
                            color: '#3B82F6',
                            border: '1px solid #3B82F6'
                        }}
                        onClick={() => navigate('/menu')}
                    />
                </div>
            </Card>
        </div>
    );
};

export default NotFound;