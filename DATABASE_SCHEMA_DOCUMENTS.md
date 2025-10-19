# Document Upload Database Schema

## Overview
This schema supports document uploads for both patients and consultations, with S3 storage integration.
**Note**: Backend uses camelCase for column names, matching existing entity conventions.

## Backend Entity Structure

### Document Entity (TypeORM)

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';
import { Patient } from './patient.entity';
import { Consultation } from './consultation.entity';
import { User } from './user.entity';

export enum DocumentType {
  GENERAL = 'GENERAL',
  MEDICAL_RECORD = 'MEDICAL_RECORD',
  LAB_REPORT = 'LAB_REPORT',
  IMAGING = 'IMAGING',
  PRESCRIPTION = 'PRESCRIPTION',
  INSURANCE = 'INSURANCE',
  IDENTIFICATION = 'IDENTIFICATION',
}

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Foreign Keys - nullable, document can belong to patient, consultation, or both
  @ManyToOne(() => Patient, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @ManyToOne(() => Consultation, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'consultationId' })
  consultation: Consultation;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploadedBy' })
  uploadedBy: User;

  // Document Information
  @Column({ type: 'varchar', length: 255 })
  fileName: string;

  @Column({ type: 'varchar', length: 255 })
  originalFileName: string;

  @Column({ type: 'varchar', length: 100 })
  fileType: string; // MIME type

  @Column({ type: 'bigint' })
  fileSize: number; // File size in bytes

  // S3 Storage Information
  @Column({ type: 'varchar', length: 500, unique: true })
  s3Key: string;

  @Column({ type: 'varchar', length: 255 })
  s3Bucket: string;

  @Column({ type: 'text', nullable: true })
  s3Url: string; // Pre-signed URL or CloudFront URL

  // Document Metadata
  @Column({ type: 'varchar', length: 100, nullable: true })
  documentCategory: string; // e.g., 'X-Ray', 'Lab Report', etc.

  @Column({
    type: 'enum',
    enum: DocumentType,
    default: DocumentType.GENERAL,
  })
  documentType: DocumentType;

  @Column({ type: 'text', nullable: true })
  description: string;

  // Document Status
  @Column({ type: 'boolean', default: false })
  isSensitive: boolean;

  // Timestamps
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deletedAt: Date; // Soft delete
}
```


## TypeScript Types for Frontend

See `src/modules/documents/types/document.types.ts` for complete type definitions.

## Document Categories (suggested values)

- **Medical Records**: 'Medical History', 'Clinical Notes', 'Discharge Summary'
- **Lab Reports**: 'Blood Test', 'Urine Test', 'Pathology Report'
- **Imaging**: 'X-Ray', 'CT Scan', 'MRI', 'Ultrasound', 'Dental X-Ray'
- **Prescriptions**: 'Prescription', 'Medication List'
- **Insurance**: 'Insurance Card', 'Pre-Authorization', 'Claim Form'
- **Identification**: 'ID Proof', 'Address Proof', 'Photo ID'
- **Other**: 'Consent Form', 'Treatment Plan', 'Invoice', 'Receipt'

## S3 Bucket Structure

```
care-connects-documents/
├── patients/
│   └── {patient-id}/
│       ├── general/
│       │   └── {timestamp}-{filename}
│       ├── medical-records/
│       │   └── {timestamp}-{filename}
│       └── imaging/
│           └── {timestamp}-{filename}
└── consultations/
    └── {consultation-id}/
        └── {timestamp}-{filename}
```

## File Naming Convention

Format: `{entity-type}/{entity-id}/{category}/{timestamp}-{uuid}-{sanitized-filename}`

Example:
- `patients/550e8400-e29b-41d4-a716-446655440000/imaging/1704067200000-a1b2c3d4-xray-dental.jpg`
- `consultations/660e8400-e29b-41d4-a716-446655440000/1704067200000-e5f6g7h8-lab-report.pdf`

## Upload Flow (Frontend S3 Direct Upload)

**Frontend uploads files directly to S3, then saves metadata to backend**

### Flow:
1. Frontend validates file (type, size)
2. Frontend generates S3 key using utility function
3. Frontend uploads file directly to S3 bucket
4. Frontend saves document metadata to backend (with S3 key, bucket, URL)

## API Endpoints (Backend)

### Document CRUD
- `POST /api/documents` - Save document metadata after S3 upload
- `GET /api/documents/:id` - Get document details
- `GET /api/documents/:id/download` - Get document S3 URL
- `DELETE /api/documents/:id` - Soft delete document
- `PATCH /api/documents/:id` - Update document metadata

### Patient Documents
- `GET /api/patients/:patientId/documents` - Get all patient documents
- `POST /api/patients/:patientId/documents` - Save patient document metadata

### Consultation Documents
- `GET /api/consultations/:consultationId/documents` - Get all consultation documents
- `POST /api/consultations/:consultationId/documents` - Save consultation document metadata

### Expected Request/Response Formats

**Save Metadata Request** (JSON):
```typescript
{
  patientId?: string;
  consultationId?: string;
  fileName: string;
  originalFileName: string;
  fileType: string;
  fileSize: number;
  s3Key: string;
  s3Bucket: string;
  s3Url: string;
  documentCategory?: string;
  documentType?: DocumentType;
  description?: string;
  isSensitive?: boolean;
}
```

**Response**:
```typescript
{
  code: 200;
  data: {
    id: string;
    fileName: string;
    originalFileName: string;
    fileType: string;
    fileSize: number;
    s3Key: string;
    s3Bucket: string;
    s3Url: string;
    documentCategory?: string;
    documentType: DocumentType;
    description?: string;
    isSensitive: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
  message: string;
  success: boolean;
}
```

## Security Considerations

1. **File Validation**:
   - Validate file types (whitelist: pdf, jpg, jpeg, png, doc, docx, etc.)
   - Maximum file size: 10MB per file
   - Scan for malware before upload

2. **Access Control**:
   - Only authorized users can view/download documents
   - Patient documents visible only to assigned doctors
   - Audit log all document access

3. **S3 Security**:
   - Use pre-signed URLs with expiration (15 minutes)
   - Server-side encryption (SSE-S3 or SSE-KMS)
   - Bucket policies to restrict public access
   - CORS configuration for frontend uploads

4. **Data Privacy**:
   - HIPAA compliance for medical documents
   - Soft delete for regulatory compliance
   - Encrypted at rest and in transit

## Migration Order

1. Create `documents` table
2. Create indexes
3. Create `document_access_logs` table (optional)
4. Update existing tables if needed (add triggers for updated_at)

## Validation Rules

- **Required Fields**: `patientId` OR `consultationId`, `fileName`, `fileType`, `fileSize`, `s3Key`, `s3Bucket`, `uploadedBy`
- **File Size**: Min 1 byte, Max 10MB (10,485,760 bytes)
- **File Types**: PDF, JPEG, JPG, PNG, GIF, WEBP, DOC, DOCX, XLS, XLSX, TXT, CSV
- **S3 Key**: Must be unique across all documents
- **Soft Delete**: Uses `deletedAt` timestamp (TypeORM `@DeleteDateColumn`)
