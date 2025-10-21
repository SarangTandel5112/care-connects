/**
 * Overview Tab Component
 * Displays patient summary with key metrics and personal information
 */

import React, { useMemo } from 'react';
import { Card, Row, Col, Descriptions, Tag, Statistic, Empty, Timeline, Skeleton } from 'antd';
import {
  UserOutlined,
  CalendarOutlined,
  MedicineBoxOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  HeartOutlined,
  ClockCircleOutlined,
  ScheduleOutlined,
} from '@ant-design/icons';
import { Patient } from '@/modules/patient/types/patient.types';
import { formatDate, calculateAge } from '../../utils/avatarUtils';
import { usePatientStatistics } from '../../hooks/usePatients';

interface OverviewTabProps {
  patient: Patient;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ patient }) => {
  const age = patient.birthDate ? calculateAge(patient.birthDate) : null;

  // Fetch patient statistics
  const { data: statistics, isLoading: isLoadingStats } = usePatientStatistics(patient.id);

  // Get recent activity from consultations
  const recentActivity = useMemo(() => {
    const consultations = patient.consultations || [];
    return consultations
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map((consultation) => ({
        id: consultation.id,
        date: consultation.date,
        type: 'consultation',
        description: `Consultation on ${formatDate(consultation.date)}`,
        status: consultation.status,
      }));
  }, [patient.consultations]);

  return (
    <div className="space-y-6">
      {/* First Row - 3 Cards: Consultations and Billing */}
      {isLoadingStats ? (
        <>
          <Row gutter={[24, 24]}>
            {[1, 2, 3].map((i) => (
              <Col xs={24} sm={12} lg={8} key={i}>
                <Card className="shadow-sm h-30 flex items-center">
                  <Skeleton active paragraph={{ rows: 1 }} />
                </Card>
              </Col>
            ))}
          </Row>
          <Row gutter={[24, 24]}>
            {[1, 2].map((i) => (
              <Col xs={24} sm={12} lg={12} key={i}>
                <Card className="shadow-sm h-25 flex items-center">
                  <Skeleton active paragraph={{ rows: 1 }} />
                </Card>
              </Col>
            ))}
          </Row>
        </>
      ) : (
        <>
          <Row gutter={[24, 24]}>
            {/* Total Consultations */}
            <Col xs={24} sm={12} lg={8}>
              <Card
                className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-blue-500 h-30 flex items-center"
                bodyStyle={{ width: '100%', padding: 18 }}
              >
                <Statistic
                  title="Total Consultations"
                  value={statistics?.totalConsultations || 0}
                  prefix={<MedicineBoxOutlined className="text-blue-600" />}
                  valueStyle={{ color: '#1890ff', fontSize: 28 }}
                />
              </Card>
            </Col>

            {/* Pending Payments */}
            <Col xs={24} sm={12} lg={8}>
              <Card
                className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-red-500 h-30 flex items-center"
                bodyStyle={{ width: '100%', padding: 18 }}
              >
                <Statistic
                  title="Pending Amount"
                  value={statistics?.totalPending || 0}
                  valueStyle={{ color: '#cf1322', fontSize: 28 }}
                  precision={2}
                  prefix="₹"
                />
              </Card>
            </Col>

            {/* Total Amount */}
            <Col xs={24} sm={12} lg={8}>
              <Card
                className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-green-500 h-30 flex items-center"
                bodyStyle={{ width: '100%', padding: 18 }}
              >
                <Statistic
                  title="Total Billed"
                  value={statistics?.totalAmount || 0}
                  valueStyle={{ color: '#52c41a', fontSize: 28 }}
                  precision={2}
                  prefix="₹"
                />
              </Card>
            </Col>
          </Row>

          {/* Second Row - 2 Cards: Appointments */}
          <Row gutter={[24, 24]}>
            {/* Next Appointment */}
            <Col xs={24} sm={12} lg={12}>
              <Card
                className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-purple-500 h-25 flex items-center"
                bodyStyle={{ width: '100%', padding: 16 }}
              >
                <Statistic
                  title="Next Appointment"
                  value={
                    statistics?.nextAppointmentDate
                      ? formatDate(statistics.nextAppointmentDate)
                      : 'No upcoming appointments'
                  }
                  prefix={<ScheduleOutlined className="text-purple-600" />}
                  valueStyle={{
                    color: '#722ed1',
                    fontSize: statistics?.nextAppointmentDate ? 18 : 16,
                  }}
                />
              </Card>
            </Col>

            {/* Last Visit */}
            <Col xs={24} sm={12} lg={12}>
              <Card
                className="shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-orange-500 h-25 flex items-center"
                bodyStyle={{ width: '100%', padding: 16 }}
              >
                <Statistic
                  title="Last Visit"
                  value={
                    statistics?.lastVisitDate
                      ? formatDate(statistics.lastVisitDate)
                      : 'No visits yet'
                  }
                  prefix={<CalendarOutlined className="text-orange-600" />}
                  valueStyle={{ color: '#fa8c16', fontSize: statistics?.lastVisitDate ? 18 : 16 }}
                />
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* Recent Activity Timeline */}
      <Card
        title={
          <span>
            <ClockCircleOutlined className="mr-2" />
            Recent Activity
          </span>
        }
        className="shadow-sm"
      >
        {recentActivity.length > 0 ? (
          <Timeline
            items={recentActivity.map((activity) => ({
              color: 'blue',
              children: (
                <div key={activity.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-gray-900">{activity.description}</div>
                      <div className="text-sm text-gray-600">Status: {activity.status}</div>
                    </div>
                    <div className="text-xs text-gray-500">{formatDate(activity.date)}</div>
                  </div>
                </div>
              ),
            }))}
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No recent activity"
            className="py-4"
          />
        )}
      </Card>

      {/* Main Content Row */}
      <Row gutter={[16, 16]}>
        {/* Left Column: Personal Information */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <UserOutlined className="mr-2" />
                Personal Information
              </span>
            }
            className="shadow-sm"
          >
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Full Name">
                <span className="font-medium">
                  {patient.firstName} {patient.lastName}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Patient ID">
                <span className="font-mono text-xs">{patient.id}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Age">
                {age ? `${age} years` : 'Not specified'}
              </Descriptions.Item>
              <Descriptions.Item label="Date of Birth">
                {patient.birthDate ? formatDate(patient.birthDate) : 'Not specified'}
              </Descriptions.Item>
              <Descriptions.Item label="Gender">
                {patient.gender || 'Not specified'}
              </Descriptions.Item>
              <Descriptions.Item label="Marital Status">
                {patient.maritalStatus || 'Not specified'}
              </Descriptions.Item>
              {patient.numberOfChildren !== undefined && patient.numberOfChildren > 0 && (
                <Descriptions.Item label="Number of Children">
                  {patient.numberOfChildren}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Patient Group">
                {patient.patientGroup ? (
                  <Tag color="blue">{patient.patientGroup}</Tag>
                ) : (
                  'Not specified'
                )}
              </Descriptions.Item>
              {patient.referredBy && (
                <Descriptions.Item label="Referred By">{patient.referredBy}</Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>

        {/* Right Column: Contact & Location */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <PhoneOutlined className="mr-2" />
                Contact & Location
              </span>
            }
            className="shadow-sm"
          >
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Mobile">
                <a href={`tel:${patient.mobile}`} className="text-blue-600 hover:text-blue-800">
                  <PhoneOutlined className="mr-1" />
                  {patient.mobile}
                </a>
              </Descriptions.Item>
              {patient.location && (
                <Descriptions.Item label="Location">
                  <EnvironmentOutlined className="mr-1 text-green-600" />
                  {patient.location}
                </Descriptions.Item>
              )}
              {patient.city && <Descriptions.Item label="City">{patient.city}</Descriptions.Item>}
              {patient.state && (
                <Descriptions.Item label="State">{patient.state}</Descriptions.Item>
              )}
              {patient.country && (
                <Descriptions.Item label="Country">{patient.country}</Descriptions.Item>
              )}
              {patient.zipCode && (
                <Descriptions.Item label="Zip Code">{patient.zipCode}</Descriptions.Item>
              )}
              {patient.region && (
                <Descriptions.Item label="Region">{patient.region}</Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>
      </Row>

      {/* Medical Information Row */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card
            title={
              <span>
                <HeartOutlined className="mr-2" />
                Medical Information
              </span>
            }
            className="shadow-sm"
          >
            {patient.medicalConditions && patient.medicalConditions.length > 0 ? (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3">
                  Medical Conditions / Allergies:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {patient.medicalConditions.map((condition, index) => (
                    <Tag key={index} color="red" className="px-3 py-1">
                      {condition}
                    </Tag>
                  ))}
                </div>
              </div>
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No medical conditions or allergies recorded"
                className="py-4"
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Registration Details */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card
            title={
              <span>
                <CalendarOutlined className="mr-2" />
                Registration Details
              </span>
            }
            className="shadow-sm"
          >
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="Registered On">
                {formatDate(patient.createdAt)}
              </Descriptions.Item>
              <Descriptions.Item label="Last Updated">
                {formatDate(patient.updatedAt)}
              </Descriptions.Item>
              {patient.clinic && (
                <>
                  <Descriptions.Item label="Clinic ID">
                    <span className="font-mono text-xs">{patient.clinic.id}</span>
                  </Descriptions.Item>
                  <Descriptions.Item label="Clinic Name">
                    <span className="font-medium">{patient.clinic.name}</span>
                  </Descriptions.Item>
                </>
              )}
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

OverviewTab.displayName = 'OverviewTab';
