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
  tenantCode: string;
  username: string;
  password: string;
};

export type LoginResult = {
  token: string;
  userInfo?: UserInfo;
};

export type LoginData = {
  token?: string;
  accessToken?: string;
  access_token?: string;
  tokenValue?: string;
  token_value?: string;
  userInfo?: UserInfo;
  user?: UserInfo;
  user_info?: UserInfo;
};

export type LoginResponse =
  | LoginData
  | {
      data?: LoginData | string;
      token?: string;
      accessToken?: string;
      access_token?: string;
      tokenValue?: string;
      token_value?: string;
      userInfo?: UserInfo;
      user?: UserInfo;
      user_info?: UserInfo;
    };
