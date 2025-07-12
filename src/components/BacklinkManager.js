import React, { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Form, Button, Row, Col, Alert, Table, Pagination } from 'react-bootstrap';
import { FaPlus, FaMinus } from 'react-icons/fa';
import Select, { components } from 'react-select';
import BacklinkForm from '../components/BacklinkForm';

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
        status: [],
        backlinkType: [],
        niche: [],
        domainAuthorityRange: []
    });

    const [filteredBacklinks, setFilteredBacklinks] = useState([]);
    const [filterApplied, setFilterApplied] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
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
            setSuccess(res.data.message);
            setFile(null);
            fileInputRef.current.value = null;
            fetchBacklinks();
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
            if (Array.isArray(filters.status) && filters.status.length) {
                params.status = filters.status.join(',');
            }
            if (Array.isArray(filters.backlinkType) && filters.backlinkType.length) {
                params.backlinkType = filters.backlinkType.join(',');
            }
            if (Array.isArray(filters.niche) && filters.niche.length) {
                params.niche = filters.niche.join(',');
            }
            if (Array.isArray(filters.domainAuthorityRange) && filters.domainAuthorityRange.length) {
                params.daRanges = filters.domainAuthorityRange.join(',');
            }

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
            setFilters({
                status: [],
                backlinkType: [],
                niche: [],
                domainAuthorityRange: []
            });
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

    const statusOptions = [
        { value: 'Verified', label: 'Verified' },
        { value: 'Not Verified', label: 'Not Verified' },
        { value: 'Working', label: 'Working' },
        { value: 'Not Working', label: 'Not Working' }
    ];

    const backlinkTypeOptions = [
        { value: 'Profile Sites', label: 'Profile Sites' },
        { value: 'Directory', label: 'Directory' },
        { value: 'Social Bookmarking', label: 'Social Bookmarking' },
        { value: 'Business listing', label: 'Business listing' }
    ];

    const nicheOptions = [
        { value: 'Technology', label: 'Technology' },
        { value: 'Health', label: 'Health' },
        { value: 'Education', label: 'Education' },
        { value: 'Finance', label: 'Finance' },
        { value: 'Real Estate', label: 'Real Estate' }
    ];

    const domainAuthorityRanges = Array.from({ length: 20 }, (_, i) => {
        const min = i * 5;
        const max = min + 5;
        return { value: `${min}-${max}`, label: `${min}-${max}` };
    });

    const CheckboxOption = (props) => {
        return (
            <components.Option {...props}>
                <input
                    type="checkbox"
                    checked={props.isSelected}
                    onChange={() => {}}
                    style={{ marginRight: 10 }}
                />
                <label>{props.label}</label>
            </components.Option>
        );
    };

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
            </Button>

            {showForm && (
                <BacklinkForm
                    editingBacklink={editingBacklink}
                    setEditingBacklink={setEditingBacklink}
                    newBacklink={newBacklink}
                    setNewBacklink={setNewBacklink}
                    onSubmit={editingBacklink ? updateBacklink : addBacklink}
                />
            )}

            {success && <div className="alert alert-success">{success}</div>}

            <Form onSubmit={handleFileUpload} className="mb-3">
                <Form.Group controlId="formFile">
                    <Form.Control type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={(e) => setFile(e.target.files[0])} />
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

                <Col md={3}>
                    <Select
                        isMulti
                        closeMenuOnSelect={false}
                        hideSelectedOptions={false}
                        components={{ Option: CheckboxOption }}
                        options={domainAuthorityRanges}
                        placeholder="Select DA Range(s)"
                        value={domainAuthorityRanges.filter(o => Array.isArray(filters.domainAuthorityRange) && filters.domainAuthorityRange.includes(o.value))}
                        onChange={(selected) =>
                            setFilters({ ...filters, domainAuthorityRange: selected.map(o => o.value) })
                        }
                    />
                </Col>

                <Col md={3}>
                    <Select
                        isMulti
                        closeMenuOnSelect={false}
                        hideSelectedOptions={false}
                        components={{ Option: CheckboxOption }}
                        options={statusOptions}
                        placeholder="Select Status"
                        value={statusOptions.filter(o => Array.isArray(filters.status) && filters.status.includes(o.value))}
                        onChange={(selected) =>
                            setFilters({ ...filters, status: selected.map(o => o.value) })
                        }
                    />
                </Col>

                <Col md={3}>
                    <Select
                        isMulti
                        closeMenuOnSelect={false}
                        hideSelectedOptions={false}
                        components={{ Option: CheckboxOption }}
                        options={backlinkTypeOptions}
                        placeholder="Select Backlink Type"
                        value={backlinkTypeOptions.filter(o => Array.isArray(filters.backlinkType) && filters.backlinkType.includes(o.value))}
                        onChange={(selected) =>
                            setFilters({ ...filters, backlinkType: selected.map(o => o.value) })
                        }
                    />
                </Col>

                <Col md={3}>
                    <Select
                        isMulti
                        closeMenuOnSelect={false}
                        hideSelectedOptions={false}
                        components={{ Option: CheckboxOption }}
                        options={nicheOptions}
                        placeholder="Select Niche"
                        value={nicheOptions.filter(o => Array.isArray(filters.niche) && filters.niche.includes(o.value))}
                        onChange={(selected) =>
                            setFilters({ ...filters, niche: selected.map(o => o.value) })
                        }
                    />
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
