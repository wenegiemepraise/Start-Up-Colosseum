import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Background from './images/Background.webp';
import Welcome from './pages/Welcome';
import LogInSignUp from './pages/LogInSignUp';
import Form from './pages/Form';
import Difficulty from './pages/Difficulty';
import Modes from './pages/Modes';
import Idea from './pages/Idea';
import Arena from './pages/Arena';
import Result from './pages/Result';
import Profile from './pages/Profile';
import Debates from './pages/Debates';
import ViewDebate from './pages/ViewDebate';
import { MusicProvider } from './components/MusicProvider';
import MusicToggle from './components/MusicToggle';

const App = () => {
  return (
    <MusicProvider>
      <BrowserRouter>
        <div className="min-h-screen w-full relative">
            <MusicToggle />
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
            <Routes>
              <Route path="/" element={<Welcome />} />
              <Route path="/LoginSignUp" element={<LogInSignUp />} />
              <Route path="/Form" element={<Form />} />
              <Route path="/Difficulty" element={<Difficulty />} />
              <Route path="/Modes" element={<Modes />} />
              <Route path="/Idea" element={<Idea />} />
              <Route path="/Arena" element={<Arena />} />
              <Route path="/Result" element={<Result />} />
              <Route path="/Profile" element={<Profile />} />
              <Route path="/Debates" element={<Debates />} />
              <Route path="/debate/:debateId" element={<ViewDebate />} />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </MusicProvider>
  );
}

export default App;
