import React from 'react';
import Button from '../components/Button';

const LogInSignUp = () => {
    return (
        <div className= "justify content space-between align items-center min-h-screen p-6">
            <Button 
                        label="Log In"
                        actionType="navigate"
                        params={{ to: '/LoginSignUp' }}
                        onAction={(type, params) => {
                            // Navigation will be handled here
                            console.log('Navigating to:', params.to);
                        }}
                    />
            <Button 
                        label="Sign Up"
                        actionType="navigate"
                        params={{ to: '/LoginSignUp' }}
                        onAction={(type, params) => {
                            // Navigation will be handled here
                            console.log('Navigating to:', params.to);
                        }}
                    />
        </div>
    )
}
export default LogInSignUp;