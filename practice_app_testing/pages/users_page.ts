import { expect, type Page, Locator } from '@playwright/test';
import { baseUrl } from '../consts';
import { HeaderBlock } from '../blocks/header_block';
import { UserRow } from '../models/users_model';

export class UsersPage{
    readonly header: HeaderBlock
    readonly page: Page
    readonly title: Locator
    readonly table: Locator
    readonly columnHeaders: Locator
    readonly rows: Locator
    readonly errorMsg: Locator

    constructor(page: Page){
        this.page = page
        this.header = new HeaderBlock(page)

        this.title = page.getByRole('heading', { name: 'Users' })
        this.table = page.getByRole('table')
        this.columnHeaders = page.getByRole('columnheader')
        this.rows = page.locator('tbody tr')
        this.errorMsg = page.getByRole('alert')
    }

    userRow(username: string): Locator {
        return this.rows.filter({ has: this.page.getByRole('cell', { name: username, exact: true }) })
    }

    async open(){
        console.log(`opening users page by url`)
        await this.page.goto(`${baseUrl}/users.html`)
    }

    async getAllUsers(): Promise<UserRow[]> {
        console.log(`collecting users from the table`)
        await expect(this.rows.first()).toBeVisible()
        const users: UserRow[] = []
        for (const row of await this.rows.all()) {
            const [username, role, locked] = await row.locator('td').allInnerTexts()
            users.push({ username, role, locked })
        }
        return users
    }

    async checkUsers(expected: UserRow[]){
        console.log(`checking users table`)
        const actual = await this.getAllUsers()
        expect(actual).toEqual(expected)
    }

    async checkUser(expected: UserRow){
        console.log(`checking user: ${expected.username}`)
        await expect(this.userRow(expected.username).getByRole('cell'))
            .toHaveText([expected.username, expected.role, expected.locked])
    }

    async checkAccessDenied(){
        console.log(`checking access is denied`)
        await expect(this.errorMsg).toHaveText('Access denied: admins only')
        await expect(this.table).toBeHidden()
    }
}
