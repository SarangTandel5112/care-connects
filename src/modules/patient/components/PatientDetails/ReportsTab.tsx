/**
 * Reports & Documents Tab Component
 * Shows all consultation documents grouped by consultation
 */

import React, { useMemo } from 'react';
import { Card, Empty, Collapse, Tag, Space, Button, Tooltip } from 'antd';
import {
  FileTextOutlined,
  DownloadOutlined,
  DeleteOutlined,
  CalendarOutlined,
  UserOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { useConsultations } from '@/modules/consultation/hooks/useConsultations';
import { useDeleteDocument, useDownloadDocument } from '@/modules/documents/hooks/useDocuments';
import { formatFileSize, getFileIcon } from '@/utils/s3Upload';
import { format } from 'date-fns';
import { DOCUMENT_TYPE_LABELS } from '@/modules/documents/types/document.types';
import type { Consultation } from '@/modules/consultation/types/consultation.types';
import type { Document } from '@/modules/documents/types/document.types';

interface ReportsTabProps {
  patientId: string;
}

export const ReportsTab: React.FC<ReportsTabProps> = ({ patientId }) => {
  // Fetch all consultations for this patient
  const { data: consultations = [], isLoading } = useConsultations({ patientId });
  const deleteDocument = useDeleteDocument();
  const downloadDocument = useDownloadDocument();

  // Filter consultations that have documents
  const consultationsWithDocuments = useMemo(() => {
    return consultations.filter(
      (consultation) => consultation.documents && consultation.documents.length > 0
    );
  }, [consultations]);

  // Calculate total documents
  const totalDocuments = useMemo(() => {
    return consultationsWithDocuments.reduce(
      (sum, consultation) => sum + (consultation.documents?.length || 0),
      0
    );
  }, [consultationsWithDocuments]);

  // Handle download
  const handleDownload = (documentId: string) => {
    downloadDocument.mutate(documentId);
  };

  // Handle delete
  const handleDelete = async (documentId: string, documentName: string) => {
    if (window.confirm(`Are you sure you want to delete "${documentName}"?`)) {
      await deleteDocument.mutateAsync(documentId);
    }
  };

  // Render document item
  const renderDocument = (doc: Document) => (
    <div
      key={doc.id}
      className="flex items-center justify-between p-3 border border-gray-200 rounded hover:bg-gray-50"
    >
      <div className="flex items-center space-x-3 flex-1">
        <div className="text-2xl">{getFileIcon(doc.fileType)}</div>
        <div className="flex-1">
          <div className="font-medium">{doc.originalFileName}</div>
          <div className="text-sm text-gray-500">
            {formatFileSize(doc.fileSize)} • {DOCUMENT_TYPE_LABELS[doc.documentType]}
            {doc.documentCategory && ` • ${doc.documentCategory}`}
          </div>
          {doc.description && (
            <div className="text-xs text-gray-400 mt-1">{doc.description}</div>
          )}
        </div>
      </div>

      <Space>
        {doc.isSensitive && (
          <Tooltip title="Sensitive Document">
            <Tag color="orange" icon={<LockOutlined />}>
              Sensitive
            </Tag>
          </Tooltip>
        )}
        <Tooltip title="Download">
          <Button
            type="text"
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => handleDownload(doc.id)}
            loading={downloadDocument.isPending}
          />
        </Tooltip>
        <Tooltip title="Delete">
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(doc.id, doc.originalFileName)}
            loading={deleteDocument.isPending}
          />
        </Tooltip>
      </Space>
    </div>
  );

  // Render consultation panel
  const renderConsultationPanel = (consultation: Consultation) => {
    const documents = consultation.documents || [];
    const consultationDate = consultation.createdAt
      ? format(new Date(consultation.createdAt), 'MMMM dd, yyyy')
      : 'Unknown Date';

    return {
      key: consultation.id,
      label: (
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <FileTextOutlined className="text-blue-600" />
            <div>
              <div className="font-semibold">
                Consultation - {consultationDate}
              </div>
              <div className="text-xs text-gray-500 flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <CalendarOutlined />
                  {format(new Date(consultation.createdAt), 'h:mm a')}
                </span>
                {consultation.doctor && (
                  <span className="flex items-center gap-1">
                    <UserOutlined />
                    Dr. {consultation.doctor.fullName}
                  </span>
                )}
              </div>
            </div>
          </div>
          <Tag color="blue">{documents.length} {documents.length === 1 ? 'Document' : 'Documents'}</Tag>
        </div>
      ),
      children: (
        <div className="space-y-2">
          {/* Show consultation details */}
          {consultation.complaints && (
            <div className="bg-blue-50 p-3 rounded mb-2">
              <div className="text-sm font-semibold text-blue-900 mb-1">Chief Complaints:</div>
              <div className="text-sm text-blue-800">{consultation.complaints}</div>
            </div>
          )}

          {/* Documents list */}
          <div className="space-y-2">
            {documents.map(renderDocument)}
          </div>
        </div>
      ),
    };
  };

  if (isLoading) {
    return (
      <Card>
        <div className="text-center py-8">
          <div className="text-gray-500">Loading consultations...</div>
        </div>
      </Card>
    );
  }

  if (consultationsWithDocuments.length === 0) {
    return (
      <div className="space-y-4">
        <Card className="shadow-sm bg-blue-50 border-blue-200">
          <div className="text-center py-4">
            <FileTextOutlined className="text-5xl text-blue-600 mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Consultation Documents
            </h3>
            <p className="text-sm text-gray-600">
              View all documents uploaded during consultations, organized by consultation date.
            </p>
          </div>
        </Card>

        <Card>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div className="py-4">
                <p className="text-gray-600 mb-2">No consultation documents found</p>
                <p className="text-xs text-gray-500">
                  Documents uploaded during consultations will appear here
                </p>
              </div>
            }
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card className="shadow-sm bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center shadow-md">
              <FileTextOutlined className="text-2xl text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Consultation Documents</h3>
              <p className="text-sm text-gray-600">
                {totalDocuments} {totalDocuments === 1 ? 'document' : 'documents'} from {consultationsWithDocuments.length} {consultationsWithDocuments.length === 1 ? 'consultation' : 'consultations'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Consultations with Documents */}
      <Card>
        <Collapse
          items={consultationsWithDocuments.map(renderConsultationPanel)}
          defaultActiveKey={[consultationsWithDocuments[0]?.id]}
          accordion={false}
        />
      </Card>
    </div>
  );
};

ReportsTab.displayName = 'ReportsTab';
