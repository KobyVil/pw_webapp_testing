import { expect, type Page, FrameLocator, Locator } from '@playwright/test';

// The subscribe form of frame.html: embedded in the playground and opened in a new tab.
export class EmailFormBlock {
    readonly email: Locator
    readonly subscribeBtn: Locator
    readonly result: Locator

    constructor(root: Page | FrameLocator) {
        this.email = root.getByLabel('Email')
        this.subscribeBtn = root.getByRole('button', { name: 'Subscribe' })
        this.result = root.getByTestId('frame-result')
    }

    async subscribe(email: string){
        console.log(`subscribing with email: ${email}`)
        await this.email.fill(email)
        await this.subscribeBtn.click()
    }

    async checkResult(text: string){
        console.log(`checking subscribe result`)
        await expect(this.result).toHaveText(text)
    }
}
