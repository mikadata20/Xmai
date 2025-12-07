import { useState } from 'react';
import './CSVImport.css';

const CSVImport = ({ onImport, onClose }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState([]);
    const [mapping, setMapping] = useState({
        email: 'email',
        first_name: 'first_name',
        last_name: 'last_name',
        position: 'position'
    });
    const [errors, setErrors] = useState([]);
    const [importing, setImporting] = useState(false);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type === 'text/csv') {
            setFile(selectedFile);
            parseCSV(selectedFile);
        } else {
            alert('Please select a valid CSV file');
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && droppedFile.type === 'text/csv') {
            setFile(droppedFile);
            parseCSV(droppedFile);
        } else {
            alert('Please drop a valid CSV file');
        }
    };

    const parseCSV = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target.result;
            const lines = text.split('\n').filter(line => line.trim());

            if (lines.length === 0) {
                alert('CSV file is empty');
                return;
            }

            const headers = lines[0].split(',').map(h => h.trim());
            const rows = lines.slice(1, 6).map(line => {
                const values = line.split(',').map(v => v.trim());
                return headers.reduce((obj, header, index) => {
                    obj[header] = values[index] || '';
                    return obj;
                }, {});
            });

            setPreview({ headers, rows, total: lines.length - 1 });
        };
        reader.readAsText(file);
    };

    const validateEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const handleImport = async () => {
        if (!file || !preview) return;

        setImporting(true);
        setErrors([]);

        const reader = new FileReader();
        reader.onload = async (e) => {
            const text = e.target.result;
            const lines = text.split('\n').filter(line => line.trim());
            const headers = lines[0].split(',').map(h => h.trim());

            const targets = [];
            const validationErrors = [];

            lines.slice(1).forEach((line, index) => {
                const values = line.split(',').map(v => v.trim());
                const row = headers.reduce((obj, header, i) => {
                    obj[header] = values[i] || '';
                    return obj;
                }, {});

                const email = row[mapping.email];
                const firstName = row[mapping.first_name];
                const lastName = row[mapping.last_name];
                const position = row[mapping.position];

                // Validate
                if (!email) {
                    validationErrors.push(`Row ${index + 2}: Email is required`);
                } else if (!validateEmail(email)) {
                    validationErrors.push(`Row ${index + 2}: Invalid email format - ${email}`);
                } else if (!firstName || !lastName) {
                    validationErrors.push(`Row ${index + 2}: First name and last name are required`);
                } else {
                    targets.push({
                        email,
                        first_name: firstName,
                        last_name: lastName,
                        position: position || ''
                    });
                }
            });

            if (validationErrors.length > 0) {
                setErrors(validationErrors);
                setImporting(false);
                return;
            }

            // Call onImport callback
            await onImport(targets);
            setImporting(false);
        };

        reader.readAsText(file);
    };

    return (
        <div className="csv-import">
            <h3>Import Targets from CSV</h3>

            {!file ? (
                <div
                    className="drop-zone"
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                >
                    <div className="drop-zone-icon">📁</div>
                    <p>Drag & drop your CSV file here</p>
                    <p className="drop-zone-or">or</p>
                    <label className="btn btn-primary">
                        Choose File
                        <input
                            type="file"
                            accept=".csv"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                    </label>
                    <p className="drop-zone-hint">
                        CSV format: email, first_name, last_name, position
                    </p>
                </div>
            ) : (
                <div>
                    <div className="file-info">
                        <div className="file-icon">📄</div>
                        <div>
                            <div className="file-name">{file.name}</div>
                            <div className="file-size">{(file.size / 1024).toFixed(2)} KB • {preview.total} rows</div>
                        </div>
                        <button className="btn btn-sm btn-ghost" onClick={() => { setFile(null); setPreview([]); setErrors([]); }}>
                            ✕
                        </button>
                    </div>

                    {preview.rows && (
                        <div>
                            <h4>Column Mapping</h4>
                            <div className="mapping-grid">
                                <div className="mapping-item">
                                    <label>Email Column:</label>
                                    <select
                                        className="input"
                                        value={mapping.email}
                                        onChange={(e) => setMapping({ ...mapping, email: e.target.value })}
                                    >
                                        {preview.headers.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                </div>
                                <div className="mapping-item">
                                    <label>First Name Column:</label>
                                    <select
                                        className="input"
                                        value={mapping.first_name}
                                        onChange={(e) => setMapping({ ...mapping, first_name: e.target.value })}
                                    >
                                        {preview.headers.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                </div>
                                <div className="mapping-item">
                                    <label>Last Name Column:</label>
                                    <select
                                        className="input"
                                        value={mapping.last_name}
                                        onChange={(e) => setMapping({ ...mapping, last_name: e.target.value })}
                                    >
                                        {preview.headers.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                </div>
                                <div className="mapping-item">
                                    <label>Position Column:</label>
                                    <select
                                        className="input"
                                        value={mapping.position}
                                        onChange={(e) => setMapping({ ...mapping, position: e.target.value })}
                                    >
                                        {preview.headers.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                </div>
                            </div>

                            <h4>Preview (First 5 rows)</h4>
                            <div className="preview-table">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Email</th>
                                            <th>First Name</th>
                                            <th>Last Name</th>
                                            <th>Position</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {preview.rows.map((row, index) => (
                                            <tr key={index}>
                                                <td>{row[mapping.email]}</td>
                                                <td>{row[mapping.first_name]}</td>
                                                <td>{row[mapping.last_name]}</td>
                                                <td>{row[mapping.position]}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {errors.length > 0 && (
                                <div className="error-list">
                                    <h4>⚠️ Validation Errors ({errors.length})</h4>
                                    <ul>
                                        {errors.slice(0, 10).map((error, index) => (
                                            <li key={index}>{error}</li>
                                        ))}
                                        {errors.length > 10 && <li>... and {errors.length - 10} more errors</li>}
                                    </ul>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-lg)' }}>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleImport}
                                    disabled={importing}
                                    style={{ flex: 1 }}
                                >
                                    {importing ? '⏳ Importing...' : `📥 Import ${preview.total} Targets`}
                                </button>
                                <button className="btn btn-ghost" onClick={onClose}>
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CSVImport;
