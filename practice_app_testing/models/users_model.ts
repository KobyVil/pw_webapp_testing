export enum UserType{
    Admin = "admin",
    Viewer = "viewer",
    Blocked = "blocked"
}

export interface User {
    type: UserType
    name: string
    pswd: string
}

export interface UserRow {
    username: string
    role: string
    locked: string
}
