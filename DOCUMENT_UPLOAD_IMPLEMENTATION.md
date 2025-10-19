# Document Upload Implementation - Consultation Form

## Overview
Successfully implemented document upload functionality for consultations with a two-phase approach:
1. Users select documents during consultation creation
2. Documents are uploaded to S3 after the consultation is saved

## Architecture

### Frontend S3 Direct Upload
- Frontend uploads files directly to AWS S3 (not through backend)
- After S3 upload, metadata is saved to backend
- Uses AWS SDK v3 for browser-based uploads

### Two-Phase Upload Flow
```
1. User creates consultation form
2. User selects documents in "Documents" tab
3. Files stored in React Context (PendingDocumentsContext)
4. User clicks "Save Consultation"
5. Consultation created → Backend returns consultation ID
6. Files uploaded to S3 with consultationId
7. Document metadata saved to backend
8. Success messages shown, pending files cleared
```

## Key Components

### 1. PendingDocumentsContext
**File**: `src/modules/consultation/context/PendingDocumentsContext.tsx`

Manages pending files across components:
- Stores File objects with metadata (type, category, description, sensitive flag)
- Provides add/remove/clear functions
- Creates preview URLs for images/PDFs
- Context ensures files persist across tab changes

**Interface**:
```typescript
interface PendingDocument {
  file: File;
  uid: string;
  previewUrl?: string;
  documentType: DocumentType;
  documentCategory?: string;
  description?: string;
  isSensitive: boolean;
}
```

### 2. DocumentsSection Component
**File**: `src/modules/consultation/components/DocumentsSection.tsx`

**For NEW consultations**:
- Shows document metadata inputs (type, category, description, sensitive)
- Drag & drop file selector (Ant Design Dragger)
- File preview list with remove option
- Stores files in PendingDocumentsContext
- Info alert about upload guidelines

**For EXISTING consultations**:
- Shows DocumentList component with existing documents
- Info alert directing to patient profile for new uploads

### 3. ConsultationForm Component
**File**: `src/modules/consultation/components/ConsultationForm.tsx`

**Structure**:
- Wrapper component provides PendingDocumentsProvider
- Inner component (ConsultationFormInner) uses the context
- Handles consultation creation and document upload

**Upload Logic**:
```typescript
const uploadPendingFiles = useCallback(async () => {
  // 1. Check if files exist and consultation is saved
  if (!hasFiles || !consultationId) return;

  // 2. Show loading message
  message.loading({ content: `Uploading ${pendingFiles.length} documents...` });

  // 3. Upload each file sequentially
  for (const pendingFile of pendingFiles) {
    await uploadDocument.mutateAsync({
      file: pendingFile.file,
      documentType: pendingFile.documentType,
      documentCategory: pendingFile.documentCategory,
      description: pendingFile.description,
      isSensitive: pendingFile.isSensitive,
    });
  }

  // 4. Show success/failure messages
  // 5. Clear pending files from context
  clearFiles();
}, [hasFiles, pendingFiles, consultationId, uploadDocument, clearFiles]);
```

### 4. S3 Upload Utility
**File**: `src/utils/s3Client.ts`

**Functions**:
- `uploadToS3()` - Uploads file to S3 with proper naming convention
- `generateS3Key()` - Creates organized S3 key: `consultations/{id}/documents/{timestamp}_{filename}`
- `sanitizeFileName()` - Removes special characters from filenames
- `getS3Config()` - Reads S3 credentials from environment variables

**Configuration** (`.env.local`):
```bash
NEXT_PUBLIC_S3_BUCKET=your-bucket-name
NEXT_PUBLIC_S3_REGION=us-east-1
NEXT_PUBLIC_S3_ACCESS_KEY_ID=your-access-key-id
NEXT_PUBLIC_S3_SECRET_ACCESS_KEY=your-secret-access-key
```

### 5. Document Hooks
**File**: `src/modules/documents/hooks/useDocuments.ts`

**Upload Hook Flow**:
```typescript
useUploadConsultationDocument(consultationId) {
  return useMutation({
    mutationFn: async (params) => {
      // 1. Validate file (size, type)
      const validation = validateFile(params.file);

      // 2. Upload to S3
      const s3Result = await uploadToS3(
        params.file,
        'consultations',
        consultationId,
        params.documentCategory
      );

      // 3. Save metadata to backend
      const response = await Axios.post(
        `/consultations/${consultationId}/documents`,
        {
          consultationId,
          fileName: s3Result.fileName,
          s3Key: s3Result.s3Key,
          s3Bucket: s3Result.s3Bucket,
          s3Url: s3Result.s3Url,
          // ... other metadata
        }
      );

      return response.data.data;
    },
  });
}
```

## Document Types & Categories

### Document Types (Enum)
- `GENERAL` - General documents
- `MEDICAL_RECORD` - Medical records
- `LAB_REPORT` - Laboratory reports
- `IMAGING` - X-rays, CT scans, MRI
- `PRESCRIPTION` - Prescriptions
- `INSURANCE` - Insurance documents
- `IDENTIFICATION` - ID proofs

### Categories (Type-specific)
Categories are suggested based on selected document type:
- **Medical Records**: Medical History, Clinical Notes, Discharge Summary
- **Lab Reports**: Blood Test, Urine Test, Pathology Report
- **Imaging**: X-Ray, CT Scan, MRI, Ultrasound, Dental X-Ray
- **Prescriptions**: Prescription, Medication List, Drug Chart
- **Insurance**: Insurance Card, Pre-Authorization, Claim Form
- **Identification**: ID Proof, Address Proof, Passport
- **General**: Consent Form, Treatment Plan, Invoice, Receipt

