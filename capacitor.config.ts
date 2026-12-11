import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.phamtran.thangtien',
  appName: 'Phàm Trần Thăng Tiên',
  webDir: 'dist',
  ios: {
    contentInset: 'never',
    backgroundColor: '#fbf3df',
  },
};

export default config;
