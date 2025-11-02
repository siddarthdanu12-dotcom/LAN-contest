import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, Code, Trophy, Users, FileText, LogOut, Moon, Sun, Clock, Send, Download, Trash2, Plus, Award, TrendingUp, Calendar, CheckCircle, XCircle, AlertTriangle, Zap } from 'lucide-react';
import './App.css';

const API_BASE = "http://localhost:5000/api";


const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        onLogin(data.user);
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Connection error. Make sure backend is running on localhost:5001');
    }
    setLoading(false);
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, name, email })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        onLogin(data.user);
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      setError('Connection error');
    }
    setLoading(false);
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <Code size={40} color="#4f46e5" />
          <h1 className="login-title">Local Codex</h1>
          <p className="login-subtitle">Connected to Backend • Secure • Real-time</p>
        </div>

        {error && (
          <div className="error-box">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {!isRegister ? (
          <>
            <div className="role-selector">
              <button
                className={`role-button ${role === 'user' ? 'active' : ''}`}
                onClick={() => setRole('user')}
              >
                Student/User
              </button>
              <button
                className={`role-button ${role === 'admin' ? 'active' : ''}`}
                onClick={() => setRole('admin')}
              >
                Admin
              </button>
            </div>

            <input
              className="input"
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              className="input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="login-button" onClick={handleLogin} disabled={loading}>
              {loading ? 'Logging in...' : `Login as ${role === 'admin' ? 'Admin' : 'Student'}`}
            </button>

            <div className="switch-auth">
              Don't have an account?{' '}
              <span className="switch-link" onClick={() => setIsRegister(true)}>
                Register
              </span>
            </div>
          </>
        ) : (
          <>
            <input
              className="input"
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="input"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              className="input"
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              className="input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="login-button" onClick={handleRegister} disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </button>

            <div className="switch-auth">
              Already have an account?{' '}
              <span className="switch-link" onClick={() => setIsRegister(false)}>
                Login
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const LeaderboardPanel = ({ user, token, selectedContest }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const res = await fetch(`${API_BASE}/leaderboard/${selectedContest}`, { headers });
      const data = await res.json();
      setLeaderboard(data.leaderboard || []);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    }
    setLoading(false);
  }, [token, selectedContest]);

  useEffect(() => {
    if (selectedContest) {
      fetchLeaderboard();
    }
  }, [selectedContest, fetchLeaderboard]);

  if (!selectedContest) {
    return (
      <div className="leaderboard-panel">
        <div className="leaderboard-empty">
          <Trophy size={32} />
          <p>Select a contest to view leaderboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="leaderboard-panel">
      <div className="leaderboard-header">
        <Trophy size={24} />
        <h3>Contest Leaderboard</h3>
      </div>

      {loading ? (
        <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>
      ) : leaderboard.length > 0 ? (
        <div className="leaderboard-list">
          {leaderboard.map((entry, idx) => (
            <div 
              key={entry.userId} 
              className={`leaderboard-entry ${idx === 0 ? 'top' : ''}`}
            >
              <div className="rank-badge">
                {idx === 0 && <Zap size={16} />}
                {idx === 1 && <Award size={16} />}
                {idx === 2 && <Trophy size={16} />}
                {idx > 2 && <span className="rank-number">#{entry.rank}</span>}
              </div>
              <div className="entry-info">
                <p className="entry-name">{entry.name}</p>
                <p className="entry-username">@{entry.username}</p>
              </div>
              <div className="entry-score">
                <span className="score-value">{entry.score}</span>
                <span className="score-label">pts</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="leaderboard-empty">
          <Users size={24} />
          <p>No submissions yet</p>
        </div>
      )}
    </div>
  );
};

const AdminDashboard = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const [view, setView] = useState('dashboard');
  const [contests, setContests] = useState([]);
  const [users, setUsers] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [plagiarismData, setPlagiarismData] = useState([]);
  const [selectedContest, setSelectedContest] = useState(null);
  const [stats, setStats] = useState(null);
  const [newContest, setNewContest] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    problems: []
  });
  const [newProblem, setNewProblem] = useState({
    title: '',
    description: '',
    inputFormat: '',
    outputFormat: '',
    sampleInput: '',
    sampleOutput: '',
    memoryLimit: 256,
    testCases: [],
    type: 'coding', // Add type field to distinguish between coding and non-coding problems
    // Add new fields for different question types
    options: ['', '', '', ''], // For multiple choice
    correctOption: '', // For multiple choice
    correctAnswer: '' // For one word answers
  });
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const token = user.token;

  // Function to format execution time in HH:MM:SS format
  const formatExecutionTime = (seconds) => {
    const date = new Date(seconds * 1000);
    return date.toISOString().substr(11, 8);
  };

  const fetchAdminData = useCallback(async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      if (view === 'dashboard') {
        const res = await fetch(`${API_BASE}/stats/admin`, { headers });
        const data = await res.json();
        setStats(data.stats);
      } else if (view === 'contests') {
        const res = await fetch(`${API_BASE}/contests`, { headers });
        const data = await res.json();
        setContests(data.contests);
      } else if (view === 'users') {
        const res = await fetch(`${API_BASE}/users`, { headers });
        const data = await res.json();
        setUsers(data.users);
      } else if (view === 'submissions') {
        const res = await fetch(`${API_BASE}/submissions/all`, { headers });
        const data = await res.json();
        setSubmissions(data.submissions);
      } else if (view === 'plagiarism') {
        if (selectedContest) {
          const res = await fetch(`${API_BASE}/plagiarism/${selectedContest}`, { headers });
          const data = await res.json();
          setPlagiarismData(data.flagged);
        }
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  }, [token, view, selectedContest]);

  useEffect(() => {
    fetchAdminData();
  }, [view, fetchAdminData]);

  // Add effect to periodically refresh user data when on users view
  useEffect(() => {
    let interval;
    if (view === 'users') {
      // Refresh user data every 30 seconds to show real-time online status
      interval = setInterval(() => {
        fetchAdminData();
      }, 30000);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [view, fetchAdminData]);

  const createContest = async () => {
    if (!newContest.title || !newContest.startTime || !newContest.endTime) {
      alert('Please fill all required fields');
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/contests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newContest)
      });

      if (response.ok) {
        alert('Contest created successfully');
        setNewContest({ title: '', description: '', startTime: '', endTime: '', problems: [] });
        setView('contests');
        fetchAdminData();
      }
    } catch (err) {
      console.error('Error creating contest:', err);
    }
  };

  const addProblemToContest = () => {
    if (!newProblem.title || !newProblem.description) {
      alert('Please fill all problem fields');
      return;
    }

    // Validate memory limit
    if (newProblem.memoryLimit < 1 || newProblem.memoryLimit > 1024) {
      alert('Memory limit must be between 1 and 1024 MB');
      return;
    }

    // Validate based on problem type
    if (newProblem.type === 'multiple-choice') {
      if (!newProblem.options.some(option => option.trim() !== '') || !newProblem.correctOption) {
        alert('Please fill all multiple choice fields');
        return;
      }
    } else if (newProblem.type === 'one-word') {
      if (!newProblem.correctAnswer.trim()) {
        alert('Please enter the correct answer');
        return;
      }
    }

    // For non-coding problems, clear coding-specific fields
    const problemToAdd = {...newProblem};
    if (newProblem.type !== 'coding') {
      delete problemToAdd.inputFormat;
      delete problemToAdd.outputFormat;
      delete problemToAdd.sampleInput;
      delete problemToAdd.sampleOutput;
      delete problemToAdd.testCases;
    }

    // For non-multiple-choice problems, clear those fields
    if (newProblem.type !== 'multiple-choice') {
      delete problemToAdd.options;
      delete problemToAdd.correctOption;
    }

    // For non-one-word problems, clear that field
    if (newProblem.type !== 'one-word') {
      delete problemToAdd.correctAnswer;
    }

    setNewContest({
      ...newContest,
      problems: [...newContest.problems, {...problemToAdd, id: Date.now()}]
    });

    // Reset the form
    setNewProblem({
      title: '',
      description: '',
      inputFormat: '',
      outputFormat: '',
      sampleInput: '',
      sampleOutput: '',
      memoryLimit: 256,
      testCases: [],
      type: 'coding',
      options: ['', '', '', ''],
      correctOption: '',
      correctAnswer: ''
    });
  };

  const deleteContest = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await fetch(`${API_BASE}/contests/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        fetchAdminData();
      } catch (err) {
        console.error('Error deleting contest:', err);
      }
    }
  };

  const exportResults = async (contestId) => {
    try {
      const response = await fetch(`${API_BASE}/export/results/${contestId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `contest_${contestId}_results.csv`;
      a.click();
    } catch (err) {
      console.error('Error exporting results:', err);
    }
  };

  const checkPlagiarism = async (contestId) => {
    setSelectedContest(contestId);
    setView('plagiarism');
  };

  return (
    <div className={`admin-container ${darkMode ? 'dark-mode' : ''}`}>
      {/* Submission Modal */}
      {showSubmissionModal && selectedSubmission && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Submission Details</h2>
              <button 
                className="modal-close" 
                onClick={() => {
                  setShowSubmissionModal(false);
                  setSelectedSubmission(null);
                }}
              >
                ×
              </button>
            </div>
            <div className="submission-details">
              <div className="details-grid">
                <div>
                  <p className="detail-label">User</p>
                  <p className="detail-value">{selectedSubmission.userName}</p>
                </div>
                <div>
                  <p className="detail-label">Contest</p>
                  <p className="detail-value">{selectedSubmission.contestTitle}</p>
                </div>
                <div>
                  <p className="detail-label">Problem</p>
                  <p className="detail-value">{selectedSubmission.problemTitle}</p>
                </div>
                <div>
                  <p className="detail-label">Language</p>
                  <p className="detail-value">
                    <span className="badge">{selectedSubmission.language}</span>
                  </p>
                </div>
                <div>
                  <p className="detail-label">Score</p>
                  <p className="detail-value">
                    <span className={`badge ${selectedSubmission.score === 100 ? 'success' : selectedSubmission.score >= 60 ? 'warning' : 'error'}`}>
                      {selectedSubmission.score}%
                    </span>
                  </p>
                </div>
                <div>
                  <p className="detail-label">Tab Switches</p>
                  <p className="detail-value">{selectedSubmission.tabSwitches}</p>
                </div>
                <div>
                  <p className="detail-label">Paste Count</p>
                  <p className="detail-value">{selectedSubmission.pasteCount}</p>
                </div>
                <div>
                  <p className="detail-label">Plagiarism Penalty</p>
                  <p className="detail-value">
                    {selectedSubmission.plagiarismPenalty > 0 ? (
                      <span className="badge error">-{selectedSubmission.plagiarismPenalty} points</span>
                    ) : (
                      <span className="badge success">0 points</span>
                    )}
                  </p>
                </div>
                <div>
                  <p className="detail-label">Submitted</p>
                  <p className="detail-value">{new Date(selectedSubmission.timestamp).toLocaleString()}</p>
                </div>
              </div>
            </div>
            <div className="code-viewer-section">
              <h3>Submitted Code</h3>
              <pre className="code-viewer">{selectedSubmission.code}</pre>
            </div>
            <div className="modal-footer">
              <button 
                className="btn-primary"
                onClick={() => {
                  setShowSubmissionModal(false);
                  setSelectedSubmission(null);
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="sidebar">
        <div className="sidebar-header">
          <Code size={32} color="#4f46e5" />
          <h2 className="sidebar-title">Admin Panel</h2>
        </div>

        <nav className="nav">
          <button className={`nav-item ${view === 'dashboard' ? 'active' : ''}`} onClick={() => setView('dashboard')}>
            <TrendingUp size={20} />
            <span>Dashboard</span>
          </button>
          <button className={`nav-item ${view === 'contests' ? 'active' : ''}`} onClick={() => setView('contests')}>
            <Trophy size={20} />
            <span>Manage Contests</span>
          </button>
          <button className={`nav-item ${view === 'create' ? 'active' : ''}`} onClick={() => setView('create')}>
            <Plus size={20} />
            <span>Create Contest</span>
          </button>
          <button className={`nav-item ${view === 'submissions' ? 'active' : ''}`} onClick={() => setView('submissions')}>
            <FileText size={20} />
            <span>Submissions</span>
          </button>
          <button className={`nav-item ${view === 'users' ? 'active' : ''}`} onClick={() => setView('users')}>
            <Users size={20} />
            <span>Users</span>
          </button>
        </nav>

        {selectedContest && (
          <LeaderboardPanel user={user} token={token} selectedContest={selectedContest} />
        )}

        <div className="sidebar-footer">
          <button className="theme-toggle" onClick={toggleDarkMode}>
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="logout-btn" onClick={onLogout}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      <div className="main-content">
        <div className="top-bar">
          <div>
            <h1 className="top-bar-title">Admin Dashboard</h1>
            <p className="top-bar-subtitle">Manage contests, users, and submissions</p>
          </div>
        </div>

        <div className="content-area">
          {view === 'dashboard' && stats && (
            <div className="stats-section">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon purple"><Trophy size={24} /></div>
                  <div>
                    <p className="stat-label">Total Contests</p>
                    <h3 className="stat-value">{stats.totalContests}</h3>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon blue"><Users size={24} /></div>
                  <div>
                    <p className="stat-label">Total Users</p>
                    <h3 className="stat-value">{stats.totalUsers}</h3>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green"><FileText size={24} /></div>
                  <div>
                    <p className="stat-label">Total Submissions</p>
                    <h3 className="stat-value">{stats.totalSubmissions}</h3>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon orange"><Clock size={24} /></div>
                  <div>
                    <p className="stat-label">Active Contests</p>
                    <h3 className="stat-value">{stats.activeContests}</h3>
                  </div>
                </div>
              </div>
            </div>
          )}

          {view === 'contests' && (
            <div>
              <h2 className="section-title">All Contests</h2>
              <div className="contests-grid">
                {contests.map(contest => (
                  <div key={contest.id} className="contest-card">
                    <h3 className="contest-title">{contest.title}</h3>
                    <p className="contest-desc">{contest.description}</p>
                    <div className="contest-meta">
                      <span><Calendar size={16} /> {new Date(contest.startTime).toLocaleDateString()}</span>
                      <span><FileText size={16} /> {contest.problems?.length || 0} Problems</span>
                    </div>
                    <div className="contest-actions">
                      <button className="icon-btn" onClick={() => { setSelectedContest(contest.id); setView('contests'); }} title="View Leaderboard">
                        <Trophy size={18} />
                      </button>
                      <button className="icon-btn" onClick={() => deleteContest(contest.id)} title="Delete">
                        <Trash2 size={18} />
                      </button>
                      <button className="icon-btn" onClick={() => exportResults(contest.id)} title="Export Results">
                        <Download size={18} />
                      </button>
                      <button className="icon-btn" onClick={() => checkPlagiarism(contest.id)} title="Check Plagiarism">
                        <AlertTriangle size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === 'create' && (
            <div className="create-contest-form">
              <h2 className="form-title">Create New Contest</h2>
              
              <div className="form-section">
                <h3 className="form-section-title">Contest Details</h3>
                
                <div className="form-group">
                  <label className="form-label">Contest Title *</label>
                  <input
                    className="form-input"
                    type="text"
                    value={newContest.title}
                    onChange={(e) => setNewContest({...newContest, title: e.target.value})}
                    placeholder="Enter contest title"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    value={newContest.description}
                    onChange={(e) => setNewContest({...newContest, description: e.target.value})}
                    placeholder="Enter contest description"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Start Time *</label>
                    <input
                      className="form-input"
                      type="datetime-local"
                      value={newContest.startTime}
                      onChange={(e) => setNewContest({...newContest, startTime: e.target.value})}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">End Time *</label>
                    <input
                      className="form-input"
                      type="datetime-local"
                      value={newContest.endTime}
                      onChange={(e) => setNewContest({...newContest, endTime: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3 className="form-section-title">Add Problem</h3>
                
                <div className="form-group">
                  <label className="form-label">Problem Type</label>
                  <select
                    className="form-input"
                    value={newProblem.type}
                    onChange={(e) => setNewProblem({...newProblem, type: e.target.value})}
                  >
                    <option value="coding">Coding Problem</option>
                    <option value="multiple-choice">Multiple Choice</option>
                    <option value="one-word">One Word Answer</option>
                    <option value="non-coding">Non-Coding Problem (Long Answer)</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Problem Title *</label>
                  <input
                    className="form-input"
                    type="text"
                    value={newProblem.title}
                    onChange={(e) => setNewProblem({...newProblem, title: e.target.value})}
                    placeholder="e.g., Two Sum"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea
                    className="form-textarea"
                    value={newProblem.description}
                    onChange={(e) => setNewProblem({...newProblem, description: e.target.value})}
                    placeholder="Describe the problem"
                  />
                </div>

                {newProblem.type === 'coding' && (
                  <>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Input Format</label>
                        <textarea
                          className="form-textarea-small"
                          value={newProblem.inputFormat}
                          onChange={(e) => setNewProblem({...newProblem, inputFormat: e.target.value})}
                          placeholder="Describe input format"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Output Format</label>
                        <textarea
                          className="form-textarea-small"
                          value={newProblem.outputFormat}
                          onChange={(e) => setNewProblem({...newProblem, outputFormat: e.target.value})}
                          placeholder="Describe output format"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Sample Input</label>
                        <textarea
                          className="form-textarea-small"
                          value={newProblem.sampleInput}
                          onChange={(e) => setNewProblem({...newProblem, sampleInput: e.target.value})}
                          placeholder="Sample input"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Sample Output</label>
                        <textarea
                          className="form-textarea-small"
                          value={newProblem.sampleOutput}
                          onChange={(e) => setNewProblem({...newProblem, sampleOutput: e.target.value})}
                          placeholder="Sample output"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Memory Limit (MB)</label>
                      <input
                        className="form-input"
                        type="number"
                        min="1"
                        max="1024"
                        value={newProblem.memoryLimit}
                        onChange={(e) => setNewProblem({...newProblem, memoryLimit: parseInt(e.target.value) || 256})}
                      />
                      <small>Enter memory limit in MB (1-1024)</small>
                    </div>
                  </>
                )}

                {newProblem.type === 'multiple-choice' && (
                  <div className="form-group">
                    <label className="form-label">Options</label>
                    {newProblem.options.map((option, index) => (
                      <div key={index} style={{marginBottom: '10px'}}>
                        <label>Option {index + 1}:</label>
                        <input
                          className="form-input"
                          type="text"
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...newProblem.options];
                            newOptions[index] = e.target.value;
                            setNewProblem({...newProblem, options: newOptions});
                          }}
                          placeholder={`Enter option ${index + 1}`}
                        />
                      </div>
                    ))}
                    <div style={{marginTop: '15px'}}>
                      <label className="form-label">Correct Option</label>
                      <select
                        className="form-input"
                        value={newProblem.correctOption}
                        onChange={(e) => setNewProblem({...newProblem, correctOption: e.target.value})}
                      >
                        <option value="">Select correct option</option>
                        {newProblem.options.map((option, index) => (
                          option && <option key={index} value={index.toString()}>{option}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {newProblem.type === 'one-word' && (
                  <div className="form-group">
                    <label className="form-label">Correct Answer</label>
                    <input
                      className="form-input"
                      type="text"
                      value={newProblem.correctAnswer}
                      onChange={(e) => setNewProblem({...newProblem, correctAnswer: e.target.value})}
                      placeholder="Enter the correct one-word answer"
                    />
                  </div>
                )}

                <button className="btn-secondary" onClick={addProblemToContest}>
                  <Plus size={18} />
                  Add Problem to Contest
                </button>
              </div>

              {newContest.problems.length > 0 && (
                <div className="form-section">
                  <h4 className="problems-title">Added Problems ({newContest.problems.length})</h4>
                  <div className="problems-list">
                    {newContest.problems.map((prob, idx) => (
                      <div key={prob.id} className="problem-item">
                        <div>
                          <div>
                            <span>{idx + 1}. {prob.title}</span>
                            <div>
                              <span className="badge" style={{marginLeft: '10px'}}>
                                {prob.type === 'coding' ? 'Coding' : 
                                 prob.type === 'multiple-choice' ? 'Multiple Choice' : 
                                 prob.type === 'one-word' ? 'One Word' : 'Non-Coding'}
                              </span>
                              <span className="badge" style={{marginLeft: '5px'}}>
                                {prob.memoryLimit}MB
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          className="btn-remove"
                          onClick={() => setNewContest({
                            ...newContest,
                            problems: newContest.problems.filter((_, i) => i !== idx)
                          })}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="form-actions">
                <button className="btn-primary" onClick={createContest}>
                  Create Contest
                </button>
                <button className="btn-cancel" onClick={() => {
                  setNewContest({ title: '', description: '', startTime: '', endTime: '', problems: [] });
                  setView('contests');
                }}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {view === 'submissions' && (
            <div>
              <h2 className="section-title">All Submissions</h2>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>User</th>
                      <th>Contest</th>
                      <th>Problem</th>
                      <th>Language</th>
                      <th>Score</th>
                      <th>Tab Switches</th>
                      <th>Paste Count</th>
                      <th>Plagiarism Penalty</th>
                      <th>Timestamp</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.length > 0 ? (
                      submissions.map(sub => (
                        <tr key={sub.id}>
                          <td>{sub.id}</td>
                          <td>{sub.userName || 'Unknown'}</td>
                          <td>{sub.contestTitle || `Contest ${sub.contestId}`}</td>
                          <td>{sub.problemTitle || `Problem ${sub.problemId}`}</td>
                          <td><span className="badge">{sub.language}</span></td>
                          <td>
                            <span className={`badge ${sub.score === 100 ? 'success' : sub.score >= 60 ? 'warning' : 'error'}`}>
                              {sub.score}%
                            </span>
                          </td>
                          <td>
                            {sub.tabSwitches > 0 ? (
                              <span className="badge warning">{sub.tabSwitches}</span>
                            ) : (
                              <span className="badge success">0</span>
                            )}
                          </td>
                          <td>
                            {sub.pasteCount > 0 ? (
                              <span className="badge error">{sub.pasteCount}</span>
                            ) : (
                              <span className="badge success">0</span>
                            )}
                          </td>
                          <td>
                            {sub.plagiarismPenalty > 0 ? (
                              <span className="badge error">-{sub.plagiarismPenalty}</span>
                            ) : (
                              <span className="badge success">0</span>
                            )}
                          </td>
                          <td>{new Date(sub.timestamp).toLocaleString()}</td>
                          <td>
                            <button 
                              className="btn-secondary"
                              onClick={() => {
                                setSelectedSubmission(sub);
                                setShowSubmissionModal(true);
                              }}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="11" style={{textAlign: 'center', padding: '20px'}}>
                          No submissions yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {view === 'plagiarism' && (
            <div>
              <button className="btn-cancel" onClick={() => setView('contests')}>
                ← Back to Contests
              </button>
              <h2 className="section-title">Plagiarism Detection Report</h2>
              {plagiarismData.length > 0 ? (
                <div className="plagiarism-container">
                  {plagiarismData.map((item, idx) => (
                    <div key={idx} className="plagiarism-card">
                      <div className="plagiarism-header">
                        <AlertTriangle size={24} color="#f59e0b" />
                        <h3>Potential Plagiarism Detected</h3>
                      </div>
                      <div className="plagiarism-body">
                        <p><strong>Problem ID:</strong> {item.problemId}</p>
                        <p><strong>Users:</strong> {item.user1} & {item.user2}</p>
                        <p><strong>Similarity:</strong> <span className="similarity-badge">{item.similarity}</span></p>
                        <p><strong>Tab Switches:</strong> {item.user1}: {item.tabSwitches1} | {item.user2}: {item.tabSwitches2}</p>
                        <p><strong>Paste Count:</strong> {item.user1}: {item.pasteCount1} | {item.user2}: {item.pasteCount2}</p>
                        <p><strong>Submissions:</strong> #{item.submission1Id} & #{item.submission2Id}</p>
                        <p><strong>Reason:</strong> {item.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No plagiarism detected for this contest.</p>
              )}
            </div>
          )}

          {view === 'users' && (
            <div>
              <h2 className="section-title">Active Users</h2>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Online Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.filter(user => user.status !== 'inactive').map(user => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.name}</td>
                        <td>{user.username}</td>
                        <td>{user.email}</td>
                        <td><span className={`badge ${user.role}`}>{user.role}</span></td>
                        <td>
                          <span className={`badge ${user.status === 'active' ? 'success' : 'error'}`}>
                            {user.status}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${user.online ? 'success' : 'error'}`}>
                            {user.online ? 'Online' : 'Offline'}
                          </span>
                        </td>
                        <td>
                          <div className="btn-group">
                            <button 
                              className="btn-secondary"
                              onClick={async () => {
                                const newPassword = prompt('Enter new password for ' + user.username + ':');
                                if (newPassword) {
                                  if (newPassword.length < 6) {
                                    alert('Password must be at least 6 characters long');
                                    return;
                                  }
                                  
                                  try {
                                    const response = await fetch(`${API_BASE}/users/${user.id}/password`, {
                                      method: 'PUT',
                                      headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${token}`
                                      },
                                      body: JSON.stringify({ password: newPassword })
                                    });
                                    
                                    if (response.ok) {
                                      alert('Password updated successfully');
                                      // Refresh the user list
                                      fetchAdminData();
                                    } else {
                                      const data = await response.json();
                                      alert(data.message || 'Failed to update user password');
                                    }
                                  } catch (err) {
                                    console.error('Error updating user password:', err);
                                    alert('Error updating user password');
                                  }
                                }
                              }}
                            >
                              Change Password
                            </button>
                            {user.role !== 'admin' && (
                              <>
                                <button 
                                  className="btn-secondary"
                                  onClick={async () => {
                                    try {
                                      const response = await fetch(`${API_BASE}/users/${user.id}/status`, {
                                        method: 'PUT',
                                        headers: {
                                          'Content-Type': 'application/json',
                                          'Authorization': `Bearer ${token}`
                                        },
                                        body: JSON.stringify({ status: 'inactive' })
                                      });
                                      
                                      if (response.ok) {
                                        // Refresh the user list
                                        fetchAdminData();
                                      } else {
                                        const data = await response.json();
                                        alert(data.message || 'Failed to update user status');
                                      }
                                    } catch (err) {
                                      console.error('Error updating user status:', err);
                                      alert('Error updating user status');
                                    }
                                  }}
                                >
                                  Mark as Left
                                </button>
                                <button 
                                  className="btn-danger"
                                  onClick={async () => {
                                    if (window.confirm(`Are you sure you want to delete user ${user.username}? This action cannot be undone.`)) {
                                      try {
                                        const response = await fetch(`${API_BASE}/users/${user.id}`, {
                                          method: 'DELETE',
                                          headers: {
                                            'Content-Type': 'application/json',
                                            'Authorization': `Bearer ${token}`
                                          }
                                        });
                                        
                                        if (response.ok) {
                                          // Refresh the user list
                                          fetchAdminData();
                                          alert(`User ${user.username} deleted successfully`);
                                        } else {
                                          const data = await response.json();
                                          alert(data.message || 'Failed to delete user');
                                        }
                                      } catch (err) {
                                        console.error('Error deleting user:', err);
                                        alert('Error deleting user');
                                      }
                                    }
                                  }}
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Inactive Users Section */}
              <h3 className="section-title" style={{ marginTop: '30px' }}>Inactive Users</h3>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Online Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.filter(user => user.status === 'inactive').map(user => (
                      <tr key={user.id} style={{ opacity: 0.7 }}>
                        <td>{user.id}</td>
                        <td>{user.name}</td>
                        <td>{user.username}</td>
                        <td>{user.email}</td>
                        <td><span className={`badge ${user.role}`}>{user.role}</span></td>
                        <td>
                          <span className={`badge ${user.status === 'active' ? 'success' : 'error'}`}>
                            {user.status}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${user.online ? 'success' : 'error'}`}>
                            {user.online ? 'Online' : 'Offline'}
                          </span>
                        </td>
                        <td>
                          <div className="btn-group">
                            <button 
                              className="btn-primary"
                              onClick={async () => {
                                const newPassword = prompt('Enter new password for ' + user.username + ':');
                                if (newPassword) {
                                  if (newPassword.length < 6) {
                                    alert('Password must be at least 6 characters long');
                                    return;
                                  }
                                  
                                  try {
                                    const response = await fetch(`${API_BASE}/users/${user.id}/password`, {
                                      method: 'PUT',
                                      headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${token}`
                                      },
                                      body: JSON.stringify({ password: newPassword })
                                    });
                                    
                                    if (response.ok) {
                                      alert('Password updated successfully');
                                      // Refresh the user list
                                      fetchAdminData();
                                    } else {
                                      const data = await response.json();
                                      alert(data.message || 'Failed to update user password');
                                    }
                                  } catch (err) {
                                    console.error('Error updating user password:', err);
                                    alert('Error updating user password');
                                  }
                                }
                              }}
                            >
                              Change Password
                            </button>
                            {user.role !== 'admin' && (
                              <>
                                <button 
                                  className="btn-secondary"
                                  onClick={async () => {
                                    try {
                                      const response = await fetch(`${API_BASE}/users/${user.id}/status`, {
                                        method: 'PUT',
                                        headers: {
                                          'Content-Type': 'application/json',
                                          'Authorization': `Bearer ${token}`
                                        },
                                        body: JSON.stringify({ status: 'active' })
                                      });
                                      
                                      if (response.ok) {
                                        // Refresh the user list
                                        fetchAdminData();
                                      } else {
                                        const data = await response.json();
                                        alert(data.message || 'Failed to update user status');
                                      }
                                    } catch (err) {
                                      console.error('Error updating user status:', err);
                                      alert('Error updating user status');
                                    }
                                  }}
                                >
                                  Mark as Active
                                </button>
                                <button 
                                  className="btn-danger"
                                  onClick={async () => {
                                    if (window.confirm(`Are you sure you want to delete user ${user.username}? This action cannot be undone.`)) {
                                      try {
                                        const response = await fetch(`${API_BASE}/users/${user.id}`, {
                                          method: 'DELETE',
                                          headers: {
                                            'Content-Type': 'application/json',
                                            'Authorization': `Bearer ${token}`
                                          }
                                        });
                                        
                                        if (response.ok) {
                                          // Refresh the user list
                                          fetchAdminData();
                                          alert(`User ${user.username} deleted successfully`);
                                        } else {
                                          const data = await response.json();
                                          alert(data.message || 'Failed to delete user');
                                        }
                                      } catch (err) {
                                        console.error('Error deleting user:', err);
                                        alert('Error deleting user');
                                      }
                                    }
                                  }}
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


const UserDashboard = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const [view, setView] = useState('dashboard');
  const [contests, setContests] = useState([]);
  const [selectedContest, setSelectedContest] = useState(null);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [stats, setStats] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [copiedText, setCopiedText] = useState('');
  const [pasteCount, setPasteCount] = useState(0);
  // Add new state for multiple choice and one word problems
  const [selectedOption, setSelectedOption] = useState('');
  const [oneWordAnswer, setOneWordAnswer] = useState('');
  // Add state to track user submissions
  const [userSubmissions, setUserSubmissions] = useState([]);
  // Add state for contest timer
  const [timeLeft, setTimeLeft] = useState(null);
  const [contestTimer, setContestTimer] = useState(null);

  const token = user.token;

  // Function to format time in MM:SS format
  const formatTime = (milliseconds) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Function to format execution time in HH:MM:SS format
  const formatExecutionTime = (seconds) => {
    const date = new Date(seconds * 1000);
    return date.toISOString().substr(11, 8);
  };

  const fetchUserData = useCallback(async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      if (view === 'dashboard') {
        const res = await fetch(`${API_BASE}/stats/user`, { headers });
        const data = await res.json();
        setStats(data.stats);
      } else if (view === 'contests') {
        const res = await fetch(`${API_BASE}/contests`, { headers });
        const data = await res.json();
        console.log('Fetched contests:', data); // Add logging to see what contests are fetched
        setContests(data.contests);
        
        // Fetch user submissions to check which contests they've already taken
        const submissionsRes = await fetch(`${API_BASE}/submissions/user`, { headers });
        const submissionsData = await submissionsRes.json();
        if (submissionsRes.ok) {
          setUserSubmissions(submissionsData.submissions);
        }
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  }, [token, view]);

  useEffect(() => {
    fetchUserData();
  }, [view, fetchUserData]);

  useEffect(() => {
    if (selectedProblem) {
      const handleVisibilityChange = () => {
        if (document.hidden) {
          setTabSwitches(prev => prev + 1);
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);
      return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
  }, [selectedProblem]);

  useEffect(() => {
    if (selectedProblem) {
      const handlePaste = (e) => {
        const pastedText = e.clipboardData.getData('text');
        if (pastedText.length > 50) {
          setPasteCount(prev => prev + 1);
          setCopiedText(pastedText.substring(0, 100) + '...');
          setTimeout(() => setCopiedText(''), 5000);
        }
      };

      document.addEventListener('paste', handlePaste);
      return () => document.removeEventListener('paste', handlePaste);
    }
  }, [selectedProblem]);

  const handleEnterContest = (contest) => {
    const now = new Date();
    const end = new Date(contest.endTime);
    
    // Prevent entering expired contests
    if (now > end) {
      alert('This contest has already ended and is no longer available.');
      return;
    }
    
    setSelectedContest(contest);
    setView('contest-view');
    
    // Start contest timer
    const start = new Date(contest.startTime);
    const endTime = new Date(contest.endTime);
    const currentTime = new Date();
    
    // If contest is active, start the timer
    if (currentTime >= start && currentTime <= endTime) {
      const timeRemaining = endTime - currentTime;
      setTimeLeft(timeRemaining);
      
      // Clear any existing timer
      if (contestTimer) {
        clearInterval(contestTimer);
      }
      
      // Start new timer
      const timer = setInterval(() => {
        setTimeLeft(prevTime => {
          if (prevTime <= 1000) {
            clearInterval(timer);
            // Auto submit when time is up
            autoSubmitContest();
            return 0;
          }
          return prevTime - 1000;
        });
      }, 1000);
      
      setContestTimer(timer);
    }
  };

  // Function to automatically submit the contest when time is up
  const autoSubmitContest = async () => {
    if (!selectedContest) return;
    
    try {
      // Submit whatever work the user has done so far for the current problem
      if (selectedProblem) {
        if (selectedProblem.type === 'coding' && code.trim()) {
          // Submit current code
          await fetch(`${API_BASE}/submissions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              contestId: selectedContest.id,
              problemId: selectedProblem.id,
              code,
              language,
              tabSwitches,
              pasteCount
            })
          });
        } else if (selectedProblem.type === 'multiple-choice' && (selectedOption || selectedOption === '0')) {
          // Submit selected option
          await fetch(`${API_BASE}/submissions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              contestId: selectedContest.id,
              problemId: selectedProblem.id,
              selectedOption: parseInt(selectedOption),
              tabSwitches,
              pasteCount
            })
          });
        } else if (selectedProblem.type === 'one-word' && oneWordAnswer.trim()) {
          // Submit one word answer
          await fetch(`${API_BASE}/submissions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              contestId: selectedContest.id,
              problemId: selectedProblem.id,
              answer: oneWordAnswer,
              tabSwitches,
              pasteCount
            })
          });
        } else if (selectedProblem.type === 'non-coding' && code.trim()) {
          // Submit non-coding answer
          await fetch(`${API_BASE}/submissions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              contestId: selectedContest.id,
              problemId: selectedProblem.id,
              code,
              language: 'text',
              tabSwitches,
              pasteCount
            })
          });
        }
      }
      
      // Show alert and refresh UI
      alert('Contest time is up! Your work has been automatically submitted.');
      
      // Refresh the UI
      setSelectedProblem(null);
      setView('contests');
      setTimeLeft(null);
      setCode('');
      setSelectedOption('');
      setOneWordAnswer('');
      
      // Clear timer
      if (contestTimer) {
        clearInterval(contestTimer);
        setContestTimer(null);
      }
      
      // Refresh submissions to update the UI
      fetchUserData();
    } catch (err) {
      console.error('Error during auto submission:', err);
      alert('There was an error submitting your work. Please try submitting manually.');
    }
  };

  // Clean up timer when component unmounts
  useEffect(() => {
    return () => {
      if (contestTimer) {
        clearInterval(contestTimer);
      }
    };
  }, [contestTimer]);

  const handleSubmitCode = async () => {
    if (!code.trim()) {
      alert('Please write some code before submitting');
      return;
    }

    setSubmitting(true);
    setSubmissionResult(null);
    
    try {
      const response = await fetch(`${API_BASE}/submissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          contestId: selectedContest.id,
          problemId: selectedProblem.id,
          code,
          language,
          tabSwitches,
          pasteCount
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setSubmissionResult({
          status: data.submission.score === 100 ? 'accepted' : 'partial',
          message: data.message,
          score: data.submission.score,
          executionTime: data.submission.executionTime
        });

        setTimeout(() => {
          setCode('');
          setTabSwitches(0);
          setPasteCount(0);
          setCopiedText('');
          setSelectedProblem(null);
          setSelectedContest(null);
          setView('dashboard');
          setSubmissionResult(null);
          // Clear timer when submission is successful
          if (contestTimer) {
            clearInterval(contestTimer);
            setContestTimer(null);
          }
          setTimeLeft(null);
        }, 3000);
      } else {
        setSubmissionResult({
          status: 'error',
          message: data.message || 'Submission failed'
        });
      }
    } catch (err) {
      console.error('Error submitting code:', err);
      setSubmissionResult({
        status: 'error',
        message: 'Connection error. Make sure backend is running.'
      });
    }
    setSubmitting(false);
  };

  return (
    <div className={`user-container ${darkMode ? 'dark-mode' : ''}`}>
      <div className="sidebar">
        <div className="sidebar-header">
          <Code size={32} color="#4f46e5" />
          <h2 className="sidebar-title">CodeContest</h2>
        </div>

        <nav className="nav">
          <button className={`nav-item ${view === 'dashboard' ? 'active' : ''}`} onClick={() => setView('dashboard')}>
            <TrendingUp size={20} />
            <span>Dashboard</span>
          </button>
          <button className={`nav-item ${view === 'contests' ? 'active' : ''}`} onClick={() => setView('contests')}>
            <Trophy size={20} />
            <span>Contests</span>
          </button>
        </nav>

        {selectedContest && (
          <LeaderboardPanel user={user} token={token} selectedContest={selectedContest.id} />
        )}

        <div className="sidebar-footer">
          <button className="theme-toggle" onClick={toggleDarkMode}>
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="logout-btn" onClick={onLogout}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      <div className="main-content">
        <div className="top-bar">
          <div>
            <h1 className="top-bar-title">Welcome, {user.name}!</h1>
            <p className="top-bar-subtitle">{user.email}</p>
          </div>
        </div>

        <div className="content-area">
          {view === 'dashboard' && stats && (
            <div className="stats-section">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon purple"><CheckCircle size={24} /></div>
                  <div>
                    <p className="stat-label">Problems Solved</p>
                    <h3 className="stat-value">{stats.problemsSolved} / {stats.totalProblems}</h3>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon blue"><FileText size={24} /></div>
                  <div>
                    <p className="stat-label">Total Submissions</p>
                    <h3 className="stat-value">{stats.totalSubmissions}</h3>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green"><Trophy size={24} /></div>
                  <div>
                    <p className="stat-label">Average Score</p>
                    <h3 className="stat-value">{stats.avgScore.toFixed(1)}%</h3>
                  </div>
                </div>
              </div>
            </div>
          )}

          {view === 'contests' && (
            <div>
              <h2 className="section-title">Available Contests</h2>
              <div className="contests-grid">
                {contests.map(contest => {
                  // Check if user has already submitted to this contest
                  const hasSubmitted = userSubmissions.some(submission => submission.contestId === contest.id);
                  
                  // Check if contest is active or ended
                  const now = new Date();
                  const startTime = new Date(contest.startTime);
                  const endTime = new Date(contest.endTime);
                  const isEnded = now > endTime;
                  const isStarted = now >= startTime;
                  
                  return (
                    <div key={contest.id} className="contest-card">
                      <div className="contest-badge">
                        {isEnded ? 'Ended' : isStarted ? 'Live' : 'Upcoming'}
                      </div>
                      <h3 className="contest-title">{contest.title}</h3>
                      <p className="contest-desc">{contest.description}</p>
                      <div className="contest-meta">
                        <span><Calendar size={16} /> {new Date(contest.startTime).toLocaleDateString()}</span>
                        <span><FileText size={16} /> {contest.problems?.length || 0} Problems</span>
                      </div>
                      {isEnded ? (
                        <button className="btn-secondary" disabled>
                          Contest Ended
                        </button>
                      ) : hasSubmitted ? (
                        <button className="btn-secondary" disabled>
                          Already Taken
                        </button>
                      ) : (
                        <button className="btn-primary" onClick={() => handleEnterContest(contest)}>
                          Enter Contest
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'contest-view' && selectedContest && !selectedProblem && (
            <div>
              <button className="btn-cancel" onClick={() => {
                // Clear timer when leaving contest
                if (contestTimer) {
                  clearInterval(contestTimer);
                  setContestTimer(null);
                }
                setTimeLeft(null);
                setView('contests');
              }}>
                ← Back to Contests
              </button>

              <h2 className="section-title">{selectedContest.title}</h2>
              <p className="contest-desc">{selectedContest.description}</p>
              
              {/* Contest Timer */}
              {timeLeft !== null && (
                <div className="contest-timer">
                  <Clock size={20} />
                  <span>Time remaining: {formatTime(timeLeft)}</span>
                </div>
              )}
              
              {/* Check if user has already submitted to this contest */}
              {userSubmissions.some(submission => submission.contestId === selectedContest.id) ? (
                <div className="error-box" style={{marginBottom: '20px'}}>
                  <AlertCircle size={16} />
                  <span>You have already submitted to this contest. Multiple submissions are not allowed.</span>
                </div>
              ) : null}

              {selectedContest.problems && selectedContest.problems.length > 0 ? (
                <div className="problems-grid">
                  {selectedContest.problems.map((problem, idx) => (
                    <div key={problem.id || idx} className="problem-card">
                      <h3 className="problem-title">{idx + 1}. {problem.title}</h3>
                      <p className="problem-desc">{problem.description.substring(0, 150)}...</p>
                      <div className="problem-meta">
                        <span className="badge">{problem.memoryLimit}MB</span>
                        <span className="badge">
                          {problem.type === 'coding' ? 'Coding' : 
                           problem.type === 'multiple-choice' ? 'Multiple Choice' : 
                           problem.type === 'one-word' ? 'One Word' : 'Non-Coding'}
                        </span>
                      </div>
                      {!userSubmissions.some(submission => submission.contestId === selectedContest.id) && (
                        <button className="btn-primary" onClick={() => {
                          setSelectedProblem(problem);
                          setTabSwitches(0);
                          setPasteCount(0);
                          setCopiedText('');
                        }}>
                          Solve Problem
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p>No problems found for this contest.</p>
              )}
            </div>
          )}

          {view === 'contest-view' && selectedProblem && (
            <div className="split-view">
              <div className="problem-panel">
                <button className="btn-back" onClick={() => {
                  setSelectedProblem(null);
                  // Don't clear timer when going back to contest view
                }}>
                  ← Back to Problems
                </button>
                
                {/* Contest Timer */}
                {timeLeft !== null && (
                  <div className="contest-timer" style={{marginBottom: '15px'}}>
                    <Clock size={16} />
                    <span>Time remaining: {formatTime(timeLeft)}</span>
                  </div>
                )}
                
                <h2 className="problem-title-large">{selectedProblem.title}</h2>
                
                <div className="problem-content">
                  <section className="problem-section">
                    <h3>Description</h3>
                    <p>{selectedProblem.description}</p>
                  </section>

                  {selectedProblem.type === 'coding' ? (
                    <>
                      <section className="problem-section">
                        <h3>Input Format</h3>
                        <p>{selectedProblem.inputFormat}</p>
                      </section>

                      <section className="problem-section">
                        <h3>Output Format</h3>
                        <p>{selectedProblem.outputFormat}</p>
                      </section>

                      <section className="problem-section">
                        <h3>Sample Input</h3>
                        <pre className="code-sample">{selectedProblem.sampleInput}</pre>
                      </section>

                      <section className="problem-section">
                        <h3>Sample Output</h3>
                        <pre className="code-sample">{selectedProblem.sampleOutput}</pre>
                      </section>

                      <section className="problem-section">
                        <div className="problem-constraints">
                          <span>Memory Limit: {selectedProblem.memoryLimit}MB</span>
                        </div>
                      </section>
                    </>
                  ) : selectedProblem.type === 'multiple-choice' ? (
                    <section className="problem-section">
                      <h3>Options</h3>
                      <div className="multiple-choice-options">
                        {selectedProblem.options.map((option, index) => (
                          option && (
                            <div key={index} className="choice-option">
                              <label>
                                <input
                                  type="radio"
                                  name="multipleChoice"
                                  value={index}
                                  checked={selectedOption === index.toString()}
                                  onChange={(e) => setSelectedOption(e.target.value)}
                                />
                                {option}
                              </label>
                            </div>
                          )
                        ))}
                      </div>
                    </section>
                  ) : selectedProblem.type === 'one-word' ? (
                    <section className="problem-section">
                      <h3>Answer</h3>
                      <input
                        className="form-input"
                        type="text"
                        value={oneWordAnswer}
                        onChange={(e) => setOneWordAnswer(e.target.value)}
                        placeholder="Enter your one-word answer"
                      />
                    </section>
                  ) : (
                    <section className="problem-section">
                      <h3>Instructions</h3>
                      <p>This is a non-coding problem. Please provide your answer in the text area below.</p>
                    </section>
                  )}
                </div>
              </div>

              <div className="code-panel">
                {/* Contest Timer */}
                {timeLeft !== null && (
                  <div className="contest-timer" style={{margin: '10px 16px', padding: '8px', background: '#f9fafb', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px'}}>
                    <Clock size={16} />
                    <span>Time remaining: {formatTime(timeLeft)}</span>
                  </div>
                )}
                
                {tabSwitches > 0 && (
                  <div className="warning-banner tab-switch">
                    <AlertTriangle size={20} />
                    <span>Tab switches detected: {tabSwitches} (This will be reported to admin)</span>
                  </div>
                )}
                
                {pasteCount > 0 && (
                  <div className="warning-banner plagiarism-warning">
                    <AlertTriangle size={20} />
                    <span>Plagiarism Warning: {pasteCount} large paste(s) detected! Code similarity will be checked.</span>
                  </div>
                )}

                {/* Check if user has already submitted to this contest */}
                {userSubmissions.some(submission => submission.contestId === selectedContest.id) ? (
                  <div className="error-box" style={{margin: '16px', textAlign: 'center'}}>
                    <AlertCircle size={16} />
                    <span>You have already submitted to this contest. Multiple submissions are not allowed.</span>
                  </div>
                ) : (
                  <>
                    {selectedProblem.type === 'coding' ? (
                      <>
                        <div className="code-header">
                          <select 
                            className="language-select" 
                            value={language} 
                            onChange={(e) => setLanguage(e.target.value)}
                          >
                            <option value="python">Python</option>
                            <option value="java">Java</option>
                            <option value="cpp">C++</option>
                            <option value="javascript">JavaScript</option>
                          </select>
                          
                          <button 
                            className="btn-submit" 
                            onClick={handleSubmitCode}
                            disabled={submitting}
                          >
                            {submitting ? (
                              <>
                                <Clock size={18} className="spin" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <Send size={18} />
                                Submit Code
                              </>
                            )}
                          </button>
                        </div>

                        <textarea
                          className="code-editor"
                          value={code}
                          onChange={(e) => setCode(e.target.value)}
                          placeholder={`// Write your ${language} code here...

function solve() {
    // Your solution
}`}
                          spellCheck="false"
                        />
                      </>
                    ) : selectedProblem.type === 'multiple-choice' ? (
                      <>
                        <div className="code-header">
                          <button 
                            className="btn-submit" 
                            onClick={async () => {
                              if (!selectedOption && selectedOption !== '0') {
                                alert('Please select an option');
                                return;
                              }

                              setSubmitting(true);
                              
                              try {
                                const response = await fetch(`${API_BASE}/submissions`, {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                  },
                                  body: JSON.stringify({
                                    contestId: selectedContest.id,
                                    problemId: selectedProblem.id,
                                    selectedOption: parseInt(selectedOption),
                                    tabSwitches,
                                    pasteCount
                                  })
                                });

                                const data = await response.json();
                                
                                if (response.ok) {
                                  setSubmissionResult({
                                    status: data.submission.score === 100 ? 'accepted' : 'error',
                                    message: data.message,
                                    score: data.submission.score,
                                    executionTime: data.submission.executionTime
                                  });

                                  setTimeout(() => {
                                    setCode('');
                                    setTabSwitches(0);
                                    setPasteCount(0);
                                    setCopiedText('');
                                    setSelectedProblem(null);
                                    setView('dashboard');
                                    setSubmissionResult(null);
                                    // Refresh submissions to update the UI
                                    fetchUserData();
                                  }, 3000);
                                } else {
                                  setSubmissionResult({
                                    status: 'error',
                                    message: data.message || 'Submission failed'
                                  });
                                }
                              } catch (err) {
                                console.error('Error submitting answer:', err);
                                setSubmissionResult({
                                  status: 'error',
                                  message: 'Connection error. Make sure backend is running.'
                                });
                              }
                              setSubmitting(false);
                            }}
                            disabled={submitting}
                          >
                            {submitting ? (
                              <>
                                <Clock size={18} className="spin" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <Send size={18} />
                                Submit Answer
                              </>
                            )}
                          </button>
                        </div>
                      </>
                    ) : selectedProblem.type === 'one-word' ? (
                      <>
                        <div className="code-header">
                          <button 
                            className="btn-submit" 
                            onClick={async () => {
                              if (!oneWordAnswer.trim()) {
                                alert('Please enter your answer');
                                return;
                              }

                              setSubmitting(true);
                              
                              try {
                                const response = await fetch(`${API_BASE}/submissions`, {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                  },
                                  body: JSON.stringify({
                                    contestId: selectedContest.id,
                                    problemId: selectedProblem.id,
                                    answer: oneWordAnswer,
                                    tabSwitches,
                                    pasteCount
                                  })
                                });

                                const data = await response.json();
                                
                                if (response.ok) {
                                  setSubmissionResult({
                                    status: data.submission.score === 100 ? 'accepted' : 'error',
                                    message: data.message,
                                    score: data.submission.score,
                                    executionTime: data.submission.executionTime
                                  });

                                  setTimeout(() => {
                                    setCode('');
                                    setTabSwitches(0);
                                    setPasteCount(0);
                                    setCopiedText('');
                                    setSelectedProblem(null);
                                    setView('dashboard');
                                    setSubmissionResult(null);
                                    // Refresh submissions to update the UI
                                    fetchUserData();
                                  }, 3000);
                                } else {
                                  setSubmissionResult({
                                    status: 'error',
                                    message: data.message || 'Submission failed'
                                  });
                                }
                              } catch (err) {
                                console.error('Error submitting answer:', err);
                                setSubmissionResult({
                                  status: 'error',
                                  message: 'Connection error. Make sure backend is running.'
                                });
                              }
                              setSubmitting(false);
                            }}
                            disabled={submitting}
                          >
                            {submitting ? (
                              <>
                                <Clock size={18} className="spin" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <Send size={18} />
                                Submit Answer
                              </>
                            )}
                          </button>
                        </div>
                      </>
                    ) : selectedProblem.type === 'non-coding' ? (
                      <>
                        <div className="code-header">
                          <button 
                            className="btn-submit" 
                            onClick={async () => {
                              if (!code.trim()) {
                                alert('Please enter your answer');
                                return;
                              }

                              setSubmitting(true);
                              
                              try {
                                const response = await fetch(`${API_BASE}/submissions`, {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                  },
                                  body: JSON.stringify({
                                    contestId: selectedContest.id,
                                    problemId: selectedProblem.id,
                                    code,
                                    language: 'text',
                                    tabSwitches,
                                    pasteCount
                                  })
                                });

                                const data = await response.json();
                                
                                if (response.ok) {
                                  setSubmissionResult({
                                    status: data.submission.score === 100 ? 'accepted' : 'error',
                                    message: data.message,
                                    score: data.submission.score,
                                    executionTime: data.submission.executionTime
                                  });

                                  setTimeout(() => {
                                    setCode('');
                                    setTabSwitches(0);
                                    setPasteCount(0);
                                    setCopiedText('');
                                    setSelectedProblem(null);
                                    setView('dashboard');
                                    setSubmissionResult(null);
                                    // Refresh submissions to update the UI
                                    fetchUserData();
                                  }, 3000);
                                } else {
                                  setSubmissionResult({
                                    status: 'error',
                                    message: data.message || 'Submission failed'
                                  });
                                }
                              } catch (err) {
                                console.error('Error submitting answer:', err);
                                setSubmissionResult({
                                  status: 'error',
                                  message: 'Connection error. Make sure backend is running.'
                                });
                              }
                              setSubmitting(false);
                            }}
                            disabled={submitting}
                          >
                            {submitting ? (
                              <>
                                <Clock size={18} className="spin" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <Send size={18} />
                                Submit Answer
                              </>
                            )}
                          </button>
                        </div>

                        <textarea
                          className="code-editor"
                          value={code}
                          onChange={(e) => setCode(e.target.value)}
                          placeholder="Write your answer here..."
                          spellCheck="false"
                        />
                      </>
                    ) : (
                      <></>
                    )}
                  </>
                )}

                {submissionResult && (
                  <div className={`submission-result ${submissionResult.status}`}>
                    <div className="result-header">
                      {submissionResult.status === 'accepted' && <CheckCircle size={24} />}
                      {submissionResult.status === 'partial' && <AlertCircle size={24} />}
                      {submissionResult.status === 'error' && <XCircle size={24} />}
                      <h3>
                        {submissionResult.status === 'accepted' && 'Accepted'}
                        {submissionResult.status === 'partial' && 'Partial Score'}
                        {submissionResult.status === 'error' && 'Error'}
                      </h3>
                    </div>
                    <p>{submissionResult.message}</p>
                    {submissionResult.score !== undefined && (
                      <div className="result-stats">
                        <span>Score: {submissionResult.score}%</span>
                        <span>Time: {formatExecutionTime(submissionResult.executionTime)}</span>
                        {submissionResult.plagiarismPenalty > 0 && (
                          <span className="plagiarism-penalty">Plagiarism Penalty: -{submissionResult.plagiarismPenalty} points</span>
                        )}
                      </div>
                    )}
                    {submissionResult.status === 'accepted' && (
                      <p style={{marginTop: '10px', fontSize: '14px'}}>
                        Redirecting to dashboard...
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const App = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  // Heartbeat interval to keep user marked as online
  useEffect(() => {
    let heartbeatInterval;
    
    if (currentUser) {
      // Send initial online status
      fetch(`${API_BASE}/users/online`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentUser.token}`
        }
      }).catch(err => console.log('Failed to mark user as online:', err));
      
      // Set up heartbeat interval (every 30 seconds)
      heartbeatInterval = setInterval(() => {
        fetch(`${API_BASE}/users/online`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentUser.token}`
          }
        }).catch(err => console.log('Failed to send heartbeat:', err));
      }, 30000);
    }
    
    // Cleanup function to mark user as offline when they leave
    return () => {
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
      }
      
      if (currentUser) {
        // Send offline status when component unmounts
        fetch(`${API_BASE}/users/offline`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentUser.token}`
          }
        }).catch(err => console.log('Failed to mark user as offline:', err));
      }
    };
  }, [currentUser]);

  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    if (currentUser) {
      // Mark user as offline when they logout
      fetch(`${API_BASE}/users/offline`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentUser.token}`
        }
      }).catch(err => console.log('Failed to mark user as offline:', err));
    }
    setCurrentUser(null);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (currentUser.role === 'admin') {
    return <AdminDashboard user={currentUser} onLogout={handleLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />;
  }

  return <UserDashboard user={currentUser} onLogout={handleLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />;
};

export default App;