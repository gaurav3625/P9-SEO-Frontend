import React, { useState } from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';
import axios from 'axios';

export default function ProjectBacklinkForm() {
  const [formData, setFormData] = useState({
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

  const [showExtraFields, setShowExtraFields] = useState(false);

  const extractDomain = (url) => {
    try {
      const hostname = new URL(url).hostname;
      return hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  };

  const checkDomain = async (url) => {
    const domain = extractDomain(url);
    if (!domain) return;
    try {
      const res = await axios.get(`/api/backlinks/check/${domain}`);
      setShowExtraFields(!res.data.exists);
    } catch {
      setShowExtraFields(true);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);

    if (name === 'submissionUrl') {
      checkDomain(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (!showExtraFields) {
        delete payload.domainAuthority;
        delete payload.spamScore;
        delete payload.backlinkType;
        delete payload.niche;
        delete payload.status;
      }
      await axios.post('/api/project-backlinks/submit', payload);
      alert('Backlink submitted successfully');
      setFormData({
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
      setShowExtraFields(false);
    } catch (err) {
      alert('Error submitting backlink');
    }
  };

  return (
    <Form onSubmit={handleSubmit} className="p-3 border rounded bg-light">
      <Row className="mb-2">
        <Col md={6}><Form.Control name="projectCode" value={formData.projectCode} onChange={handleChange} placeholder="Project Code" required /></Col>
        <Col md={6}><Form.Control name="submissionUrl" value={formData.submissionUrl} onChange={handleChange} placeholder="Submission URL" required /></Col>
      </Row>
      <Row className="mb-2">
        <Col md={6}><Form.Control name="targetPage" value={formData.targetPage} onChange={handleChange} placeholder="Target Page" required /></Col>
        <Col md={6}><Form.Control name="keyword" value={formData.keyword} onChange={handleChange} placeholder="Keyword" required /></Col>
      </Row>
      <Row className="mb-2">
        <Col md={6}><Form.Control name="date" type="date" value={formData.date} onChange={handleChange} required /></Col>
        <Col md={6}><Form.Control name="createdBy" value={formData.createdBy} onChange={handleChange} placeholder="Created By" required /></Col>
      </Row>
      <Row className="mb-3">
        <Col><Form.Control name="notes" value={formData.notes} onChange={handleChange} placeholder="Notes (optional)" /></Col>
      </Row>

      {showExtraFields && (
        <>
          <Row className="mb-2">
            <Col md={6}><Form.Control name="domainAuthority" type="number" value={formData.domainAuthority} onChange={handleChange} placeholder="Domain Authority" required /></Col>
            <Col md={6}><Form.Control name="spamScore" type="number" value={formData.spamScore} onChange={handleChange} placeholder="Spam Score" required /></Col>
          </Row>
          <Row className="mb-2">
            <Col md={6}><Form.Control name="backlinkType" value={formData.backlinkType} onChange={handleChange} placeholder="Backlink Type" required /></Col>
            <Col md={6}><Form.Control name="niche" value={formData.niche} onChange={handleChange} placeholder="Niche" required /></Col>
          </Row>
          <Row className="mb-3">
            <Col><Form.Control name="status" value={formData.status} onChange={handleChange} placeholder="Status" required /></Col>
          </Row>
        </>
      )}

      <Button type="submit" variant="primary">Submit</Button>
    </Form>
  );
}
