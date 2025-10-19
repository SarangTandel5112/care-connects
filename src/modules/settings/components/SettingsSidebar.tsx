/**
 * Settings Sidebar Component
 * Left navigation sidebar for settings sections
 * Features:
 * - Icon-based navigation
 * - Active state highlighting
 * - Responsive design
 */

import React from 'react';
import { Menu } from 'antd';
import {
  HomeOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  CalendarOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { SettingsSectionKey } from '../types/settings.types';

interface SettingsSidebarProps {
  activeSection: SettingsSectionKey;
  onSectionChange: (section: SettingsSectionKey) => void;
}

export const SettingsSidebar: React.FC<SettingsSidebarProps> = ({
  activeSection,
  onSectionChange,
}) => {
  const menuItems: MenuProps['items'] = [
    {
      key: 'clinic-profile',
      icon: <HomeOutlined className="text-lg" />,
      label: <span className="hidden lg:inline">Clinic Profile</span>,
      title: 'Clinic Profile',
      onClick: () => onSectionChange('clinic-profile'),
    },
    {
      key: 'staff-management',
      icon: <TeamOutlined className="text-lg" />,
      label: <span className="hidden lg:inline">Doctor & Staff</span>,
      title: 'Doctor & Staff',
      onClick: () => onSectionChange('staff-management'),
    },
    {
      key: 'clinic-timing',
      icon: <ClockCircleOutlined className="text-lg" />,
      label: <span className="hidden lg:inline">Clinic Timing</span>,
      title: 'Clinic Timing',
      onClick: () => onSectionChange('clinic-timing'),
    },
    {
      key: 'billing-settings',
      icon: <DollarOutlined className="text-lg" />,
      label: <span className="hidden lg:inline">Billing & Payment</span>,
      title: 'Billing & Payment',
      onClick: () => onSectionChange('billing-settings'),
    },
    {
      key: 'consultation-settings',
      icon: <CalendarOutlined className="text-lg" />,
      label: <span className="hidden lg:inline">Consultation</span>,
      title: 'Consultation',
      onClick: () => onSectionChange('consultation-settings'),
    },
    {
      key: 'prescription-settings',
      icon: <FileTextOutlined className="text-lg" />,
      label: <span className="hidden lg:inline">Prescription</span>,
      title: 'Prescription',
      onClick: () => onSectionChange('prescription-settings'),
    },
  ];

  return (
    <div className="h-full bg-white">
      {/* Header - Hidden on small/medium screens */}
      <div className="p-4 border-b border-gray-200 sticky top-0 bg-white z-10 hidden lg:block">
        <h2 className="text-lg font-semibold text-gray-800">Settings</h2>
        <p className="text-sm text-gray-500 mt-1">Manage your clinic configuration</p>
      </div>

      {/* Compact header for small/medium screens */}
      <div className="p-2 border-b border-gray-200 sticky top-0 bg-white z-10 lg:hidden">
        <div className="text-center">
          <h2 className="text-sm font-semibold text-gray-800">Settings</h2>
        </div>
      </div>

      <div className="p-1 lg:p-2">
        <Menu
          mode="inline"
          selectedKeys={[activeSection]}
          items={menuItems}
          className="border-0 [&_.ant-menu-item]:flex [&_.ant-menu-item]:items-center [&_.ant-menu-item]:justify-center lg:[&_.ant-menu-item]:justify-start [&_.ant-menu-item]:px-1 lg:[&_.ant-menu-item]:px-4 [&_.ant-menu-item]:py-2 lg:[&_.ant-menu-item]:py-3 [&_.ant-menu-item]:text-center lg:[&_.ant-menu-item]:text-left [&_.ant-menu-item]:min-h-[40px] [&_.ant-menu-item]:rounded-md [&_.ant-menu-item]:mb-1 [&_.ant-menu-item]:transition-all [&_.ant-menu-item]:duration-200"
        />
      </div>
    </div>
  );
};

SettingsSidebar.displayName = 'SettingsSidebar';
