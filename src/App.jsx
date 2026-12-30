import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import StudyMode from './pages/StudyMode';
import FixedPractice from './pages/FixedPractice';
import UntimedPractice from './pages/UntimedPractice';
import RandomPractice from './pages/RandomPractice';
import ManageQuestions from './pages/ManageQuestions';
import ReviewMode from './pages/ReviewMode';
import Analytics from './pages/Analytics';
import ManageUsers from './pages/ManageUsers';
import ManagePlans from './pages/ManagePlans';
import KeyboardHelp from './components/common/KeyboardHelp';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import { NavigationGuardProvider } from './contexts/NavigationGuardContext';

export default function App() {
  return (
    <NavigationGuardProvider>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/study"
            element={
              <ProtectedRoute>
                <StudyMode />
              </ProtectedRoute>
            }
          />
          <Route
            path="/practice-fixed"
            element={
              <ProtectedRoute>
                <FixedPractice />
              </ProtectedRoute>
            }
          />
          <Route
            path="/practice-untimed"
            element={
              <ProtectedRoute>
                <UntimedPractice />
              </ProtectedRoute>
            }
          />
          <Route
            path="/practice-random"
            element={
              <ProtectedRoute>
                <RandomPractice />
              </ProtectedRoute>
            }
          />
          <Route
            path="/review"
            element={
              <ProtectedRoute>
                <ReviewMode />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manage-questions"
            element={
              <ProtectedRoute requireAdmin={true}>
                <ManageQuestions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute requireAdmin={true}>
                <ManageUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/plans"
            element={
              <ProtectedRoute requireAdmin={true}>
                <ManagePlans />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <KeyboardHelp />
    </NavigationGuardProvider>
  );
}
