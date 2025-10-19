/**
 * Clinic Timing & Schedule Section
 * Manages clinic operating hours for each day of the week
 * Features:
 * - Weekly schedule view
 * - Multiple sessions support per day (Morning, Afternoon, Evening)
 * - Mark days as closed
 * - Time range selection
 * - Add/Remove sessions dynamically
 * - Bulk save functionality
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, Row, Col, TimePicker, Switch, Select, Button as AntButton, message } from 'antd';
import { SaveOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { Button } from '@/components/ui';
import { useClinicTimings, useBulkUpdateClinicTimings } from '../hooks/useClinicTimings';
import { DayOfWeek, SessionType } from '../types/settings.types';
import type { ClinicTimingFormValues, DaySchedule, TimingSession } from '../types/settings.types';
import dayjs from 'dayjs';

const { Option } = Select;

const DAYS: DayOfWeek[] = [
  DayOfWeek.MONDAY,
  DayOfWeek.TUESDAY,
  DayOfWeek.WEDNESDAY,
  DayOfWeek.THURSDAY,
  DayOfWeek.FRIDAY,
  DayOfWeek.SATURDAY,
  DayOfWeek.SUNDAY,
];

const SESSION_TYPES = [
  SessionType.MORNING,
  SessionType.AFTERNOON,
  SessionType.EVENING,
  SessionType.FULL_DAY,
];

const defaultSession: TimingSession = {
  id: `${Date.now()}-${Math.random()}`,
  sessionType: '',
  openTime: '',
  closeTime: '',
};

const defaultDaySchedule: DaySchedule = {
  isClosed: false,
  sessions: [{ ...defaultSession }],
};

export const ClinicTimingSection: React.FC = () => {
  const { data: timings, isLoading } = useClinicTimings();
  const bulkUpdate = useBulkUpdateClinicTimings();

  const [schedule, setSchedule] = useState<ClinicTimingFormValues>({
    [DayOfWeek.MONDAY]: { ...defaultDaySchedule },
    [DayOfWeek.TUESDAY]: { ...defaultDaySchedule },
    [DayOfWeek.WEDNESDAY]: { ...defaultDaySchedule },
    [DayOfWeek.THURSDAY]: { ...defaultDaySchedule },
    [DayOfWeek.FRIDAY]: { ...defaultDaySchedule },
    [DayOfWeek.SATURDAY]: { ...defaultDaySchedule },
    [DayOfWeek.SUNDAY]: { ...defaultDaySchedule },
  });

  // Populate form with existing timings
  useEffect(() => {
    if (timings && timings.length > 0) {
      const newSchedule: ClinicTimingFormValues = { ...schedule };

      // Group timings by day
      const timingsByDay: Record<string, typeof timings> = {};
      timings.forEach((timing) => {
        if (!timingsByDay[timing.dayOfWeek]) {
          timingsByDay[timing.dayOfWeek] = [];
        }
        timingsByDay[timing.dayOfWeek].push(timing);
      });

      // Populate each day
      DAYS.forEach((day) => {
        const dayTimings = timingsByDay[day] || [];

        if (dayTimings.length === 0) {
          // No timings for this day, use default
          newSchedule[day] = { ...defaultDaySchedule };
        } else if (dayTimings[0].isClosed) {
          // Day is marked as closed
          newSchedule[day] = {
            isClosed: true,
            sessions: [{ ...defaultSession }],
          };
        } else {
          // Day has one or more sessions
          newSchedule[day] = {
            isClosed: false,
            sessions: dayTimings.map((timing, index) => ({
              id: `${timing.id || Date.now()}-${index}`,
              sessionType: timing.sessionType || '',
              openTime: timing.openTime || '',
              closeTime: timing.closeTime || '',
            })),
          };
        }
      });

      setSchedule(newSchedule);
    }
  }, [timings]);

  const handleDayClosedToggle = (day: DayOfWeek, isClosed: boolean) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        isClosed,
      },
    }));
  };

  const handleSessionChange = (
    day: DayOfWeek,
    sessionId: string,
    field: keyof TimingSession,
    value: string
  ) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        sessions: prev[day].sessions.map((session) =>
          session.id === sessionId ? { ...session, [field]: value } : session
        ),
      },
    }));
  };

  const handleAddSession = (day: DayOfWeek) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        sessions: [
          ...prev[day].sessions,
          {
            id: `${Date.now()}-${Math.random()}`,
            sessionType: '',
            openTime: '',
            closeTime: '',
          },
        ],
      },
    }));
    message.success('Session added');
  };

  const handleRemoveSession = (day: DayOfWeek, sessionId: string) => {
    setSchedule((prev) => {
      const currentSessions = prev[day].sessions;

      // Don't allow removing the last session
      if (currentSessions.length === 1) {
        message.warning('At least one session is required');
        return prev;
      }

      return {
        ...prev,
        [day]: {
          ...prev[day],
          sessions: currentSessions.filter((session) => session.id !== sessionId),
        },
      };
    });
    message.success('Session removed');
  };

  const handleCopyToAll = (sourceDay: DayOfWeek) => {
    const sourceDaySchedule = schedule[sourceDay];
    const newSchedule: ClinicTimingFormValues = { ...schedule };

    DAYS.forEach((day) => {
      if (day !== sourceDay) {
        newSchedule[day] = {
          isClosed: sourceDaySchedule.isClosed,
          sessions: sourceDaySchedule.sessions.map((session) => ({
            ...session,
            id: `${Date.now()}-${Math.random()}`, // Generate new IDs
          })),
        };
      }
    });

    setSchedule(newSchedule);
    message.success(`${sourceDay}'s schedule copied to all other days`);
  };

  const handleSave = async () => {
    try {
      // Transform schedule to API format (flatten sessions array)
      const timingsData = DAYS.flatMap((day) => {
        const dayData = schedule[day];

        if (dayData.isClosed) {
          // If closed, send single entry with isClosed: true
          return [
            {
              dayOfWeek: day,
              isClosed: true,
              sessionType: undefined,
              openTime: undefined,
              closeTime: undefined,
            },
          ];
        }

        // Map each session to a separate timing entry
        return dayData.sessions
          .filter((session) => session.sessionType && session.openTime && session.closeTime)
          .map((session) => ({
            dayOfWeek: day,
            isClosed: false,
            sessionType: session.sessionType || undefined,
            openTime: session.openTime || undefined,
            closeTime: session.closeTime || undefined,
          }));
      });

      await bulkUpdate.mutateAsync({
        timings: timingsData,
      });
    } catch (error) {
      console.error('Failed to update clinic timings:', error);
    }
  };

  const renderDayRow = (day: DayOfWeek) => {
    const dayData = schedule[day];

    return (
      <Card key={day} className="mb-4 shadow-sm border-blue-100">
        <div className="space-y-3">
          {/* Day Header */}
          <Row gutter={[16, 8]} align="middle">
            <Col xs={24} sm={6} md={4}>
              <div className="font-semibold text-gray-900 text-base">{day}</div>
            </Col>

            <Col xs={12} sm={6} md={4}>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={!dayData.isClosed}
                  onChange={(checked) => handleDayClosedToggle(day, !checked)}
                  checkedChildren="Open"
                  unCheckedChildren="Closed"
                  className="bg-gray-300"
                />
              </div>
            </Col>

            {!dayData.isClosed && (
              <>
                <Col xs={12} sm={6} md={8}>
                  <div className="text-sm text-gray-500">
                    {dayData.sessions.length} session(s) configured
                  </div>
                </Col>
                <Col xs={24} sm={6} md={8} className="text-right">
                  <AntButton
                    type="link"
                    size="small"
                    onClick={() => handleCopyToAll(day)}
                    className="text-blue-600"
                  >
                    Copy to all
                  </AntButton>
                </Col>
              </>
            )}

            {dayData.isClosed && (
              <Col xs={24} sm={12} md={16}>
                <div className="text-gray-400 italic">Clinic is closed</div>
              </Col>
            )}
          </Row>

          {/* Sessions */}
          {!dayData.isClosed && (
            <div className="pl-0 sm:pl-6 space-y-2">
              {dayData.sessions.map((session, index) => (
                <div
                  key={session.id}
                  className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 rounded-lg border border-blue-200"
                >
                  <Row gutter={[12, 8]} align="middle">
                    <Col xs={24} sm={2} md={1}>
                      <div className="text-xs font-semibold text-blue-600 mb-2 sm:mb-0">
                        #{index + 1}
                      </div>
                    </Col>

                    <Col xs={24} sm={22} md={5}>
                      <Select
                        value={session.sessionType || undefined}
                        onChange={(value) =>
                          handleSessionChange(day, session.id, 'sessionType', value)
                        }
                        placeholder="Session Type"
                        className="w-full"
                        size="middle"
                      >
                        {SESSION_TYPES.map((type) => (
                          <Option key={type} value={type}>
                            {type}
                          </Option>
                        ))}
                      </Select>
                    </Col>

                    <Col xs={12} sm={11} md={5}>
                      <TimePicker
                        value={session.openTime ? dayjs(session.openTime, 'HH:mm:ss') : null}
                        onChange={(time) =>
                          handleSessionChange(
                            day,
                            session.id,
                            'openTime',
                            time ? time.format('HH:mm:ss') : ''
                          )
                        }
                        format="HH:mm"
                        placeholder="Open time"
                        className="w-full"
                        size="middle"
                      />
                    </Col>

                    <Col xs={12} sm={11} md={5}>
                      <TimePicker
                        value={session.closeTime ? dayjs(session.closeTime, 'HH:mm:ss') : null}
                        onChange={(time) =>
                          handleSessionChange(
                            day,
                            session.id,
                            'closeTime',
                            time ? time.format('HH:mm:ss') : ''
                          )
                        }
                        format="HH:mm"
                        placeholder="Close time"
                        className="w-full"
                        size="middle"
                      />
                    </Col>

                    <Col xs={24} sm={24} md={8} className="text-right">
                      <div className="flex justify-end space-x-2 mt-2 md:mt-0">
                        {index === dayData.sessions.length - 1 && (
                          <AntButton
                            type="primary"
                            size="small"
                            icon={<PlusOutlined />}
                            onClick={() => handleAddSession(day)}
                            className="bg-green-600 hover:bg-green-700 border-green-600"
                            title="Add Session"
                          />
                        )}
                        {dayData.sessions.length > 1 && (
                          <AntButton
                            danger
                            size="small"
                            icon={<DeleteOutlined />}
                            onClick={() => handleRemoveSession(day, session.id)}
                            title="Remove Session"
                          />
                        )}
                      </div>
                    </Col>
                  </Row>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <Card loading={true}>
        <div className="h-96" />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 sm:p-6 rounded-lg border border-blue-200">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Clinic Timing & Schedule</h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">
          Set your clinic&apos;s operating hours for each day. You can add multiple sessions per day
          for split timings (e.g., Morning 9AM-1PM, Evening 4PM-8PM).
        </p>
      </div>

      <div className="space-y-4">{DAYS.map((day) => renderDayRow(day))}</div>

      <div className="flex justify-center sm:justify-end pt-4 border-t">
        <Button
          type="submit"
          loading={bulkUpdate.isPending}
          icon={<SaveOutlined />}
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 border-blue-600 hover:border-blue-700 w-full sm:w-auto"
        >
          Save Schedule
        </Button>
      </div>
    </div>
  );
};

ClinicTimingSection.displayName = 'ClinicTimingSection';
