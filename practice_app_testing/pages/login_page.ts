import { test, expect, type Page, Locator } from '@playwright/test';
import { baseUrl } from '../consts';

export class LoginPage{
    readonly page: Page
    readonly username: Locator
    readonly password: Locator
    readonly signInBtn: Locator
    readonly errorMsg: Locator

    constructor(page: Page){
        this.page = page
        this.username = page.locator('[id="username"]')
        this.password = page.locator('[id="password"]')
        this.signInBtn = page.locator('[type="submit"]')
        this.errorMsg = page.locator('[class="error"]')
    }

    async performLogin(user: string, pass: string, checkLogin: boolean = true){
        console.log(`performing login`)
        await this.username.fill(user)
        await this.password.fill(pass)
        await this.signInBtn.click()
        if (checkLogin) {
            await expect(this.page).toHaveURL(`${baseUrl}/dashboard.html`)
        }
    }

    async checkErrorMessage(errMsg: string) {
        console.log(`check error message on incorrect login`)
        await expect(this.errorMsg.first()).toBeVisible()
        // Invalid username or password / This account is locked
        await expect(this.errorMsg).toHaveText(errMsg)
    }
}