import React, { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Form, Button, Row, Col, Alert, Table, Pagination } from 'react-bootstrap';
import { FaPlus, FaMinus } from 'react-icons/fa';

const API_URL = 'http://localhost:5000/api/backlinks';

const BacklinkManager = () => {
    const [backlinks, setBacklinks] = useState([]);
    const [newBacklink, setNewBacklink] = useState({
        url: '',
        domainAuthority: '',
        spamScore: '',
        backlinkType: '',
        niche: '',
        status: '',
        createdBy: '',
        notes: ''
    });
    const [editingBacklink, setEditingBacklink] = useState(null);
    const [error, setError] = useState('');
    const [searchUrl, setSearchUrl] = useState('');
    const [filters, setFilters] = useState({
        domainAuthority: '',
        status: '',
        backlinkType: '',
        niche: ''
    });
    const [filteredBacklinks, setFilteredBacklinks] = useState([]);
    const [filterApplied, setFilterApplied] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    // const itemsPerPage = 10;
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [file, setFile] = useState(null);
    const [success, setSuccess] = useState('');

    const fileInputRef = useRef(null);


    useEffect(() => {
        fetchBacklinks();
    }, []);

    const fetchBacklinks = async () => {
        try {
            const response = await axios.get(API_URL);
            setBacklinks(response.data.data);
            setFilteredBacklinks(response.data.data);
        } catch (error) {
            console.error("Error fetching backlinks", error);
            setError('Failed to fetch backlinks.');
        }
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            setError("Please select a file.");
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await axios.post(`${API_URL}/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const { message, recordsAdded } = res.data;
            // const { recordsAdded, recordsSkipped } = response.data;
            setSuccess(res.data.message);
            setFile(null);
            fileInputRef.current.value = null;
            fetchBacklinks(); // Refresh the table
            setError('');
            alert(`${recordsAdded} records added successfully.`); 
        } catch (err) {
            console.error(err);
            setError('Failed to upload file.');
        }
    };



    const fetchFilteredBacklinks = async () => {
        setError('');
        try {
            let params = {};
            if (searchUrl.trim()) params.url = searchUrl.trim();
            if (filters.domainAuthority) params.domainAuthority = filters.domainAuthority;
            if (filters.status) params.status = filters.status;
            if (filters.backlinkType.trim()) params.backlinkType = filters.backlinkType.trim();
            if (filters.niche) params.niche = filters.niche;

            const noFiltersSelected = Object.keys(params).length === 0;
            if (noFiltersSelected) {
                setFilterApplied(false);
                setFilteredBacklinks(backlinks);
                setCurrentPage(1);
                return;
            }

            const response = await axios.get(API_URL, { params });
            if (response.data.data.length === 0) {
                setError('No backlinks found for given criteria.');
            }
            setFilteredBacklinks(response.data.data);
            setFilterApplied(true);
            setCurrentPage(1);
        } catch (error) {
            console.error("Error fetching filtered backlinks", error);
            setError('Error applying filters.');
        }
    };

    const handleInputChange = (e) => {
        setNewBacklink({ ...newBacklink, [e.target.name]: e.target.value });
    };

    const addBacklink = async (e) => {
        e.preventDefault();
        try {
            setError('');
            await axios.post(API_URL, newBacklink);
            fetchBacklinks();
            setNewBacklink({
                url: '',
                domainAuthority: '',
                spamScore: '',
                backlinkType: '',
                niche: '',
                status: '',
                createdBy: '',
                notes: ''
            });
            setShowForm(false);
        } catch (error) {
            if (error.response?.data?.message) {
                setError(error.response.data.message);
            } else {
                setError('Error adding backlink');
            }
            setShowForm(false);
        }
    };

    const editBacklink = (backlink) => {
        setEditingBacklink(backlink);
        setShowForm(true);
    };

    const updateBacklink = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`${API_URL}/${editingBacklink._id}`, editingBacklink);
            await fetchBacklinks();
            setEditingBacklink(null);
            setShowForm(false);
            setFilters({ domainAuthority: '', status: '', backlinkType: '', niche: '' });
            setSearchUrl('');
            setFilterApplied(false);
        } catch (error) {
            console.error("Error updating backlink", error);
            setError('Failed to update backlink');
        }
    };

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentBacklinks = filteredBacklinks.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredBacklinks.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const renderPagination = () => (
        <Pagination className="justify-content-center mt-3">
            {[...Array(totalPages)].map((_, idx) => (
                <Pagination.Item key={idx + 1} active={idx + 1 === currentPage} onClick={() => paginate(idx + 1)}>
                    {idx + 1}
                </Pagination.Item>
            ))}
        </Pagination>
    );

    return (
        <Container className="my-4">
            <h2 className="mb-4 text-center">SEO Backlinks Manager</h2>

            {error && <Alert variant={error.includes('Error') ? "danger" : "info"}>{error}</Alert>}

            <Button
                variant={showForm ? "secondary" : "success"}
                className="mb-3"
                onClick={() => {
                    setShowForm(!showForm);
                    if (!showForm) {
                        setEditingBacklink(null);
                        setNewBacklink({
                            url: '',
                            domainAuthority: '',
                            spamScore: '',
                            backlinkType: '',
                            niche: '',
                            status: '',
                            createdBy: '',
                            notes: ''
                        });
                    }
                }}
            >
                {showForm ? <FaMinus /> : <FaPlus />}
                 {/* {showForm ? "Hide Form" : "Add Backlink"} */}
            </Button>


            {showForm && (
                <Form onSubmit={editingBacklink ? updateBacklink : addBacklink}>
                    <Row className="g-3">
                        {["url", "domainAuthority", "spamScore", "backlinkType", "niche", "status", "createdBy", "notes"].map((field, idx) => (
                            <Col md={field === "notes" ? 12 : 6} key={idx}>
                                <Form.Control
                                    type={field === "domainAuthority" || field === "spamScore" ? "number" : "text"}
                                    name={field}
                                    value={editingBacklink ? editingBacklink[field] : newBacklink[field]}
                                    onChange={editingBacklink
                                        ? (e) => setEditingBacklink({ ...editingBacklink, [field]: e.target.value })
                                        : handleInputChange
                                    }
                                    placeholder={field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')}
                                    required={field !== "notes"}
                                    disabled={editingBacklink && field === "url"}
                                />
                            </Col>
                        ))}
                        <Col md={12}>
                            <Button variant={editingBacklink ? "warning" : "primary"} type="submit">
                                {editingBacklink ? "Update Backlink" : "Add Backlink"}
                            </Button>
                        </Col>
                    </Row>
                </Form>
            )}

            {success && <div className="alert alert-success">{success}</div>}

            <Form onSubmit={handleFileUpload} className="mb-3">
                <Form.Group controlId="formFile">
                    <Form.Control type="file" ref = {fileInputRef} accept=".xlsx,.xls" onChange={(e) => setFile(e.target.files[0])} />
                </Form.Group>
                <Button variant="info" type="submit" className="mt-2">Upload Excel</Button>
            </Form>
            
            <hr className="my-4" />

            <h5>Search & Filter</h5>
            <Row className="mb-3 align-items-center">
                <Col md={3}>
                    <Form.Control
                        placeholder="Search by URL"
                        value={searchUrl}
                        onChange={(e) => setSearchUrl(e.target.value)}
                    />
                </Col>

                <Col md={2}>
                    <Form.Select
                        value={filters.domainAuthority}
                        onChange={(e) => setFilters({ ...filters, domainAuthority: e.target.value })}
                    >
                        <option value="">Filter by Domain Authority</option>
                        {[...new Set(backlinks.map(b => b.domainAuthority))].sort((a, b) => a - b).map((da, i) => (
                            <option key={i} value={da}>{da}</option>
                        ))}
                    </Form.Select>
                </Col>

                <Col md={2}>
                    <Form.Select
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                        <option value="">Select status</option>
                        <option value="Verified">Verified</option>
                        <option value="Not Verified">Not Verified</option>
                        <option value="Working">Working</option>
                        <option value="Not Working">Not Working</option>
                    </Form.Select>
                </Col>

                <Col md={2}>
                    <Form.Control
                        placeholder="Backlink Type"
                        value={filters.backlinkType}
                        onChange={(e) => setFilters({ ...filters, backlinkType: e.target.value })}
                    />
                </Col>

                <Col md={2}>
                    <Form.Select
                        value={filters.niche}
                        onChange={(e) => setFilters({ ...filters, niche: e.target.value })}
                    >
                        <option value="">Select Niche</option>
                        <option value="Technology">Technology</option>
                        <option value="Health">Health</option>
                        <option value="Education">Education</option>
                        <option value="Finance">Finance</option>
                        <option value="Real Estate">Real Estate</option>
                    </Form.Select>
                </Col>

                <Col md={1}>
                    <Button onClick={fetchFilteredBacklinks} variant="primary" type="button">Filter</Button>
                </Col>
            </Row>

            <Row className="mb-3">
                <Col md={2}>
                    <Form.Select
                        value={itemsPerPage}
                        onChange={(e) => {
                            setItemsPerPage(parseInt(e.target.value));
                            setCurrentPage(1);
                        }}
                    >
                        <option value="5">Show 5</option>
                        <option value="10">Show 10</option>
                        <option value="20">Show 20</option>
                        <option value="50">Show 50</option>
                    </Form.Select>
                </Col>
            </Row>


            {filteredBacklinks.length > 0 && (
                <>
                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th>URL</th>
                                <th>Domain Authority</th>
                                <th>Spam Score</th>
                                <th>Backlink Type</th>
                                <th>Niche</th>
                                <th>Status</th>
                                <th>Created By</th>
                                <th>Notes</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentBacklinks.map(backlink => (
                                <tr key={backlink._id}>
                                    <td>{backlink.url}</td>
                                    <td>{backlink.domainAuthority}</td>
                                    <td>{backlink.spamScore}</td>
                                    <td>{backlink.backlinkType}</td>
                                    <td>{backlink.niche}</td>
                                    <td>{backlink.status}</td>
                                    <td>{backlink.createdBy}</td>
                                    <td>
                                        <span title={backlink.notes}>
                                            {backlink.notes?.length > 20 ? backlink.notes.slice(0, 20) + '...' : backlink.notes}
                                        </span>
                                    </td>

                                    <td>
                                        <Button
                                            variant="outline-secondary"
                                            size="sm"
                                            onClick={() => editBacklink(backlink)}
                                        >
                                            Edit
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                    {renderPagination()}
                </>
            )}

            {filteredBacklinks.length === 0 && (
                <Alert variant="info">{error || 'No backlinks match your filter.'}</Alert>
            )}
        </Container>
    );
};

export default BacklinkManager;
