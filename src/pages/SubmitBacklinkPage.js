import { useState, useEffect, useMemo } from 'react';
import {
  Form, Button, Container, Row, Col, Alert,
  Table, Pagination
} from 'react-bootstrap';
import Select from 'react-select';
import axios from 'axios';

export default function SubmitBacklinkPage() {
  // Form + metadata
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({
    projectCode:'', submissionUrl:'', targetPage:'', keyword:'',
    date:'', notes:'', createdBy:'',
    domainAuthority:'', spamScore:'',
    backlinkType:'', niche:'', status:''
  });
  const [isNewDomain, setIsNewDomain] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Table + filters + pagination + sort
  const [backlinks, setBacklinks] = useState([]);
  const [filterOptions, setFilterOptions] = useState({
    daRange: [], spamScore: [], backlinkType: [],
    niche: [], status: [], keyword: ''
  });
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [filterProjectCode, setFilterProjectCode] = useState('');

  const itemsPerPage = 10;

  // Select options
  const daOptions = [
    { label: '0–10', value: '0-10' },
    { label: '11–30', value: '11-30' },
    { label: '31–50', value: '31-50' },
    { label: '51+', value: '51+' }
  ];
  const spamOptions = [
    { label: '0–2', value: '0-2' },
    { label: '3–5', value: '3-5' },
    { label: '6+' , value: '6+' }
  ];
  const backlinkTypeOptions = [
    { label: 'Social BookMarking', value: 'Social BookMarking' },
    { label: 'Profile sites', value: 'Profile sites' }
  ];
  const nicheOptions = [
    { label: 'Business', value: 'Business' },
    { label: 'Health', value: 'Health' },
    { label: 'Tech', value: 'Tech' }
  ];
  const statusOptions = [
    { label: 'Pending', value: 'Pending' },
    { label: 'Live', value: 'Live' },
    { label: 'Rejected', value: 'Rejected' }
  ];

  // Load projects once
  useEffect(() => {
    axios.get('http://localhost:5000/api/projects')
      .then(res => setProjects(res.data.data))
      .catch(() => setError('Failed to load projects'));
  }, []);

  // When user changes project, fetch its backlinks
  const loadBacklinksForProject = code => {
    if (!code) return setBacklinks([]);
    axios.get(`http://localhost:5000/api/project-backlinks/${code}`)
      .then(res => {
        setBacklinks(res.data.data);
        setCurrentPage(1);
      })
      .catch(() => setError('Failed to load backlinks'));
  };

  // extract domain and pull metadata
  const extractDomain = url => {
    try {
      return new URL(url).hostname.replace(/^www\./,'');
    } catch {
      return '';
    }
  };

  const checkDomain = async url => {
    const domain = extractDomain(url);
    if (!domain) return;
    try {
      const existsRes = await axios.get(`http://localhost:5000/api/backlinks/check/${domain}`);
      if (existsRes.data.exists) {
        const meta = await axios.get(`http://localhost:5000/api/backlinks/domain/${domain}`);
        setForm(f => ({ ...f, ...meta.data }));
        setIsNewDomain(false);
      } else {
        setForm(f => ({ ...f,
          domainAuthority:'', spamScore:'',
          backlinkType:'', niche:'', status:''
        }));
        setIsNewDomain(true);
      }
    } catch {
      setIsNewDomain(true);
    }
  };

  // Submit handler
  const handleSubmit = async e => {
    e.preventDefault();
    try {
      setError('');
      await axios.post('http://localhost:5000/api/project-backlinks/submit', form);
      setSuccess('Backlink submitted');
      setForm(prev => ({
        ...prev,
        submissionUrl:'', targetPage:'', keyword:'',
        date:'', notes:'', createdBy:'',
        domainAuthority:'', spamScore:'',
        backlinkType:'', niche:'', status:''
      }));
      setIsNewDomain(true);
      loadBacklinksForProject(form.projectCode);
    } catch (e) {
      setError(e.response?.data?.message||'Error submitting');
    }
  };

  // Filtering + sorting
  const processed = useMemo(() => {
    let arr = [...backlinks];
    // DA range filter
    if (filterOptions.daRange.length) {
      arr = arr.filter(b => {
        const da = b.domainAuthority;
        return filterOptions.daRange.some(r=>{
          if (r==='51+') return da>=51;
          const [lo, hi] = r.split('-').map(Number);
          return da>=lo && da<=hi;
        });
      });
    }
    // Spam filter
    if (filterOptions.spamScore.length) {
      arr = arr.filter(b => {
        const sp = b.spamScore;
        return filterOptions.spamScore.some(r=>{
          if (r==='6+') return sp>=6;
          const [lo, hi] = r.split('-').map(Number);
          return sp>=lo && sp<=hi;
        });
      });
    }
    // other list filters
    ['backlinkType','niche','status'].forEach(field=> {
      const vals = filterOptions[field];
      if (vals.length) {
        arr = arr.filter(b => vals.includes(b[field]));
      }
    });
    // keyword search on form.keyword
    if (filterOptions.keyword) {
      const q = filterOptions.keyword.toLowerCase();
      arr = arr.filter(b => b.keyword?.toLowerCase().includes(q));
    }
    // sorting
    if (sortConfig.key) {
      arr.sort((a,b)=>{
        const A = a[sortConfig.key];
        const B = b[sortConfig.key];
        if (A < B) return sortConfig.direction==='asc'? -1:1;
        if (A > B) return sortConfig.direction==='asc'? 1:-1;
        return 0;
      });
    }
    return arr;
  }, [backlinks, filterOptions, sortConfig]);

  const paginated = useMemo(()=>{
    const start = (currentPage-1)*itemsPerPage;
    return processed.slice(start, start+itemsPerPage);
  }, [processed, currentPage]);

  const pageCount = Math.ceil(processed.length/itemsPerPage);

  const requestSort = key => {
    let dir='asc';
    if (sortConfig.key===key && sortConfig.direction==='asc') dir='desc';
    setSortConfig({ key, direction: dir });
  };

  return (
    <Container className="mt-4">
      <h4>Submit Project Backlink</h4>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* SUBMISSION FORM */}
      <Form onSubmit={handleSubmit} className="mb-4">
        <Row>
          <Col md={6}>
            <Form.Select
              value={filterProjectCode}
              onChange={e => {
                const code = e.target.value;
                setFilterProjectCode(code);
                // loadBacklinksForProject(code);
              }}
            >
              <option value="">Select Project</option>
              {projects.map(p=>
                <option key={p._id} value={p.projectCode}>
                  {p.projectName}
                </option>
              )}
            </Form.Select>
          </Col>
          <Col md={6}>
            <Form.Control
              placeholder="Submission URL"
              value={form.submissionUrl}
              onChange={e=>{
                const v=e.target.value;
                setForm(f=>({...f, submissionUrl:v}));
                checkDomain(v);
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
              onChange={e=>setForm(f=>({...f, targetPage:e.target.value}))}
              required
            />
          </Col>
          <Col md={6}>
            <Form.Control
              placeholder="Keyword"
              value={form.keyword}
              onChange={e=>setForm(f=>({...f, keyword:e.target.value}))}
              required
            />
          </Col>
        </Row>

        <Row className="mt-2">
          <Col md={6}>
            <Form.Control
              type="date"
              value={form.date}
              onChange={e=>setForm(f=>({...f, date:e.target.value}))}
              required
            />
          </Col>
          <Col md={6}>
            <Form.Control
              placeholder="Created By"
              value={form.createdBy}
              onChange={e=>setForm(f=>({...f, createdBy:e.target.value}))}
              required
            />
          </Col>
        </Row>

        <Form.Control
          as="textarea"
          rows={2}
          className="mt-2"
          placeholder="Notes"
          value={form.notes}
          onChange={e=>setForm(f=>({...f, notes:e.target.value}))}
        />

        <Row className="mt-2">
          <Col md={6}>
            <Form.Control
              type="number"
              placeholder="Domain Authority"
              value={form.domainAuthority}
              onChange={e=>setForm(f=>({...f, domainAuthority:e.target.value}))}
              required={isNewDomain}
              disabled={!isNewDomain}
            />
          </Col>
          <Col md={6}>
            <Form.Control
              type="number"
              placeholder="Spam Score"
              value={form.spamScore}
              onChange={e=>setForm(f=>({...f, spamScore:e.target.value}))}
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
              onChange={e=>setForm(f=>({...f, backlinkType:e.target.value}))}
              required={isNewDomain}
              disabled={!isNewDomain}
            />
          </Col>
          <Col md={6}>
            <Form.Control
              placeholder="Niche"
              value={form.niche}
              onChange={e=>setForm(f=>({...f, niche:e.target.value}))}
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
              onChange={e=>setForm(f=>({...f, status:e.target.value}))}
              required={isNewDomain}
              disabled={!isNewDomain}
            />
          </Col>
        </Row>

        <Button type="submit" className="mt-3">Submit</Button>
      </Form>

      {/* FILTER PANEL */}
      <Col md={2}>
        <Form.Select
          value={form.projectCode}
          onChange={e => {
            const code = e.target.value;
            setForm(f => ({ ...f, projectCode: code }));
            loadBacklinksForProject(code);
          }}
        >
          <option value="">Filter by Project</option>
          {projects.map(p => (
            <option key={p._id} value={p.projectCode}>
              {p.projectName}
            </option>
          ))}
        </Form.Select>
      </Col>
      <Row className="mb-3">
        <Col md={2}>
          <Select
            options={daOptions} placeholder="DA Range" isMulti
            onChange={sel => setFilterOptions(f=>({...f, daRange: sel?.map(i=>i.value)||[] }))}
          />
        </Col>
        <Col md={2}>
          <Select
            options={spamOptions} placeholder="Spam Score" isMulti
            onChange={sel => setFilterOptions(f=>({...f, spamScore: sel?.map(i=>i.value)||[] }))}
          />
        </Col>
        <Col md={2}>
          <Select
            options={backlinkTypeOptions} placeholder="Type" isMulti
            onChange={sel => setFilterOptions(f=>({...f, backlinkType: sel?.map(i=>i.value)||[] }))}
          />
        </Col>
        <Col md={2}>
          <Select
            options={nicheOptions} placeholder="Niche" isMulti
            onChange={sel => setFilterOptions(f=>({...f, niche: sel?.map(i=>i.value)||[] }))}
          />
        </Col>
        <Col md={2}>
          <Select
            options={statusOptions} placeholder="Status" isMulti
            onChange={sel => setFilterOptions(f=>({...f, status: sel?.map(i=>i.value)||[] }))}
          />
        </Col>
        <Col md={2}>
          <Form.Control
            type="text"
            placeholder="Search Keyword"
            onChange={e => setFilterOptions(f => ({ ...f, keyword: e.target.value }))}
          />
        </Col>
      </Row>

      {/* BACKLINKS TABLE */}
      <Table striped bordered hover>
        <thead>
          <tr>
            {['submissionUrl','targetPage','keyword','date','domainAuthority','spamScore','backlinkType','niche','status','notes'].map(col => (
              <th key={col} onClick={()=>requestSort(col)} style={{ cursor:'pointer' }}>
                {col} {sortConfig.key===col ? (sortConfig.direction==='asc'?'↑':'↓') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paginated.map(b => (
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
          ))}
        </tbody>
      </Table>

      {/* PAGINATION */}
      <Pagination>
        {[...Array(pageCount)].map((_, idx) => (
          <Pagination.Item
            key={idx+1}
            active={idx+1===currentPage}
            onClick={()=>setCurrentPage(idx+1)}
          >
            {idx+1}
          </Pagination.Item>
        ))}
      </Pagination>

      <div>Total: {processed.length} backlinks</div>
    </Container>
  );
}
