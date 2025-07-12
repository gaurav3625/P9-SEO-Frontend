import { useState, useEffect, useMemo } from 'react';
import {
  Form, Button, Container, Row, Col, Alert,
  Table,  Pagination
} from 'react-bootstrap';
import axios from 'axios';

export default function SubmitBacklinkPage() {
  // Form and metadata state
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({
    projectCode: '',
    submissionUrl: '',
    targetPage: '',
    keyword: '',
    date: '',
    notes: '',
    createdBy: '',
    domainAuthority: '',
    spamScore: '',
    backlinkType: '',
    niche: '',
    status: ''
  });
  const [isNewDomain, setIsNewDomain] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Table state
  const [backlinks, setBacklinks] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [filterProjectCode, setFilterProjectCode] = useState('');

  const itemsPerPage = 10;

  // Load projects for dropdown
  useEffect(() => {
    axios.get('http://localhost:5000/api/projects')
      .then(res => setProjects(res.data.data))
      .catch(() => setError('Failed to load projects'));
  }, []);

  // // Load backlinks when project changes
  // useEffect(() => {
  //   if (!form.projectCode) return setBacklinks([]);
  //   axios.get(`http://localhost:5000/api/project-backlinks/${form.projectCode}`)
  //     .then(res => setBacklinks(res.data.data))
  //     .catch(() => setError('Failed to load backlinks for project'));
  // }, [form.projectCode]);

  // Helpers to extract domain and check metadata
  const extractDomain = url => {
    try { return new URL(url).hostname.replace(/^www\./, ''); }
    catch { return ''; }
  };

  const checkDomain = async url => {
    const domain = extractDomain(url);
    if (!domain) return;
    try {
      const { data: { exists } } = await axios.get(`http://localhost:5000/api/backlinks/check/${domain}`);
      if (exists) {
        const { data } = await axios.get(`http://localhost:5000/api/backlinks/domain/${domain}`);
        setForm(f => ({ ...f, ...data }));
        setIsNewDomain(false);
      } else {
        setForm(f => ({
          ...f,
          domainAuthority: '',
          spamScore: '',
          backlinkType: '',
          niche: '',
          status: ''
        }));
        setIsNewDomain(true);
      }
    } catch {
      setIsNewDomain(true);
    }
  };

  // Submission handler
  const handleSubmit = async e => {
    e.preventDefault();
    try {
      setError('');
      const payload = { ...form };
      await axios.post('http://localhost:5000/api/project-backlinks/submit', payload);
      setSuccess('Backlink submitted successfully.');
      setForm({
        ...form,
        submissionUrl: '',
        targetPage: '',
        keyword: '',
        date: '',
        notes: '',
        createdBy: '',
        domainAuthority: '',
        spamScore: '',
        backlinkType: '',
        niche: '',
        status: ''
      });
      setIsNewDomain(true);
      // Refresh table
      const res = await axios.get(`http://localhost:5000/api/project-backlinks/${form.projectCode}`);
      setBacklinks(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
      setSuccess('');
    }
  };

  // Table filtering, searching, sorting
  const processed = useMemo(() => {
    let data = [...backlinks];

    // sorting
    if (sortConfig.key) {
      data.sort((a,b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return data;
  }, [backlinks, sortConfig]);

  // pagination slice
  const paginated = useMemo(() => {
    const start = (currentPage-1)*itemsPerPage;
    return processed.slice(start, start+itemsPerPage);
  }, [processed, currentPage]);

  const pageCount = Math.ceil(processed.length / itemsPerPage);

  const requestSort = key => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  return (
    <Container className="mt-4">
      <h4>Submit a Project Backlink</h4>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* --- Submission Form --- */}
      <Form onSubmit={handleSubmit} className="mb-4">

        <Row>
          <Col md={6}>
           <Form.Select
              value={form.projectCode}
              onChange={e => {
                setForm(f => ({ ...f, projectCode: e.target.value }));
              }}
              required
            >
              <option value="">Select Project</option>
              {projects.map(p => (
                <option key={p._id} value={p.projectCode}>
                  {p.projectName}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={6}>
            <Form.Control
              placeholder="Submission URL"
              value={form.submissionUrl}
              onChange={e => {
                const val = e.target.value;
                setForm(f => ({ ...f, submissionUrl: val }));
                checkDomain(val);
              }}
              required
            />
          </Col>
        </Row>

        <Row className="mt-2">
          <Col md={6}>
            <Form.Control
              placeholder="Target Page"
              value={form.targetPage}
              onChange={e => setForm(f => ({ ...f, targetPage: e.target.value }))}
              required
            />
          </Col>
          <Col md={6}>
            <Form.Control
              placeholder="Keyword"
              value={form.keyword}
              onChange={e => setForm(f => ({ ...f, keyword: e.target.value }))}
              required
            />
          </Col>
        </Row>

        <Row className="mt-2">
          <Col md={6}>
            <Form.Control
              type="date"
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              required
            />
          </Col>
          <Col md={6}>
            <Form.Control
              placeholder="Created By"
              value={form.createdBy}
              onChange={e => setForm(f => ({ ...f, createdBy: e.target.value }))}
              required
            />
          </Col>
        </Row>

        <Form.Control
          as="textarea"
          rows={2}
          className="mt-2"
          placeholder="Notes (optional)"
          value={form.notes}
          onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
        />

        {/* metadata fields */}
        <Row className="mt-2">
          <Col md={6}>
            <Form.Control
              type="number"
              placeholder="Domain Authority"
              value={form.domainAuthority}
              onChange={e => setForm(f => ({ ...f, domainAuthority: e.target.value }))}
              required={isNewDomain}
              disabled={!isNewDomain}
            />
          </Col>
          <Col md={6}>
            <Form.Control
              type="number"
              placeholder="Spam Score"
              value={form.spamScore}
              onChange={e => setForm(f => ({ ...f, spamScore: e.target.value }))}
              required={isNewDomain}
              disabled={!isNewDomain}
            />
          </Col>
        </Row>

        <Row className="mt-2">
          <Col md={6}>
            <Form.Control
              placeholder="Backlink Type"
              value={form.backlinkType}
              onChange={e => setForm(f => ({ ...f, backlinkType: e.target.value }))}
              required={isNewDomain}
              disabled={!isNewDomain}
            />
          </Col>
          <Col md={6}>
            <Form.Control
              placeholder="Niche"
              value={form.niche}
              onChange={e => setForm(f => ({ ...f, niche: e.target.value }))}
              required={isNewDomain}
              disabled={!isNewDomain}
            />
          </Col>
        </Row>

        <Row className="mt-2">
          <Col md={6}>
            <Form.Control
              placeholder="Status"
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
              required={isNewDomain}
              disabled={!isNewDomain}
            />
          </Col>
        </Row>

        <Button className="mt-3" type="submit">Submit</Button>
      </Form>

      {/* --- Filters & Search --- */}
      <Row className="mb-2">
        <Col md={4}>
          <Form.Select
            value={filterProjectCode}
            onChange={e => {
              const selected = e.target.value;
              setFilterProjectCode(selected);
              if (selected) {
                axios.get(`http://localhost:5000/api/project-backlinks/${selected}`)
                  .then(res => {
                    setBacklinks(res.data.data);
                    setCurrentPage(1);
                  })
                  .catch(() => setError('Failed to fetch backlinks for selected project'));
              } else {
                setBacklinks([]);
              }
            }}
          >
            <option value="">Filter by Project</option>
            {projects.map(p => (
              <option key={p._id} value={p.projectCode}>{p.projectName}</option>
            ))}
          </Form.Select>
        </Col>
      </Row>


      {/* --- Table --- */}
      <Table striped bordered hover>
        <thead>
          <tr>
            {['submissionUrl','targetPage','keyword','date','domainAuthority','spamScore','backlinkType','niche','status','notes'].map(col =>
              <th
                key={col}
                onClick={()=>requestSort(col)}
                style={{cursor:'pointer'}}
              >
                {col} {sortConfig.key===col ? (sortConfig.direction==='asc'?'↑':'↓') : ''}
              </th>
            )}
          </tr>
        </thead>

        
        <tbody>
          {paginated.map(b =>
            <tr key={b._id}>
              <td>{b.submissionUrl}</td>
              <td>{b.targetPage}</td>
              <td>{b.keyword}</td>
              <td>{new Date(b.date).toLocaleDateString()}</td>
              <td>{b.domainAuthority}</td>
              <td>{b.spamScore}</td>
              <td>{b.backlinkType}</td>
              <td>{b.niche}</td>
              <td>{b.status}</td>
              <td>{b.notes}</td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* --- Pagination --- */}
      <Pagination>
        {[...Array(pageCount)].map((_, i) =>
          <Pagination.Item
            key={i+1}
            active={i+1===currentPage}
            onClick={()=>setCurrentPage(i+1)}
          >
            {i+1}
          </Pagination.Item>
        )}
      </Pagination>

      <div className="mt-2">Total: {processed.length} backlinks</div>
    </Container>
  );
}
