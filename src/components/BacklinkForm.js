import React from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';

export default function BacklinkForm({
  editingBacklink,
  setEditingBacklink,
  newBacklink,
  setNewBacklink,
  onSubmit
}) {
  const fields = ["url", "domainAuthority", "spamScore", "backlinkType", "niche", "status", "createdBy", "notes"];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;

    if (editingBacklink) {
      setEditingBacklink(prev => ({
        ...prev,
        [name]: type === 'number' ? parseInt(val) || 0 : val
      }));
    } else {
      setNewBacklink(prev => ({
        ...prev,
        [name]: type === 'number' ? parseInt(val) || 0 : val
      }));
    }
  };

  const data = editingBacklink || newBacklink || {};
  const isRejectedEdit = editingBacklink?.rejected;

  return (
    <Form onSubmit={onSubmit}>
      <Row className="g-3">
        {fields.map((field, idx) => (
          <Col md={field === "notes" ? 12 : 6} key={idx}>
            <Form.Control
              type={["domainAuthority", "spamScore"].includes(field) ? "number" : "text"}
              name={field}
              value={data[field] || ''}
              onChange={handleChange}
              placeholder={field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')}
              required={!editingBacklink && field !== "notes" && field !== "createdBy"}
              disabled={editingBacklink && field === "url"}
            />
          </Col>
        ))}

        {editingBacklink && (
          <Col md={12}>
            <Form.Check
              type="checkbox"
              name="rejected"
              label="Mark as Rejected"
              checked={data.rejected || false}
              onChange={handleChange}
            />
          </Col>
        )}

        <Col md={12}>
          <Button type="submit" variant="primary">
            {editingBacklink ? 'Save Changes' : 'Add Backlink'}
          </Button>
        </Col>
      </Row>
    </Form>
  );
}