## File Validation

**Supported Formats**:
- Documents: PDF, DOC, DOCX, XLS, XLSX, TXT, CSV
- Images: JPG, JPEG, PNG, GIF, WEBP

**Limits**:
- Max file size: 10 MB per file
- Max files per upload: 10 files

## User Experience

### File Selection Flow
1. Navigate to "Documents" tab in consultation form
2. Select document type from dropdown
3. Optionally select category
4. Add description (optional)
5. Mark as sensitive if needed (checkbox)
6. Drag & drop files or click to browse
7. Preview selected files with metadata
8. Remove files if needed
9. Switch to other tabs (files remain in context)
10. Click "Save Consultation"

### Upload Progress
- Loading message shows during upload: "Uploading X documents..."
- Success message: "X document(s) uploaded successfully!"
- Warning if failures: "X document(s) failed to upload"
- Individual file errors logged to console

## Backend API Contract

### Create Consultation Endpoint
**POST** `/api/consultations`
- Returns consultation object with `id`

### Upload Document Metadata Endpoint
**POST** `/api/consultations/:consultationId/documents`

**Request Body**:
```json
{
  "consultationId": "uuid",
  "fileName": "sanitized_filename.pdf",
  "originalFileName": "Original File Name.pdf",
  "fileType": "application/pdf",
  "fileSize": 1024000,
  "s3Key": "consultations/{id}/documents/{timestamp}_{filename}",
  "s3Bucket": "bucket-name",
  "s3Url": "https://bucket.s3.region.amazonaws.com/key",
  "documentCategory": "X-Ray",
  "documentType": "IMAGING",
  "description": "Patient dental x-ray",
  "isSensitive": false
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "document-uuid",
    "fileName": "sanitized_filename.pdf",
    "documentType": "IMAGING",
    // ... other document fields
    "createdAt": "2025-01-15T10:30:00Z"
  }
}
```

## Error Handling

### File Validation Errors
- Invalid file type → Ant Design Upload shows error
- File too large → Ant Design Upload shows error
- Too many files → Upload disabled

### Upload Errors
- S3 upload fails → Error logged, file marked as failed
- Backend save fails → Error logged, file marked as failed
- Network errors → React Query handles retries

### User Feedback
- Individual file errors logged to console with filename
- Summary message shows success/failed counts
- Failed uploads don't block form submission

## Testing Checklist

### New Consultation Flow
- [ ] Select files before saving consultation
- [ ] Files persist when switching tabs
- [ ] Files can be removed before upload
- [ ] Preview works for images and PDFs
- [ ] Files upload after consultation is saved
- [ ] Success messages display correctly
- [ ] Pending files cleared after upload

### Existing Consultation Flow
- [ ] Documents tab shows list of existing documents
- [ ] Info alert directs to patient profile for uploads
- [ ] No file selector shown

### Error Scenarios
- [ ] Invalid file type shows error
- [ ] File too large shows error
- [ ] Upload failure shows warning
- [ ] Network error handled gracefully

### Edge Cases
- [ ] Upload with no files selected works
- [ ] Upload with mixed success/failure shows correct counts
- [ ] Multiple consultations don't share pending files
- [ ] Memory cleanup for preview URLs on unmount

## Future Enhancements

1. **Batch Upload Progress**
   - Show individual file progress bars
   - Show overall upload percentage

2. **File Management**
   - Edit document metadata after upload
   - Replace/update documents
   - Download/view documents in consultation

3. **Drag & Drop Reordering**
   - Allow users to reorder pending files
   - Set primary/featured documents

4. **Smart Categorization**
   - Auto-suggest category based on filename
   - AI-based document type detection

5. **Duplicate Detection**
   - Warn if similar filename exists
   - Check file hash for duplicates

6. **Offline Support**
   - Queue uploads for when connection restored
   - Local storage for pending files

## Dependencies Added

```json
{
  "@aws-sdk/client-s3": "^3.911.0"
}
```

## Environment Variables Required

```bash
NEXT_PUBLIC_S3_BUCKET=your-bucket-name
NEXT_PUBLIC_S3_REGION=us-east-1
NEXT_PUBLIC_S3_ACCESS_KEY_ID=your-access-key-id
NEXT_PUBLIC_S3_SECRET_ACCESS_KEY=your-secret-access-key
```

## Files Modified/Created

### Created
- `src/utils/s3Client.ts` - S3 upload utilities
- `src/modules/consultation/context/PendingDocumentsContext.tsx` - Context provider
- `src/modules/documents/types/document.types.ts` - Type definitions
- `src/modules/documents/hooks/useDocuments.ts` - React Query hooks
- `src/modules/documents/components/DocumentUpload.tsx` - Upload component
- `src/modules/documents/components/DocumentList.tsx` - List component
- `.env.local.example` - Environment variable template

### Modified
- `src/modules/consultation/components/ConsultationForm.tsx` - Added upload logic
- `src/modules/consultation/components/DocumentsSection.tsx` - Completely rewritten
- `src/modules/patient/components/PatientDetails/DocumentsTab.tsx` - Patient documents
- `DATABASE_SCHEMA_DOCUMENTS.md` - Updated schema documentation

## Build Status
✅ Build successful with no errors
✅ All TypeScript type checks passed
✅ No ESLint warnings for ConsultationForm or DocumentsSection
