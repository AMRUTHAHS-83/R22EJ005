# URL Shortener Web Application

A React-based URL shortener application built for the Campus Hiring Evaluation - Frontend.

## Features

### URL Shortener Page
- **Concurrent URL Processing**: Shorten up to 5 URLs simultaneously
- **Input Fields**: 
  - Original long URL (required)
  - Validity period in minutes (optional, defaults to 30 minutes)
  - Preferred shortcode (optional, 3-20 alphanumeric characters)
- **Client-Side Validation**: Validates all inputs before API calls
- **Real-time Feedback**: Shows validation errors and success messages
- **Copy to Clipboard**: One-click copying of shortened URLs

### URL Shortener Statistics Page
- **Comprehensive Analytics**: View all shortened URLs with detailed information
- **Display Information**:
  - Shortened URL and original URL
  - Creation and expiry dates
  - Click count (simulated)
  - Custom shortcodes (if provided)
- **Session Management**: Maintains URL history during the session

## Technical Implementation

### Technology Stack
- **Frontend Framework**: React 19.1.1
- **UI Library**: Material UI (as required)
- **HTTP Client**: Axios
- **Styling**: Material UI components only (no custom CSS)

### API Integration
- **Base URL**: `http://20.244.56.144/evaluation-service`
- **Authentication**: Bearer token-based
- **Logging**: Extensive use of logging middleware for all actions
- **Endpoints**:
  - `/auth/token` - Authentication
  - `/log` - Logging actions

### Key Features
- **Extensive Logging**: All user actions are logged using the provided middleware
- **Error Handling**: Robust client-side validation and error messages
- **Responsive Design**: Works on all device sizes
- **Accessibility**: Proper focus management and keyboard navigation

## Running the Application

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm start
   ```

3. **Access Application**:
   - URL: `http://localhost:3000` (as required)
   - The application will automatically open in your default browser

## User Information
- **Name**: amrutha hs
- **Roll No**: r22ej005
- **Email**: amruthahs83@gmail.com
- **Access Code**: NJMKDW

## Validation Rules

### URL Validation
- Must be a valid URL format
- Supports HTTP and HTTPS protocols

### Shortcode Validation
- Optional field
- 3-20 characters long
- Alphanumeric characters, hyphens, and underscores only

### Validity Period Validation
- Integer value representing minutes
- Range: 1 to 525,600 minutes (1 year maximum)
- Default: 30 minutes if not specified

## Project Structure
```
src/
├── components/
│   └── UrlShortener.js    # Main URL shortener component
├── App.js                 # Main application component
├── App.css               # Minimal base styles
└── index.js              # Application entry point
```

## Compliance with Requirements

✅ **Material UI Only**: No custom CSS or other styling libraries used
✅ **localhost:3000**: Application runs exclusively on the required port
✅ **5 Concurrent URLs**: Supports shortening up to 5 URLs simultaneously
✅ **Client-Side Validation**: All inputs validated before API calls
✅ **Extensive Logging**: Uses logging middleware for all actions
✅ **Statistics Page**: Comprehensive analytics display
✅ **Error Handling**: Robust validation and user-friendly error messages
✅ **User Experience**: Clean, uncluttered interface highlighting key elements
