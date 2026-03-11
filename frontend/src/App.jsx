import { useState, useEffect } from 'react';
import { Search, Globe2, X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/api/countries';

function App() {
    const [countries, setCountries] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCountry, setSelectedCountry] = useState(null);

    useEffect(() => {
        fetchCountries();
    }, []);

    const fetchCountries = async (query = '') => {
        try {
            setLoading(true);
            setError(null);
            const url = query
                ? `${API_BASE_URL}/search?query=${encodeURIComponent(query)}`
                : API_BASE_URL;

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error('Failed to fetch countries');
            }

            const data = await response.json();
            setCountries(data);
        } catch (err) {
            setError(err.message);
            setCountries([]);
        } finally {
            setLoading(false);
        }
    };

    // Debounced search effect
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCountries(searchQuery);
        }, 300); // 300ms debounce

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const handleRowClick = (country) => {
        setSelectedCountry(country);
    };

    const closeModal = () => {
        setSelectedCountry(null);
    };

    return (
        <div className="app-container">
            <header>
                <h1><Globe2 size={36} className="inline mr-2 text-primary" /> Country Explorer</h1>
                <p className="subtitle">Discover statistics and details from around the globe</p>
            </header>

            <div className="search-container">
                <Search className="search-icon" size={20} />
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search by name, capital, or region..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                />
            </div>

            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading countries...</p>
                </div>
            ) : error ? (
                <div className="loading" style={{ color: '#ef4444' }}>
                    <p>Error: {error}</p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Flag</th>
                                <th>Name</th>
                                <th>Capital</th>
                                <th>Region</th>
                                <th>Population</th>
                            </tr>
                        </thead>
                        <tbody>
                            {countries.length > 0 ? (
                                countries.map((country, index) => (
                                    <tr key={`${country.name}-${index}`} onClick={() => handleRowClick(country)}>
                                        <td>
                                            {country.flag ? (
                                                <img src={country.flag} alt={`Flag of ${country.name}`} className="flag-img" loading="lazy" />
                                            ) : (
                                                <div className="flag-img bg-surface flex items-center justify-center text-sm text-text-muted">N/A</div>
                                            )}
                                        </td>
                                        <td className="font-medium text-text">{country.name}</td>
                                        <td>{country.capital}</td>
                                        <td>{country.region}</td>
                                        <td>{country.population.toLocaleString()}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center py-8 text-text-muted">
                                        No countries found matching your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {selectedCountry && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <button className="modal-close" onClick={closeModal} aria-label="Close modal">
                            <X size={24} />
                        </button>
                        <div className="modal-header">
                            {selectedCountry.flag && (
                                <img src={selectedCountry.flag} alt={`Flag of ${selectedCountry.name}`} className="modal-flag" />
                            )}
                            <h2 className="modal-title">{selectedCountry.name}</h2>
                            <p className="text-text-muted">{selectedCountry.region}</p>
                        </div>

                        <div className="modal-details">
                            <div className="detail-row">
                                <span className="detail-label">Capital</span>
                                <span className="detail-value">{selectedCountry.capital}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Region</span>
                                <span className="detail-value">{selectedCountry.region}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Population</span>
                                <span className="detail-value">{selectedCountry.population.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
