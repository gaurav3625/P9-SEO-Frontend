import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Button, Form, ProgressBar, Alert, Spinner } from 'react-bootstrap';

const BACKEND = 'http://localhost:5000';

export default function IndexingUploader() {
  const [file, setFile] = useState(null);
  const [jobId, setJobId] = useState(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    setProgress(0);
    setJobId(null);
    setRunning(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`${BACKEND}/api/indexingCheck`, formData);
      setJobId(res.data.jobId);
      setStatus('Starting...');
    } catch (err) {
      setError('Upload failed: ' + err.message);
      setRunning(false);
    }
  };

  useEffect(() => {
    if (!jobId) return;

    intervalRef.current = setInterval(async () => {
      try {
        const res = await axios.get(`${BACKEND}/api/indexingCheck/status/${jobId}`);
        const job = res.data;

        if (job.status === 'done') {
          setProgress(100);
          setStatus('Completed');
          clearInterval(intervalRef.current);
          setRunning(false);
        } else if (job.status === 'error') {
          setError('Error: ' + job.error);
          setProgress(job.progress || 0);
          setStatus('Partial results available');
          clearInterval(intervalRef.current);
          setRunning(false);
        } else if (job.status === 'canceled') {
          setStatus('Canceled');
          setProgress(job.progress || 0);
          clearInterval(intervalRef.current);
          setRunning(false);
        } else {
          setProgress(job.progress || 0);
          setStatus(`Progress: ${job.progress || 0}%`);
        }
      } catch {
        setError('Error checking status');
        clearInterval(intervalRef.current);
        setRunning(false);
      }
    }, 2000);

    return () => clearInterval(intervalRef.current);
  }, [jobId]);

  const handleDownload = async () => {
    try {
      const res = await axios.get(`${BACKEND}/api/indexingCheck/result/${jobId}`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: res.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'updated_indexing.xlsx';
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Download failed');
    }
  };

  const cancelJob = async () => {
    try {
      await axios.post(`${BACKEND}/api/indexingCheck/cancel/${jobId}`);
      setStatus('Canceled');
      clearInterval(intervalRef.current);
      setRunning(false);
    } catch (err) {
      setError('Failed to cancel job');
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Form.Group>
        <Form.Label>Select Excel file</Form.Label>
        <Form.Control
          type="file"
          accept=".xlsx"
          onChange={(e) => setFile(e.target.files[0])}
          disabled={running}
        />
      </Form.Group>

      <Button type="submit" className="mt-2" disabled={!file || running}>
        {running ? (
          <>
            <Spinner
              as="span"
              animation="border"
              size="sm"
              role="status"
              aria-hidden="true"
              className="me-2"
            />
            Working…
          </>
        ) : (
          'Start Indexing'
        )}
      </Button>

      {running && (
        <Button
          variant="danger"
          className="ms-2 mt-2"
          onClick={cancelJob}
        >
          Cancel Job
        </Button>
      )}

      {status && <div className="mt-3">{status}</div>}

      {progress > 0 && (
        <ProgressBar
          className="mt-2"
          animated={running}
          now={progress}
          label={`${progress}%`}
        />
      )}

      {(status === 'Canceled' || status === 'Partial results available') && (
        <Button className="mt-3" onClick={handleDownload}>
          Download Partial Results
        </Button>
      )}

      {status === 'Completed' && (
        <div className="mt-3">
          <Alert variant="success">Indexing completed!</Alert>
          <Button onClick={handleDownload}>Download Result</Button>
        </div>
      )}

      {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
    </Form>
  );
}
