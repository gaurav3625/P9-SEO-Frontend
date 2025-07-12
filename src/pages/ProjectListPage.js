import { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Table, Form, Button ,  Pagination } from 'react-bootstrap';

export default function ProjectListPage() {
  const [projects, setProjects] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [projectName, setProjectName] = useState('');
  const [projectCode, setProjectCode] = useState('');

  const fetchProjects = async () => {
    const res = await axios.get('http://localhost:5000/api/projects');
    setProjects(res.data.data);
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/projects', { projectName, projectCode });
    setProjectName('');
    setProjectCode('');
    fetchProjects();
  };
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentProjects = projects.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(projects.length / itemsPerPage);

  return (
    <Container className="mt-4">
      <h4>Projects</h4>
      <Form onSubmit={handleSubmit}>
        <Form.Group>
          <Form.Control placeholder="Project Name" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        </Form.Group>
        <Form.Group className="mt-2">
          <Form.Control placeholder="Project Code" value={projectCode} onChange={(e) => setProjectCode(e.target.value)} />
        </Form.Group>
        <Button type="submit" className="mt-2">Add Project</Button>
      </Form>

      <Table striped bordered className="mt-4">
        <thead><tr><th>Name</th><th>Code</th></tr></thead>
        <tbody>
          {currentProjects.map(p => <tr key={p._id}><td>{p.projectName}</td><td>{p.projectCode}</td></tr>)}
        </tbody>
      </Table>
      {totalPages > 1 && (
        <Pagination className="justify-content-center">
            <Pagination.Prev
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
            />
            {[...Array(totalPages)].map((_, i) => (
            <Pagination.Item
                key={i+1}
                active={i+1 === currentPage}
                onClick={() => setCurrentPage(i+1)}
            >
                {i+1}
            </Pagination.Item>
            ))}
            <Pagination.Next
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
            />
        </Pagination>
        )}

    </Container>
  );
}
