/**
 * Settings Layout Component
 * Main layout wrapper for settings page
 * Features:
 * - Left sidebar navigation
 * - Content area with padding
 * - Responsive grid layout
 */

'use client';

import React, { useState } from 'react';
import { SettingsSidebar } from './SettingsSidebar';
import { ClinicProfileSection } from './ClinicProfileSection';
import { DoctorStaffSection } from './DoctorStaffSection';
import { ClinicTimingSection } from './ClinicTimingSection';
import { BillingSettingsSection } from './BillingSettingsSection';
import { ConsultationSettingsSection } from './ConsultationSettingsSection';
import { PrescriptionSettingsSection } from './PrescriptionSettingsSection';
import { SettingsSectionKey } from '../types/settings.types';

export const SettingsLayout: React.FC = () => {
  const [activeSection, setActiveSection] = useState<SettingsSectionKey>('clinic-profile');

  const renderContent = () => {
    switch (activeSection) {
      case 'clinic-profile':
        return <ClinicProfileSection />;
      case 'staff-management':
        return <DoctorStaffSection />;
      case 'clinic-timing':
        return <ClinicTimingSection />;
      case 'billing-settings':
        return <BillingSettingsSection />;
      case 'consultation-settings':
        return <ConsultationSettingsSection />;
      case 'prescription-settings':
        return <PrescriptionSettingsSection />;
      default:
        return <ClinicProfileSection />;
    }
  };

  return (
    <div className="flex h-full bg-gray-50">
      {/* Left Sidebar - Responsive width */}
      <div className="w-14 sm:w-16 md:w-20 lg:w-64 flex-shrink-0 h-full">
        <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          <SettingsSidebar activeSection={activeSection} onSectionChange={setActiveSection} />
        </div>
      </div>

      {/* Right Content - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-4 sm:p-6">{renderContent()}</div>
      </div>
    </div>
  );
};

SettingsLayout.displayName = 'SettingsLayout';
