import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Form, Button, Table, Modal, Pagination } from 'react-bootstrap';
import BacklinkForm from '../components/BacklinkForm';

export default function ScrapeBacklinks() {
  const [url, setUrl] = useState('');
  const [links, setLinks] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showModal, setShow] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pastedText, setPastedText] = useState('');


  useEffect(() => {
    axios.get('http://localhost:5000/api/scrape/opportunities')
      .then(r => setLinks(r.data))
      .catch(() => alert('Error loading'));
  }, []);

  const fetchLinks = async () => {
    if (!url.startsWith('http')) return alert('Valid URL please');
    try {
      await axios.post('http://localhost:5000/api/scrape/submit-url', { pageUrl: url }, { timeout: 120000 });
      const r = await axios.get('http://localhost:5000/api/scrape/opportunities');
      setLinks(r.data);
      setCurrentPage(1);
    } catch (err) {
      alert('Fetch error' + (err.code === 'ECONNABORTED' ? 'Request timed out' : 'Server error'));
      console.error(err);
    }
  };

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const pageLinks = links.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(links.length / itemsPerPage);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/scrape/${editing._id}`, editing);
      const updated = [...links];
      updated[editing.idx] = editing;
      setLinks(updated);
      setShow(false);
    } catch (err) {
      alert('Failed to update backlink');
    }
  };

 const handleImportText = async () => {
  const lines = pastedText
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);
  console.log('lines to import:', lines);

  if (lines.length === 0) return alert("No valid URLs found.");

  try {
    const resp = await axios.post(
      'http://localhost:5000/api/scrape/import-text',
      { urls: lines }
    );
    console.log('import-text response:', resp.data);
    // reload
    const r = await axios.get('http://localhost:5000/api/scrape/opportunities');
    setLinks(r.data);
    setPastedText('');
    setCurrentPage(1);
    alert(`Imported ${resp.data.count} URLs.`);
  } catch (err) {
    console.error('Import failed:', err.response || err);
    alert("Import failed: " + (err.response?.data?.error || err.message));
  }
};



  return (
    <Container>
      <h3>Scrape Backlinks</h3>
      <Form.Control
        placeholder="Enter URL"
        value={url}
        onChange={e => setUrl(e.target.value)}
      />

      <Button onClick={fetchLinks} className="mt-2">Scrape</Button>
    <Form.Control
        as="textarea"
        rows={5}
        placeholder="Or paste multiple URLs here, one per line"
        value={pastedText}
        onChange={(e) => setPastedText(e.target.value)}
        className="mt-3"
    />
    <Button onClick={handleImportText} className="mt-2" variant="secondary">
        Scrape from Text
    </Button>

      <Table striped bordered hover className="mt-3">
        <thead>
          <tr><th>Domain</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {pageLinks.map((l, i) => (
            <tr key={l._id || i} className={l.rejected ? 'table-danger' : ''}>
              <td>{l.url}</td>
              <td>
                <Button size="sm" onClick={() => { setEditing({ ...l, idx: i + indexOfFirst }); setShow(true); }}>
                  Edit
                </Button>{' '}
                <Button
                    size="sm"
                    variant="success"
                    disabled={l.rejected}
                    onClick={async () => {
                        try {
                        const { data } = await axios.post('http://localhost:5000/api/scrape/transfer-link', l);
                        // Remove from local state
                        setLinks(prev => prev.filter(item => item._id !== data.deletedId));
                        alert(data.message);
                        } catch (err) {
                        console.error(err);
                        alert('Transfer failed: ' + (err.response?.data?.error || err.message));
                        }
                    }}
                    >
                    Import
                </Button>

              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <div className="d-flex justify-content-between align-items-center my-3">
        <Form.Select
          style={{ width: 'auto' }}
          value={itemsPerPage}
          onChange={e => {
            setItemsPerPage(+e.target.value);
            setCurrentPage(1);
          }}
        >
          {[10, 20, 50, 100].map(n => <option key={n} value={n}>Show {n}</option>)}
        </Form.Select>

        <Pagination>
          <Pagination.Prev
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => p - 1)}
          />
          {[...Array(totalPages)].map((_, i) => (
            <Pagination.Item
              key={i + 1}
              active={i + 1 === currentPage}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </Pagination.Item>
          ))}
          <Pagination.Next
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => p + 1)}
          />
        </Pagination>
      </div>

      <Modal show={showModal} onHide={() => setShow(false)}>
        <Modal.Header closeButton><Modal.Title>Edit Link</Modal.Title></Modal.Header>
        <Modal.Body>
          <BacklinkForm
            editingBacklink={editing}
            setEditingBacklink={setEditing}
            onSubmit={handleSave}
          />
        </Modal.Body>
      </Modal>
    </Container>
  );
}
