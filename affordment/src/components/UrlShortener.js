import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
  Alert,
  IconButton,
  Chip,
  Divider,
  AppBar,
  Toolbar,
  Tabs,
  Tab
} from '@mui/material';
import {
  ContentCopy,
  Delete,
  Add,
  Link,
  Analytics,
  CheckCircle
} from '@mui/icons-material';
import axios from 'axios';

const UrlShortener = () => {
  const [urls, setUrls] = useState([
    { id: 1, originalUrl: '', validityPeriod: 30, preferredShortcode: '', shortenedUrl: '', expiryDate: null, clicks: 0 }
  ]);
  const [currentTab, setCurrentTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copied, setCopied] = useState(null);
  const [shortenedUrls, setShortenedUrls] = useState([]);
  const [accessToken, setAccessToken] = useState('');

  // API Configuration
  const API_CONFIG = {
    baseURL: 'http://20.244.56.144/evaluation-service',
    clientID: '9d0c14fc-decb-4095-8cd0-e1e110f82a82',
    clientSecret: 'HGWuMpbmbGDkpjHc',
    accessCode: 'NJMKDW',
    email: 'amruthahs83@gmail.com',
    name: 'amrutha hs',
    rollNo: 'r22ej005'
  };

  useEffect(() => {
    getAccessToken();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const getAccessToken = async () => {
    try {
      const response = await axios.post(`${API_CONFIG.baseURL}/auth/token`, {
        clientID: API_CONFIG.clientID,
        clientSecret: API_CONFIG.clientSecret
      });
      setAccessToken(response.data.access_token);
      logAction('Access token obtained successfully');
    } catch (error) {
      console.error('Error getting access token:', error);
      logAction('Failed to obtain access token: ' + error.message);
    }
  };

  const logAction = (message) => {
    const logID = generateLogID();
    axios.post(`${API_CONFIG.baseURL}/log`, {
      logID,
      message: `[${new Date().toISOString()}] ${message}`
    }, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    }).catch(err => console.error('Logging failed:', err));
  };

  const generateLogID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  const addUrlField = () => {
    if (urls.length < 5) {
      const newId = Math.max(...urls.map(u => u.id)) + 1;
      setUrls([...urls, {
        id: newId,
        originalUrl: '',
        validityPeriod: 30,
        preferredShortcode: '',
        shortenedUrl: '',
        expiryDate: null,
        clicks: 0
      }]);
      logAction(`Added URL field ${newId}. Total fields: ${urls.length + 1}`);
    }
  };

  const removeUrlField = (id) => {
    setUrls(urls.filter(url => url.id !== id));
    logAction(`Removed URL field ${id}`);
  };

  const updateUrl = (id, field, value) => {
    setUrls(urls.map(url => 
      url.id === id ? { ...url, [field]: value } : url
    ));
  };

  const validateUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const validateShortcode = (shortcode) => {
    if (!shortcode) return true;
    return /^[a-zA-Z0-9_-]{3,20}$/.test(shortcode);
  };

  const validateValidityPeriod = (period) => {
    const num = parseInt(period);
    return !isNaN(num) && num > 0 && num <= 525600; // Max 1 year in minutes
  };

  const shortenUrls = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    // Client-side validation
    const validUrls = urls.filter(url => url.originalUrl.trim());
    if (validUrls.length === 0) {
      setError('Please enter at least one URL to shorten');
      setLoading(false);
      return;
    }

    for (const url of validUrls) {
      if (!validateUrl(url.originalUrl)) {
        setError(`Invalid URL format: ${url.originalUrl}`);
        setLoading(false);
        return;
      }
      if (!validateShortcode(url.preferredShortcode)) {
        setError(`Invalid shortcode format: ${url.preferredShortcode}. Use 3-20 alphanumeric characters, hyphens, or underscores`);
        setLoading(false);
        return;
      }
      if (!validateValidityPeriod(url.validityPeriod)) {
        setError(`Invalid validity period: ${url.validityPeriod}. Must be between 1 and 525600 minutes`);
        setLoading(false);
        return;
      }
    }

    logAction(`Starting URL shortening process for ${validUrls.length} URLs`);

    try {
      const results = [];
      
      for (const url of validUrls) {
        // Create log entry for each URL
        logAction(`Processing URL: ${url.originalUrl}`);
        
        // Simulate API call for URL shortening
        const shortenedUrl = await simulateUrlShortening(url);
        const expiryDate = new Date(Date.now() + url.validityPeriod * 60000);
        
        const result = {
          id: url.id,
          originalUrl: url.originalUrl,
          shortenedUrl,
          expiryDate,
          validityPeriod: url.validityPeriod,
          preferredShortcode: url.preferredShortcode,
          clicks: 0,
          createdAt: new Date()
        };
        
        results.push(result);
        
        // Update the URL in state
        updateUrl(url.id, 'shortenedUrl', shortenedUrl);
        updateUrl(url.id, 'expiryDate', expiryDate);
      }

      setShortenedUrls(prev => [...results, ...prev]);
      setSuccess(`Successfully shortened ${results.length} URL(s)`);
      logAction(`Successfully shortened ${results.length} URLs`);
      
    } catch (error) {
      console.error('Error shortening URLs:', error);
      setError('Failed to shorten URLs. Please try again.');
      logAction(`URL shortening failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const simulateUrlShortening = async (url) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate short URL
    const shortCode = url.preferredShortcode || Math.random().toString(36).substring(2, 8);
    return `${API_CONFIG.baseURL}/s/${shortCode}`;
  };

  const copyToClipboard = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
      logAction(`Copied shortened URL to clipboard: ${text}`);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const clearAll = () => {
    setUrls([{ id: 1, originalUrl: '', validityPeriod: 30, preferredShortcode: '', shortenedUrl: '', expiryDate: null, clicks: 0 }]);
    setShortenedUrls([]);
    setError('');
    setSuccess('');
    logAction('Cleared all URLs and results');
  };

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <AppBar position="static" sx={{ mb: 3 }}>
        <Toolbar>
          <Link sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            URL Shortener - {API_CONFIG.name} ({API_CONFIG.rollNo})
          </Typography>
        </Toolbar>
      </AppBar>

      <Tabs value={currentTab} onChange={handleTabChange} sx={{ mb: 3 }}>
        <Tab label="URL Shortener" icon={<Link />} />
        <Tab label="Statistics" icon={<Analytics />} />
      </Tabs>

      {currentTab === 0 && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Typography variant="h4" gutterBottom>
            Shorten Your URLs
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Enter up to 5 URLs to shorten. Each URL can have a custom validity period and preferred shortcode.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          <Box sx={{ mb: 3 }}>
            {urls.map((url, index) => (
              <Card key={url.id} sx={{ mb: 2, p: 2 }}>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Original URL"
                        value={url.originalUrl}
                        onChange={(e) => updateUrl(url.id, 'originalUrl', e.target.value)}
                        placeholder="https://example.com"
                        error={url.originalUrl && !validateUrl(url.originalUrl)}
                        helperText={url.originalUrl && !validateUrl(url.originalUrl) ? 'Invalid URL format' : ''}
                      />
                    </Grid>
                    <Grid item xs={12} md={2}>
                      <TextField
                        fullWidth
                        label="Validity (minutes)"
                        type="number"
                        value={url.validityPeriod}
                        onChange={(e) => updateUrl(url.id, 'validityPeriod', e.target.value)}
                        inputProps={{ min: 1, max: 525600 }}
                        error={!validateValidityPeriod(url.validityPeriod)}
                        helperText={!validateValidityPeriod(url.validityPeriod) ? 'Invalid period' : ''}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Preferred Shortcode (optional)"
                        value={url.preferredShortcode}
                        onChange={(e) => updateUrl(url.id, 'preferredShortcode', e.target.value)}
                        placeholder="my-short-link"
                        error={url.preferredShortcode && !validateShortcode(url.preferredShortcode)}
                        helperText={url.preferredShortcode && !validateShortcode(url.preferredShortcode) ? 'Invalid format' : ''}
                      />
                    </Grid>
                    <Grid item xs={12} md={2}>
                      {url.shortenedUrl ? (
                        <Box>
                          <Typography variant="body2" color="success.main" sx={{ mb: 1 }}>
                            ✓ Shortened
                          </Typography>
                          <Chip 
                            label={new Date(url.expiryDate).toLocaleDateString()} 
                            size="small" 
                            color="primary" 
                          />
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Ready to shorten
                        </Typography>
                      )}
                    </Grid>
                    <Grid item xs={12} md={1}>
                      {urls.length > 1 && (
                        <IconButton 
                          onClick={() => removeUrlField(url.id)}
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      )}
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={addUrlField}
              disabled={urls.length >= 5}
            >
              Add URL Field ({urls.length}/5)
            </Button>
            <Button
              variant="contained"
              onClick={shortenUrls}
              disabled={loading || urls.every(url => !url.originalUrl.trim())}
            >
              {loading ? 'Shortening...' : 'Shorten URLs'}
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              onClick={clearAll}
            >
              Clear All
            </Button>
          </Box>

          {urls.some(url => url.shortenedUrl) && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Shortened URLs
              </Typography>
              {urls.filter(url => url.shortenedUrl).map((url) => (
                <Card key={url.id} sx={{ mb: 2 }}>
                  <CardContent>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="text.secondary">
                          Original: {url.originalUrl}
                        </Typography>
                        <Typography variant="h6" color="primary">
                          {url.shortenedUrl}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <Typography variant="body2">
                          Expires: {new Date(url.expiryDate).toLocaleString()}
                        </Typography>
                        <Typography variant="body2">
                          Validity: {url.validityPeriod} minutes
                        </Typography>
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <Button
                          startIcon={copied === url.id ? <CheckCircle /> : <ContentCopy />}
                          onClick={() => copyToClipboard(url.shortenedUrl, url.id)}
                          variant="outlined"
                          size="small"
                        >
                          {copied === url.id ? 'Copied!' : 'Copy'}
                        </Button>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </Paper>
      )}

      {currentTab === 1 && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Typography variant="h4" gutterBottom>
            URL Statistics
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            View all shortened URLs and their analytics
          </Typography>

          {shortenedUrls.length === 0 ? (
            <Alert severity="info">
              No shortened URLs yet. Create some URLs in the URL Shortener tab.
            </Alert>
          ) : (
            <Box>
              {shortenedUrls.map((url, index) => (
                <Card key={index} sx={{ mb: 2 }}>
                  <CardContent>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={8}>
                        <Typography variant="h6" color="primary">
                          {url.shortenedUrl}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Original: {url.originalUrl}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          <Chip 
                            label={`Created: ${url.createdAt.toLocaleString()}`} 
                            size="small" 
                            variant="outlined" 
                          />
                          <Chip 
                            label={`Expires: ${url.expiryDate.toLocaleString()}`} 
                            size="small" 
                            variant="outlined" 
                          />
                          <Chip 
                            label={`Clicks: ${url.clicks}`} 
                            size="small" 
                            color="primary" 
                          />
                          {url.preferredShortcode && (
                            <Chip 
                              label={`Custom: ${url.preferredShortcode}`} 
                              size="small" 
                              color="secondary" 
                            />
                          )}
                        </Box>
                      </Grid>
                      <Grid item xs={12} md={4} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                        <Button
                          startIcon={<ContentCopy />}
                          onClick={() => copyToClipboard(url.shortenedUrl, `stats-${index}`)}
                          variant="outlined"
                          size="small"
                        >
                          Copy
                        </Button>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </Paper>
      )}
    </Container>
  );
};

export default UrlShortener; 