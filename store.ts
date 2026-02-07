
import { User, Robot, LicenseKey, UserRole, HosterStatus, LicenseStatus } from './types';

const STORAGE_KEY = 'pipchaser_db_v1';

const INITIAL_DATA = {
  users: [
    {
      id: 'admin-1',
      name: 'Super Admin',
      email: 'potlakomphela160@gmail.com',
      password: 'P4klmnoP@#',
      role: UserRole.ADMIN,
      status: HosterStatus.APPROVED
    }
  ] as User[],
  robots: [] as Robot[],
  licenses: [] as LicenseKey[],
};

export const db = {
  load: () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  },
  save: (data: any) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
  reset: () => {
    localStorage.removeItem(STORAGE_KEY);
  }
};
