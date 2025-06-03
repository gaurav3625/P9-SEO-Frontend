import React, { useState, useEffect } from 'react';
import axios from 'axios';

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

    // Fetch backlinks when component mounts
    useEffect(() => {
        fetchBacklinks();
    }, []);

    // Fetch all backlinks
    const fetchBacklinks = async () => {
        try {
            const response = await axios.get(API_URL);
            setBacklinks(response.data);
            console.log(response.data);
        } catch (error) {
            console.error("Error fetching backlinks", error);
        }
    };

    // Handle form input changes
    const handleInputChange = (e) => {
        setNewBacklink({ ...newBacklink, [e.target.name]: e.target.value });
    };

    // Add a new backlink
    const [error, setError] = useState('');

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
        } catch (error) {
            if (error.response?.data?.message) {
                setError(error.response.data.message);
            } else {
                setError('Error adding backlink');
            }
    }
};


    // Edit a backlink
    const editBacklink = (backlink) => {
        setEditingBacklink(backlink);
    };

    // Update a backlink
    const updateBacklink = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`${API_URL}/${editingBacklink._id}`, editingBacklink);
            fetchBacklinks();
            setEditingBacklink(null);
        } catch (error) {
            console.error("Error updating backlink", error);
        }
    };

    // Delete a backlink
    const deleteBacklink = async (id) => {
        try {
            await axios.delete(`${API_URL}/${id}`);
            fetchBacklinks();
        } catch (error) {
            console.error("Error deleting backlink", error);
        }
    };

    return (
        <div>
            <h1>SEO Backlinks Manager</h1>

            <form onSubmit={editingBacklink ? updateBacklink : addBacklink}>
                <input
                    type="text"
                    name="url"
                    value={editingBacklink ? editingBacklink.url : newBacklink.url}
                    onChange={editingBacklink ? (e) => setEditingBacklink({ ...editingBacklink, url: e.target.value }) : handleInputChange}
                    placeholder="URL"
                    required
                />
                <input
                    type="number"
                    name="domainAuthority"
                    value={editingBacklink ? editingBacklink.domainAuthority : newBacklink.domainAuthority}
                    onChange={editingBacklink ? (e) => setEditingBacklink({ ...editingBacklink, domainAuthority: e.target.value }) : handleInputChange}
                    placeholder="Domain Authority"
                    required
                />
                <input
                    type="number"
                    name="spamScore"
                    value={editingBacklink ? editingBacklink.spamScore : newBacklink.spamScore}
                    onChange={editingBacklink ? (e) => setEditingBacklink({ ...editingBacklink, spamScore: e.target.value }) : handleInputChange}
                    placeholder="Spam Score"
                    required
                />
                <input
                    type="text"
                    name="backlinkType"
                    value={editingBacklink ? editingBacklink.backlinkType : newBacklink.backlinkType}
                    onChange={editingBacklink ? (e) => setEditingBacklink({ ...editingBacklink, backlinkType: e.target.value }) : handleInputChange}
                    placeholder="Backlink Type (e.g., DoFollow, NoFollow)"
                    required
                />
                <input
                    type="text"
                    name="niche"
                    value={editingBacklink ? editingBacklink.niche : newBacklink.niche}
                    onChange={editingBacklink ? (e) => setEditingBacklink({ ...editingBacklink, niche: e.target.value }) : handleInputChange}
                    placeholder="Industry/Niche"
                    required
                />
                <input
                    type="text"
                    name="status"
                    value={editingBacklink ? editingBacklink.status : newBacklink.status}
                    onChange={editingBacklink ? (e) => setEditingBacklink({ ...editingBacklink, status: e.target.value }) : handleInputChange}
                    placeholder="Status (Verified, Not Verified, etc.)"
                    required
                />
                <input
                    type="text"
                    name="createdBy"
                    value={editingBacklink ? editingBacklink.createdBy : newBacklink.createdBy}
                    onChange={editingBacklink ? (e) => setEditingBacklink({ ...editingBacklink, createdBy: e.target.value }) : handleInputChange}
                    placeholder="Created By"
                    required
                />
                <input
                    type="text"
                    name="notes"
                    value={editingBacklink ? editingBacklink.notes : newBacklink.notes}
                    onChange={editingBacklink ? (e) => setEditingBacklink({ ...editingBacklink, notes: e.target.value }) : handleInputChange}
                    placeholder="Notes/Comments"
                />

                <button type="submit">{editingBacklink ? "Update Backlink" : "Add Backlink"}</button>
            </form>
            {error && <p style={{ color: 'red' }}>{error}</p>}


            <ul>
                {backlinks.map((backlink) => (
                    <li key={backlink._id}>
                        <p>
                            <strong>URL:</strong> {backlink.url} <br />
                            <strong>Domain Authority:</strong> {backlink.domainAuthority} <br />
                            <strong>Spam Score:</strong> {backlink.spamScore} <br />
                            <strong>Backlink Type:</strong> {backlink.backlinkType} <br />
                            <strong>Niche:</strong> {backlink.niche} <br />
                            <strong>Status:</strong> {backlink.status} <br />
                            <strong>Created By:</strong> {backlink.createdBy} <br />
                            <strong>Notes:</strong> {backlink.notes} <br />

                            <button onClick={() => editBacklink(backlink)}>Edit</button>
                            <button onClick={() => deleteBacklink(backlink._id)}>Delete</button>
                        </p>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default BacklinkManager;
