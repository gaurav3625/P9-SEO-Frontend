import './App.css';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Navbar, Nav, Container } from 'react-bootstrap';
import BacklinkManager from './components/BacklinkManager';
import ScrapeBacklinks from './components/ScrapeBacklinks';
import IndexingUploader from './components/IndexingUploader';
import Login from "./pages/UserLogin";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import PrivateRoute from "./components/PrivateRoute";
import AdminOnly from "./components/AdminOnly";
import SubmitBacklinkPage from './pages/SubmitBacklinkPage';
import { useAuth } from './context/AuthContext';
import ProjectListPage from './pages/ProjectListPage';

function App() {
  const { user } = useAuth();

  return (
    <Router>
      <div className="App">
        <Navbar bg="dark" variant="dark" expand="lg">
          <Container>
            <Navbar.Brand as={Link} to="/">SEO Manager</Navbar.Brand>
            <Nav className="me-auto">
              {user && (
                <>
                  <Nav.Link as={Link} to="/">Backlink Manager</Nav.Link>
                  <Nav.Link as={Link} to="/scrape-backlinks">Scrape Backlinks</Nav.Link>
                  <Nav.Link as={Link} to="/index-checker">Index Checker</Nav.Link>
                  <Nav.Link as={Link} to="/projects">Projects</Nav.Link>

                  <Nav.Link as={Link} to="/submit-backlink">Submit Backlink</Nav.Link>
                  <Nav.Link as={Link} to="/profile">Profile</Nav.Link>
                </>
              )}
              {!user && (
                <Nav.Link as={Link} to="/login">Login</Nav.Link>
              )}
              {user?.role === 'admin' && (
                <Nav.Link as={Link} to="/register">Register</Nav.Link>
              )}
            </Nav>
          </Container>
        </Navbar>

        <Container className="mt-4">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={
              <PrivateRoute>
                <AdminOnly>
                  <Register />
                </AdminOnly>
              </PrivateRoute>
            } />
            <Route path="/" element={
              <PrivateRoute>
                <BacklinkManager />
              </PrivateRoute>
            } />
            <Route path="/scrape-backlinks" element={
              <PrivateRoute>
                <ScrapeBacklinks />
              </PrivateRoute>
            } />
            <Route path="/index-checker" element={
              <PrivateRoute>
                <IndexingUploader />
              </PrivateRoute>
            } />
            <Route
              path="/projects"
              element={
                <PrivateRoute>
                  <ProjectListPage />
                </PrivateRoute>
              }
            />

            <Route path="/submit-backlink" element={
              <PrivateRoute>
                <SubmitBacklinkPage />
              </PrivateRoute>
            } />
            <Route path="/profile" element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            } />
          </Routes>
        </Container>
      </div>
    </Router>
  );
}

export default App;
