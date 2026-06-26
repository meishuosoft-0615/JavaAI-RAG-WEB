export type UserInfo = {
  id: string;
  tenantId: string;
  username: string;
  realName: string;
  departmentId: string;
  roles: string[];
  permissions: string[];
  disabled?: boolean;
};

export type LoginPayload = {
  username: string;
  password: string;
};

export type LoginResult = {
  token: string;
  userInfo?: UserInfo;
};
