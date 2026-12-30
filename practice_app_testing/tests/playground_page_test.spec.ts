import { test, expect } from '@playwright/test';
import { baseUrl, users } from '../consts';
import { LoginPage } from "../pages/login_page"
import { PlaygroundPage } from "../pages/playground_page"
import { EmailFormBlock } from '../blocks/email_form_block';
import { UserType } from '../models/users_model';

test.describe('playground page', () => {
    let playground: PlaygroundPage

    test.beforeEach(async ({page}) => {
        await page.goto(baseUrl)
        const loginPage = new LoginPage(page)
        const user = users[UserType.Admin]
        await loginPage.performLogin(user.name, user.pswd)
        playground = new PlaygroundPage(page)
        await playground.header.navigateToPlayground()
        await expect(playground.title).toBeVisible()
    })

    test('slow data is loaded', async () => {
        await playground.loadSlowData()
        await expect(playground.slowResult).toHaveText('Data loaded')
    })

    test('alert dialog', async () => {
        expect(await playground.showAlert()).toBe('This is an alert')
        await expect(playground.dialogResult).toHaveText('Alert closed')
    })

    test('confirm dialog - accept and cancel', async () => {
        expect(await playground.showConfirm(true)).toBe('Proceed?')
        await expect(playground.dialogResult).toHaveText('Confirmed')
        await playground.showConfirm(false)
        await expect(playground.dialogResult).toHaveText('Cancelled')
    })

    test('prompt dialog - name and cancel', async () => {
        expect(await playground.showPrompt('Dana')).toBe('What is your name?')
        await expect(playground.dialogResult).toHaveText('Hello, Dana')
        await playground.showPrompt(null)
        await expect(playground.dialogResult).toHaveText('No name given')
    })

    test('upload multiple files', async () => {
        await playground.uploadFiles([
            { name: 'first.txt', content: 'hello' },
            { name: 'second.txt', content: 'hello world' },
        ])
        await expect(playground.fileList).toHaveText(['first.txt (5 bytes)', 'second.txt (11 bytes)'])
    })

    test('export products CSV', async ({page}) => {
        await page.request.post('/api/reset')
        const { fileName, content } = await playground.exportProducts()
        const lines = content.split('\n')
        expect(fileName).toBe('products.csv')
        expect(lines).toHaveLength(13)
        expect(lines[0]).toBe('id,name,category,price,stock')
        expect(lines[1]).toBe('1,"Wireless Mouse",Electronics,24.99,40')
    })

    test('drag and drop', async () => {
        await expect(playground.sourceZone).toContainText('Drag me')
        await playground.dragChipToTarget()
        await expect(playground.targetZone).toContainText('Drag me')
        await expect(playground.sourceZone).not.toContainText('Drag me')
    })

    test('tooltip on hover', async () => {
        await expect(playground.tooltip).toBeHidden()
        await playground.hoverButton()
        await expect(playground.tooltip).toBeVisible()
    })

    test('open link in a new tab', async () => {
        const tab = await playground.openNewTab()
        await expect(tab).toHaveURL(`${baseUrl}/frame.html`)
        const form = new EmailFormBlock(tab)
        await form.subscribe('tab@example.com')
        await form.checkResult('Subscribed: tab@example.com')
        await tab.close()
    })

    test('delayed button gets enabled', async () => {
        await expect(playground.delayedBtn).toBeDisabled()
        await playground.waitForDelayedButton()
    })

    test('iframe form - valid and invalid email', async () => {
        await playground.iframeForm.subscribe('qa@example.com')
        await playground.iframeForm.checkResult('Subscribed: qa@example.com')
        await playground.iframeForm.subscribe('not-an-email')
        await playground.iframeForm.checkResult('Invalid email')
    })

    test('shadow DOM button', async () => {
        await playground.clickShadowButton()
        await expect(playground.shadowResult).toHaveText('Clicked inside shadow')
    })
})
