import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportAPI } from '../services/api';
import MapPicker from './MapPicker';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './ReportForm.css';

const ReportForm = ({ isSOS = false }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    incidentDate: '',
    witnesses: '',
    isAnonymous: !isAuthenticated,
  });

  const [location, setLocation] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detectedCrimeType, setDetectedCrimeType] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Debounce timer for description analysis
  useEffect(() => {
    if (formData.description.length >= 20) {
      setIsAnalyzing(true);
      const timer = setTimeout(() => {
        analyzeCrimeType(formData.description);
      }, 1000); // Wait 1 second after user stops typing

      return () => clearTimeout(timer);
    } else {
      setDetectedCrimeType('');
      setIsAnalyzing(false);
    }
  }, [formData.description]);

  // Simple client-side NLP detection (mirrors backend logic)
  const analyzeCrimeType = (description) => {
    const lowerDescription = description.toLowerCase();
    
    const crimeKeywords = {
      'Theft': ['steal', 'stolen', 'theft', 'shoplifting', 'pickpocket', 'larceny', 'stole'],
      'Assault': ['assault', 'attack', 'hit', 'punch', 'beat', 'violence', 'fight', 'attacked'],
      'Robbery': ['robbery', 'robbed', 'mugging', 'holdup', 'armed', 'gunpoint'],
      'Burglary': ['burglary', 'break-in', 'breaking', 'entered', 'burglar', 'broke in'],
      'Vandalism': ['vandalism', 'damage', 'graffiti', 'destroyed', 'vandalized', 'smashed'],
      'Drug-Related': ['drug', 'drugs', 'narcotics', 'cocaine', 'heroin', 'marijuana', 'meth', 'trafficking'],
      'Cyber Crime': ['hacking', 'phishing', 'cyber', 'online fraud', 'identity theft', 'scam', 'ransomware'],
      'Traffic Violation': ['speeding', 'reckless driving', 'hit and run', 'drunk driving', 'dui', 'traffic'],
      'Murder': ['murder', 'killed', 'homicide', 'dead', 'death', 'killing', 'shot dead'],
      'Fraud': ['fraud', 'scam', 'cheat', 'fraudulent', 'embezzlement', 'forgery'],
      'Kidnapping': ['kidnap', 'abduction', 'kidnapped', 'abducted', 'missing person'],
      'Domestic Violence': ['domestic', 'abuse', 'spouse', 'partner', 'family violence'],
    };

    let maxScore = 0;
    let detected = 'Other';

    for (const [crimeType, keywords] of Object.entries(crimeKeywords)) {
      let score = 0;
      keywords.forEach(keyword => {
        if (lowerDescription.includes(keyword)) {
          score += 10;
        }
      });
      
      if (score > maxScore && score >= 5) {
        maxScore = score;
        detected = crimeType;
      }
    }

    setDetectedCrimeType(detected);
    setIsAnalyzing(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length + files.length > 5) {
      toast.error('Maximum 5 files allowed');
      return;
    }
    setFiles(prev => [...prev, ...selectedFiles]);
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!location) {
      toast.error('Please select a location on the map');
      return;
    }

    if (!detectedCrimeType || detectedCrimeType === 'Other') {
      toast.warning('Please provide a more detailed description for better crime classification');
      return;
    }

    setLoading(true);

    try {
      const reportData = {
        ...formData,
        crimeType: detectedCrimeType, // Use the NLP-detected type
        location,
        isSOS,
      };

      const response = await reportAPI.create(reportData);
      const reportId = response.data.data._id;

      // Upload media files if any
      if (files.length > 0) {
        const formDataMedia = new FormData();
        files.forEach(file => {
          formDataMedia.append('media', file);
        });
        await reportAPI.uploadMedia(reportId, formDataMedia);
      }

      toast.success(
        isSOS 
          ? 'SOS Alert sent successfully!' 
          : `Report submitted successfully! Crime detected as: ${detectedCrimeType}`
      );
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-form-container">
      <h2>{isSOS ? '🚨 SOS Emergency Report' : '📝 Submit Crime Report'}</h2>
      
      <form onSubmit={handleSubmit} className="report-form">
        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            maxLength="200"
            placeholder="Brief title of the incident"
          />
        </div>

        <div className="form-group">
          <label>Description * (Minimum 20 characters)</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            minLength="20"
            rows="6"
            placeholder="Provide detailed description of the crime. Our AI will automatically classify the crime type based on your description..."
          />
          <small className="description-hint">
            {formData.description.length}/20 characters minimum
          </small>
        </div>

        {/* AI Crime Detection Display */}
        {formData.description.length >= 20 && (
          <div className="crime-detection-box">
            <div className="detection-header">
              <span className="ai-badge">🤖 AI Detection</span>
              {isAnalyzing && <span className="analyzing">Analyzing...</span>}
            </div>
            {detectedCrimeType && !isAnalyzing && (
              <div className="detected-crime">
                <strong>Detected Crime Type:</strong> 
                <span className={`crime-badge ${detectedCrimeType.toLowerCase().replace(/\s+/g, '-')}`}>
                  {detectedCrimeType}
                </span>
                <p className="detection-info">
                  ℹ️ This classification was automatically determined using NLP analysis of your description.
                </p>
              </div>
            )}
            {!detectedCrimeType && !isAnalyzing && (
              <div className="no-detection">
                <p>⚠️ Unable to detect crime type. Please provide more specific details in your description.</p>
              </div>
            )}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label>Incident Date & Time *</label>
            <input
              type="datetime-local"
              name="incidentDate"
              value={formData.incidentDate}
              onChange={handleChange}
              required
              max={new Date().toISOString().slice(0, 16)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Witnesses (Optional)</label>
          <textarea
            name="witnesses"
            value={formData.witnesses}
            onChange={handleChange}
            rows="3"
            placeholder="Any witness information"
          />
        </div>

        <div className="form-group">
          <label>Location *</label>
          <MapPicker onLocationSelect={setLocation} />
          {location && (
            <p className="location-info">
              <strong>Selected:</strong> {location.address}
            </p>
          )}
        </div>

        <div className="form-group">
          <label>Upload Evidence (Max 5 files)</label>
          <input
            type="file"
            onChange={handleFileChange}
            multiple
            accept="image/*,video/*"
          />
          <small>Supported: Images (JPG, PNG) and Videos (MP4, MOV)</small>
          
          {files.length > 0 && (
            <div className="files-preview">
              {files.map((file, index) => (
                <div key={index} className="file-item">
                  <span>{file.name}</span>
                  <button type="button" onClick={() => removeFile(index)}>×</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {isAuthenticated && (
          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="isAnonymous"
                checked={formData.isAnonymous}
                onChange={handleChange}
              />
              Submit anonymously
            </label>
          </div>
        )}

        <div className="form-actions">
          <button type="button" onClick={() => navigate(-1)} className="btn-cancel">
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={loading || !detectedCrimeType || detectedCrimeType === 'Other'} 
            className="btn-submit"
          >
            {loading ? 'Submitting...' : isSOS ? 'Send SOS Alert' : 'Submit Report'}
          </button>
        </div>

        {(!detectedCrimeType || detectedCrimeType === 'Other') && formData.description.length >= 20 && (
          <p className="validation-warning">
            ⚠️ Please provide more details in the description for accurate crime classification
          </p>
        )}
      </form>
    </div>
  );
};

export default ReportForm;