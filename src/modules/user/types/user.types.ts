export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  role: string;
  specialty: string;
  workingDays: string[];
  workStartTime: string;
  workEndTime: string;
  isActive: boolean;
  clinic?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateProfile {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  specialty?: string;
  workingDays?: string[];
  workStartTime?: string;
  workEndTime?: string;
}
