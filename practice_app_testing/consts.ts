import { UserType, User } from './models/users_model'

export const baseUrl: string = 'http://localhost:4321'

export const users: Record<UserType, User> = {
    [UserType.Admin]:   { type: UserType.Admin,   name: 'admin',  pswd: 'admin123' },
    [UserType.Viewer]:  { type: UserType.Viewer,  name: 'viewer', pswd: 'viewer123' },
    [UserType.Blocked]: { type: UserType.Blocked, name: 'locked', pswd: 'locked123' },
}
