// frontend/src/pages/CreateAdmin.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import API_BASE_URL from '../config';

const CreateAdmin = () => {
    const { user } = useAuth();
    const [admins, setAdmins] = useState([]);
    const [adminData, setAdminData] = useState({ name: '', email: '', password: '' });
    const [adminMsg, setAdminMsg] = useState('');
    const [editingId, setEditingId] = useState(null);

    const fetchAdmins = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await axios.get(`${API_BASE_URL}/api/auth/admins`, config);
            setAdmins(response.data);
        } catch (err) {
            console.error("Failed to fetch admins");
        }
    };

    useEffect(() => {
        fetchAdmins();
    }, []);

    const handleAdminChange = (e) => {
        setAdminData({ ...adminData, [e.target.name]: e.target.value });
    };

    const handleAdminSubmit = async (e) => {
        e.preventDefault();
        setAdminMsg('');
        
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            
            if (editingId) {
                const response = await axios.put(`${API_BASE_URL}/api/auth/admins/${editingId}`, adminData, config);
                setAdminMsg(response.data.message || 'Admin updated successfully.');
                setEditingId(null);
            } else {
                const response = await axios.post(`${API_BASE_URL}/api/auth/create-admin`, adminData, config);
                setAdminMsg(response.data.message || 'Admin created successfully.');
            }
            
            setAdminData({ name: '', email: '', password: '' });
            fetchAdmins();
        } catch (err) {
            setAdminMsg(err.response?.data?.message || 'Failed to process request.');
        }
    };

    const handleEdit = (admin) => {
        setEditingId(admin._id);
        setAdminData({ name: admin.name, email: admin.email, password: '' }); // Don't show password
        window.scrollTo(0, 0);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this admin?')) {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const response = await axios.delete(`${API_BASE_URL}/api/auth/admins/${id}`, config);
                setAdminMsg(response.data.message || 'Admin deleted.');
                fetchAdmins();
            } catch (err) {
                setAdminMsg(err.response?.data?.message || 'Failed to delete admin.');
            }
        }
    };

    if (!user || user.role !== 'admin') return <Navigate to="/" />;

    return (
        <div className="container mt-5 mb-5 fade-in">
            <div className="row justify-content-center">
                <div className="col-md-8 col-lg-6">
                    <div className="card shadow-lg border-0 rounded-4 overflow-hidden mb-5">
                        <div className={`card-header text-white py-3 text-center ${editingId ? 'bg-primary' : 'bg-danger'}`}>
                            <h4 className="mb-0 fw-bold">
                                {editingId ? '✏️ Edit Admin Account' : '🛡️ Generate Admin Account'}
                            </h4>
                            <small>{editingId ? 'Update permissions for this user' : 'Provide full access to a new user'}</small>
                        </div>
                        <div className="card-body p-4 bg-body-tertiary">
                            {adminMsg && (
                                <div className={`alert ${adminMsg.includes('successfully') || adminMsg.includes('deleted') ? 'alert-success' : 'alert-danger'} shadow-sm rounded-3 py-2 fw-medium`}>
                                    {adminMsg}
                                </div>
                            )}
                            <form onSubmit={handleAdminSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-bold text-muted small text-uppercase">Full Name</label>
                                    <input type="text" name="name" className="form-control form-control-lg shadow-sm" placeholder="e.g. John Doe" value={adminData.name} onChange={handleAdminChange} required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-bold text-muted small text-uppercase">Email Address</label>
                                    <input type="email" name="email" className="form-control form-control-lg shadow-sm" placeholder="admin@domain.com" value={adminData.email} onChange={handleAdminChange} required />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label fw-bold text-muted small text-uppercase">
                                        {editingId ? 'New Password (leave blank to keep current)' : 'Secure Password'}
                                    </label>
                                    <input type="password" name="password" className="form-control form-control-lg shadow-sm" placeholder={editingId ? '••••••••' : 'Enter secure password'} value={adminData.password} onChange={handleAdminChange} required={!editingId} />
                                </div>
                                <div className="d-flex gap-2">
                                    <button type="submit" className={`btn btn-lg w-100 fw-bold shadow ${editingId ? 'btn-primary' : 'btn-danger'}`}>
                                        {editingId ? 'Update Administrator' : 'Create Administrator'}
                                    </button>
                                    {editingId && (
                                        <button type="button" className="btn btn-secondary btn-lg" onClick={() => { setEditingId(null); setAdminData({ name: '', email: '', password: '' }); }}>
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row justify-content-center">
                <div className="col-lg-10">
                    <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
                        <div className="card-header bg-dark text-white py-3">
                            <h5 className="mb-0 fw-bold">👥 Current Administrators</h5>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th className="px-4 py-3">Name</th>
                                        <th className="py-3">Email</th>
                                        <th className="py-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {admins.map((admin) => (
                                        <tr key={admin._id}>
                                            <td className="px-4 fw-bold">{admin.name} {admin._id === user.id && <span className="badge bg-info ms-2">You</span>}</td>
                                            <td>{admin.email}</td>
                                            <td className="text-center p-3">
                                                <div className="btn-group shadow-sm">
                                                    <button className="btn btn-sm btn-outline-primary fw-bold" onClick={() => handleEdit(admin)}>Edit</button>
                                                    <button 
                                                        className="btn btn-sm btn-outline-danger fw-bold" 
                                                        onClick={() => handleDelete(admin._id)}
                                                        disabled={admin._id === user.id}
                                                        title={admin._id === user.id ? "You cannot delete yourself" : ""}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {admins.length === 0 && (
                                        <tr><td colSpan="3" className="text-center py-4 text-muted">No other admins found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateAdmin;
