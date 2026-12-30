import { expect, type Page, Locator } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { HeaderBlock } from '../blocks/header_block';
import { EmailFormBlock } from '../blocks/email_form_block';

export class PlaygroundPage{
    readonly header: HeaderBlock
    readonly page: Page
    readonly title: Locator
    readonly loadDataBtn: Locator
    readonly slowResult: Locator
    readonly alertBtn: Locator
    readonly confirmBtn: Locator
    readonly promptBtn: Locator
    readonly dialogResult: Locator
    readonly fileInput: Locator
    readonly fileList: Locator
    readonly exportBtn: Locator
    readonly dragChip: Locator
    readonly sourceZone: Locator
    readonly targetZone: Locator
    readonly hoverBtn: Locator
    readonly tooltip: Locator
    readonly newTabLink: Locator
    readonly delayedBtn: Locator
    readonly iframeForm: EmailFormBlock
    readonly shadowBtn: Locator
    readonly shadowResult: Locator

    constructor(page: Page){
        this.page = page
        this.header = new HeaderBlock(page)
        this.title = page.getByRole('heading', { name: 'Playground' })

        this.loadDataBtn = page.getByRole('button', { name: 'Load data' })
        this.slowResult = page.getByTestId('slow-result')

        this.alertBtn = page.getByRole('button', { name: 'Show alert' })
        this.confirmBtn = page.getByRole('button', { name: 'Show confirm' })
        this.promptBtn = page.getByRole('button', { name: 'Show prompt' })
        this.dialogResult = page.getByTestId('dialog-result')

        this.fileInput = page.getByLabel('Choose a file')
        this.fileList = page.getByTestId('file-list').getByRole('listitem')
        this.exportBtn = page.getByRole('button', { name: 'Export products CSV' })

        this.sourceZone = page.getByTestId('source')
        this.targetZone = page.getByTestId('target')
        this.dragChip = page.locator('[id="chip"]')

        this.hoverBtn = page.getByRole('button', { name: 'Hover me' })
        this.tooltip = page.getByText('Tooltip text')
        this.newTabLink = page.getByRole('link', { name: 'Open in new tab' })
        this.delayedBtn = page.getByRole('button', { name: 'Enabled after 3 seconds' })

        this.iframeForm = new EmailFormBlock(page.frameLocator('[title="Embedded form"]'))

        // Playwright locators pierce open shadow roots.
        this.shadowBtn = page.getByRole('button', { name: 'Shadow button' })
        this.shadowResult = page.locator('[id="shadow-host"] span')
    }

    async loadSlowData(){
        console.log(`loading slow data`)
        await this.loadDataBtn.click()
    }

    // Clicks the button, answers the native dialog and returns its message.
    private async answerDialog(button: Locator, accept: boolean, text?: string): Promise<string> {
        let message = ''
        this.page.once('dialog', async (dialog) => {
            message = dialog.message()
            if (accept) {
                await dialog.accept(text)
            } else {
                await dialog.dismiss()
            }
        })
        await button.click()
        return message
    }

    async showAlert(){
        console.log(`showing alert`)
        return this.answerDialog(this.alertBtn, true)
    }

    async showConfirm(accept: boolean){
        console.log(`showing confirm, accept: ${accept}`)
        return this.answerDialog(this.confirmBtn, accept)
    }

    // Pass null to cancel the prompt.
    async showPrompt(name: string | null){
        console.log(`showing prompt, answer: ${name}`)
        return this.answerDialog(this.promptBtn, name !== null, name ?? undefined)
    }

    async uploadFiles(files: { name: string, content: string }[]){
        console.log(`uploading ${files.length} files`)
        await this.fileInput.setInputFiles(
            files.map((f) => ({ name: f.name, mimeType: 'text/plain', buffer: Buffer.from(f.content) }))
        )
    }

    async exportProducts(): Promise<{ fileName: string, content: string }> {
        console.log(`exporting products CSV`)
        const downloadPromise = this.page.waitForEvent('download')
        await this.exportBtn.click()
        const download = await downloadPromise
        const content = await readFile(await download.path(), 'utf-8')
        return { fileName: download.suggestedFilename(), content }
    }

    async dragChipToTarget(){
        console.log(`dragging chip to the target zone`)
        await this.dragChip.dragTo(this.targetZone)
    }

    async hoverButton(){
        console.log(`hovering over the button`)
        await this.hoverBtn.hover()
    }

    async openNewTab(): Promise<Page> {
        console.log(`opening link in a new tab`)
        const tabPromise = this.page.context().waitForEvent('page')
        await this.newTabLink.click()
        return tabPromise
    }

    async waitForDelayedButton(){
        console.log(`waiting for the delayed button to be enabled`)
        await expect(this.delayedBtn).toBeEnabled()
    }

    async clickShadowButton(){
        console.log(`clicking the shadow DOM button`)
        await this.shadowBtn.click()
    }
}
