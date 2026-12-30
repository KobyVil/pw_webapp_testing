import { test, expect, type Page, Locator } from '@playwright/test';
import { baseUrl } from '../consts';

export class HeaderBlock {
    readonly page: Page
    readonly dashboard: Locator
    readonly products: Locator
    readonly playground: Locator
    readonly users: Locator
    readonly who: Locator
    readonly logoutBtn: Locator
    
    constructor(page: Page) {
        this.page = page
        this.dashboard = page.locator('[href="/dashboard.html"]')
        this.products = page.locator('[href="/products.html"]')
        this.playground = page.locator('[href="/playground.html"]')
        this.users = page.locator('[href="/users.html"]')
        this.who = page.locator('[class="who"]')
        this.logoutBtn = page.getByRole('button', { name: 'Log out' })
    }

    async navigateToDashboard() {
        console.log('navigating to dashboard page')
        await this.dashboard.click()
    }

    async navigateToProducts() {
        console.log('navigating to products page')
        await this.products.click()
    }

    async navigateToUsers() {
        console.log('navigating to users page')
        await this.users.click()
    }

    async navigateToPlayground() {
        console.log('navigating to playground page')
        await this.playground.click()
    }

    async verifyLoggedInUser(user: string){
        console.log('verify correct user logged in')
        const usr: string = await this.who.innerText()
        console.log(`collected user: ${usr}`)
       expect(usr).toEqual(`${user} (${user})`)
    }

    async logout(){
        console.log('perform logout')
        await this.logoutBtn.click()
        await expect(this.page).toHaveURL(`${baseUrl}/login.html`)
    }
}