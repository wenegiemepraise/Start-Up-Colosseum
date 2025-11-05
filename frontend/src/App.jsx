import React from 'react';
import Background from './images/Background.webp';
import Welcome from './pages/Welcome';

const App = () => {
  return (
    <div className="min-h-screen w-full relative">
      {/* Background image with overlay */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: `url(${Background})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/50"></div>
      </div>

      {/* Application content */}
      <div className="relative z-10 min-h-screen">
        <Welcome />
      </div>
    </div>
  );
}

export default App;
