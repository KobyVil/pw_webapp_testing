import { expect, type Page, Locator } from '@playwright/test';
import { HeaderBlock } from '../blocks/header_block';
import { Product, ProductTotals } from '../models/product_model';

export class ProductPage{
    readonly header: HeaderBlock
    readonly page: Page
    readonly title: Locator
    readonly searchInput: Locator
    readonly categorySelect: Locator
    readonly addProductLink: Locator
    readonly sortByName: Locator
    readonly sortByPrice: Locator
    readonly sortByStock: Locator
    readonly rows: Locator
    readonly emptyMsg: Locator
    readonly previousBtn: Locator
    readonly nextBtn: Locator
    readonly pageInfo: Locator
    readonly deleteDialog: Locator
    readonly deleteDialogText: Locator
    readonly cancelDeleteBtn: Locator
    readonly confirmDeleteBtn: Locator
    readonly toast: Locator

    constructor(page: Page){
        this.page = page
        this.header = new HeaderBlock(page)

        this.title = page.getByRole('heading', { name: 'Products' })
        this.searchInput = page.getByLabel('Search')
        this.categorySelect = page.getByLabel('Category')
        this.addProductLink = page.getByRole('link', { name: 'Add product' })

        this.sortByName = page.locator('[data-sort="name"]')
        this.sortByPrice = page.locator('[data-sort="price"]')
        this.sortByStock = page.locator('[data-sort="stock"]')

        this.rows = page.locator('tbody tr')
        this.emptyMsg = page.locator('[id="empty"]')

        this.previousBtn = page.getByRole('button', { name: 'Previous' })
        this.nextBtn = page.getByRole('button', { name: 'Next' })
        this.pageInfo = page.getByTestId('page-info')

        this.deleteDialog = page.getByRole('dialog')
        this.deleteDialogText = this.deleteDialog.locator('[id="dialog-text"]')
        this.cancelDeleteBtn = this.deleteDialog.getByRole('button', { name: 'Cancel' })
        this.confirmDeleteBtn = this.deleteDialog.getByRole('button', { name: 'Delete' })

        this.toast = page.locator('[class="toast"]')
    }

    productRow(name: string): Locator {
        return this.rows.filter({ has: this.page.getByRole('cell', { name, exact: true }) })
    }

    async waitForProductsLoaded(){
        console.log(`waiting for products to load`)
        await expect(this.pageInfo).toHaveText(/^Page \d+ of \d+/)
    }

    // Runs an action that reloads the table and waits for the products response.
    private async reloadTable(action: () => Promise<unknown>){
        const response = this.page.waitForResponse((res) => res.url().includes('/api/products?'))
        await action()
        await response
    }

    async search(text: string){
        console.log(`searching for: ${text}`)
        await this.reloadTable(() => this.searchInput.fill(text))
    }

    async filterByCategory(category: string){
        console.log(`filtering by category: ${category}`)
        await this.reloadTable(() => this.categorySelect.selectOption(category))
    }

    async sortBy(column: 'name' | 'price' | 'stock'){
        console.log(`sorting by ${column}`)
        const buttons = { name: this.sortByName, price: this.sortByPrice, stock: this.sortByStock }
        await this.reloadTable(() => buttons[column].click())
    }

    async goToNextPage(){
        console.log(`going to next page`)
        await this.reloadTable(() => this.nextBtn.click())
    }

    async goToPreviousPage(){
        console.log(`going to previous page`)
        await this.reloadTable(() => this.previousBtn.click())
    }

    async openAddProduct(){
        console.log(`opening add product form`)
        await this.addProductLink.click()
    }

    async openEditProduct(name: string){
        console.log(`opening edit form for: ${name}`)
        await this.productRow(name).getByRole('link', { name: 'Edit' }).click()
    }

    async deleteProduct(name: string, confirm: boolean = true){
        console.log(`deleting product: ${name}, confirm: ${confirm}`)
        await this.productRow(name).getByRole('button', { name: 'Delete' }).click()
        await expect(this.deleteDialogText).toContainText(name)
        if (confirm) {
            await this.reloadTable(() => this.confirmDeleteBtn.click())
        } else {
            await this.cancelDeleteBtn.click()
        }
        await expect(this.deleteDialog).toBeHidden()
    }

    // Collects the rows of every pagination page, starting from the first one.
    async getAllProducts(): Promise<Product[]> {
        console.log(`collecting products from all pages`)
        await this.waitForProductsLoaded()
        while (await this.previousBtn.isEnabled()) {
            await this.goToPreviousPage()
        }

        const products: Product[] = []
        const info = await this.pageInfo.innerText()
        const pages = Number(/of (\d+)/.exec(info)?.[1])

        for (let current = 1; current <= pages; current++) {
            await expect(this.pageInfo).toHaveText(new RegExp(`^Page ${current} of`))
            for (const row of await this.rows.all()) {
                const [name, category, price, stock, status] = await row.locator('td').allInnerTexts()
                products.push({ name, category, price: Number(price.replace('$', '')), stock: Number(stock), status })
            }
            if (current < pages) {
                await this.goToNextPage()
            }
        }
        return products
    }

    async getTotals(): Promise<ProductTotals> {
        const products = await this.getAllProducts()
        const value = products.reduce((sum, p) => sum + p.price * p.stock, 0)
        return {
            total: products.length,
            active: products.filter((p) => p.status === 'Active').length,
            outOfStock: products.filter((p) => p.stock === 0).length,
            value: Number(value.toFixed(2)),
        }
    }

    async checkTotals(expected: ProductTotals){
        console.log(`checking product totals`)
        const actual = await this.getTotals()
        expect(actual).toEqual(expected)
    }
}
