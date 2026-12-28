import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import StudyMode from './pages/StudyMode';
import FixedPractice from './pages/FixedPractice';
import UntimedPractice from './pages/UntimedPractice';
import RandomPractice from './pages/RandomPractice';
import ManageQuestions from './pages/ManageQuestions';
import ReviewMode from './pages/ReviewMode';
import Analytics from './pages/Analytics';
import KeyboardHelp from './components/common/KeyboardHelp';
import Navbar from './components/common/Navbar';
import { NavigationGuardProvider } from './contexts/NavigationGuardContext';

export default function App() {
  return (
    <NavigationGuardProvider>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/study" element={<StudyMode />} />
          <Route path="/practice-fixed" element={<FixedPractice />} />
          <Route path="/practice-untimed" element={<UntimedPractice />} />
          <Route path="/practice-random" element={<RandomPractice />} />
          <Route path="/manage-questions" element={<ManageQuestions />} />
          <Route path="/review" element={<ReviewMode />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </main>
      <KeyboardHelp />
    </NavigationGuardProvider>
  );
}
