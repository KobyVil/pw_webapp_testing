import { test, expect } from '@playwright/test';
import { baseUrl, users } from '../consts';
import { LoginPage } from "../pages/login_page"
import { UsersPage } from "../pages/users_page"
import { UserType } from '../models/users_model';

test.describe('users page', () => {

    test('admin sees all users', async ({page}) => {
        await page.goto(baseUrl)
        const loginPage = new LoginPage(page)
        const user = users[UserType.Admin]
        await loginPage.performLogin(user.name, user.pswd)
        const usersPage = new UsersPage(page)
        await usersPage.header.navigateToUsers()
        await expect(usersPage.title).toBeVisible()
        await expect(usersPage.columnHeaders).toHaveText(['Username', 'Role', 'Locked'])
        await usersPage.checkUsers([
            { username: 'admin', role: 'admin', locked: 'No' },
            { username: 'viewer', role: 'viewer', locked: 'No' },
            { username: 'locked', role: 'viewer', locked: 'Yes' },
        ])
        await usersPage.checkUser({ username: 'locked', role: 'viewer', locked: 'Yes' })
    })

    test('viewer has no access to users', async ({page}) => {
        await page.goto(baseUrl)
        const loginPage = new LoginPage(page)
        const user = users[UserType.Viewer]
        await loginPage.performLogin(user.name, user.pswd)
        const usersPage = new UsersPage(page)
        await expect(usersPage.header.dashboard).toBeVisible()
        await expect(usersPage.header.users).toBeHidden()
        await usersPage.open()
        await usersPage.checkAccessDenied()
    })

    test('signed out user is redirected to login', async ({page}) => {
        const usersPage = new UsersPage(page)
        await usersPage.open()
        await expect(page).toHaveURL(`${baseUrl}/login.html`)
    })
})
