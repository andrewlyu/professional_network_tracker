import { Routes, Route, Link } from 'react-router-dom';
import { CreateReminderPage } from './pages/CreateReminderPage';
import { RemindersPage } from './pages/RemindersPage';

function App() {
  return (
    <div className="app">
      <header>
        <h1>Professional Network Tracker</h1>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/reminders">Reminders</Link>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<div>Welcome to Professional Network Tracker</div>} />
          <Route path="/reminders" element={<RemindersPage />} />
          <Route path="/reminders/new" element={<CreateReminderPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
