import { test, expect } from '@playwright/test';
import { baseUrl, users } from '../consts';
import { LoginPage } from "../pages/login_page"
import { UserType } from '../models/users_model';



test('login with admin',async ({page}) => {
    await page.goto(baseUrl)
    const loginPage = new LoginPage(page)
    const user = users[UserType.Admin]
    await loginPage.performLogin(user.name, user.pswd)
})

test('login with viewer',async ({page}) => {
    await page.goto(baseUrl)
    const loginPage = new LoginPage(page)
    const user = users[UserType.Viewer]
    await loginPage.performLogin(user.name, user.pswd)
})

test('login with blocked' ,async ({page}) => {
    await page.goto(baseUrl)
    const loginPage = new LoginPage(page)
    const user = users[UserType.Blocked]
    await loginPage.performLogin(user.name, user.pswd, false)
    await loginPage.checkErrorMessage('This account is locked')
})