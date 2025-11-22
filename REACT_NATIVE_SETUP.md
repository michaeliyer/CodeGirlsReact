# React Native Profile Component Setup

This document outlines the setup required for the React Native profile component with photo and document upload functionality.

## Required Dependencies

Install the following packages using npm or yarn:

```bash
npm install expo-image-picker expo-document-picker expo-location
# or
yarn add expo-image-picker expo-document-picker expo-location
```

## Features Implemented

### 1. Photo Upload
- Profile picture upload using camera or photo library
- Image cropping and quality optimization
- Preview of selected image

### 2. Document Upload
- Multiple document upload support
- Support for PDF and image files
- Document list with remove functionality

### 3. Complete Form Fields
- Basic Information (Name, Email, Username, Phone, Experience)
- Service Location (Address, Coordinates, Service Radius)
- Professional Information (Specialization, Bio)
- Pricing Information (Hourly Rate, Minimum Charge, Travel Fee, Insurance)
- Business Information (Business Name, License, Insurance Details)
- Working Hours & Availability (7-day schedule with time slots)

### 4. Location Services
- Get current location using device GPS
- Reverse geocoding to get address from coordinates
- Manual coordinate entry

### 5. Expandable Sections
- Collapsible sections for better UX
- Experience, Location, Business Info, and Availability sections

## Permissions Required

The app requires the following permissions:

### iOS (Info.plist)
```xml
<key>NSCameraUsageDescription</key>
<string>We need access to your camera to take profile photos</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>We need access to your photo library to select profile photos</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>We need your location to set your service area</string>
```

### Android (AndroidManifest.xml)
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

## API Integration

The component expects the backend API to handle:
- Profile data submission via PUT request to `/api/list/mechanics/:id`
- Multipart form data for file uploads
- Profile image and documents in the request body

### Example API Request Format

```javascript
FormData {
  profileImage: File,
  documents: File[],
  data: JSON.stringify(profileData)
}
```

## Usage

The component is ready to use with Expo Router. It automatically:
- Requests necessary permissions on mount
- Fetches existing profile data if in edit mode
- Handles form validation using Zod schema
- Submits data with file uploads using FormData

## Notes

- The component uses `react-hook-form` for form management
- Validation is handled by Zod schema
- File uploads are sent as multipart/form-data
- Location services require device permissions

