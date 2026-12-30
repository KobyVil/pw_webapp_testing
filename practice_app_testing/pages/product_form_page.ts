import { expect, type Page, Locator } from '@playwright/test';
import { baseUrl } from '../consts';
import { HeaderBlock } from '../blocks/header_block';
import { ProductForm } from '../models/product_model';

export class ProductFormPage{
    readonly header: HeaderBlock
    readonly page: Page
    readonly title: Locator
    readonly form: Locator
    readonly nameInput: Locator
    readonly categorySelect: Locator
    readonly priceInput: Locator
    readonly stockInput: Locator
    readonly activeCheckbox: Locator
    readonly saveBtn: Locator
    readonly cancelLink: Locator
    readonly errorMsg: Locator
    readonly nameError: Locator
    readonly categoryError: Locator
    readonly priceError: Locator
    readonly stockError: Locator

    constructor(page: Page){
        this.page = page
        this.header = new HeaderBlock(page)

        this.title = page.getByRole('heading', { level: 1 })
        this.form = page.locator('form')
        this.nameInput = page.getByLabel('Name')
        this.categorySelect = page.getByLabel('Category')
        this.priceInput = page.getByLabel('Price')
        this.stockInput = page.getByLabel('Stock')
        this.activeCheckbox = page.getByLabel('Active')
        this.saveBtn = page.getByRole('button', { name: 'Save' })
        this.cancelLink = page.getByRole('link', { name: 'Cancel' })

        this.errorMsg = page.getByRole('alert')
        this.nameError = page.locator('[data-error="name"]')
        this.categoryError = page.locator('[data-error="category"]')
        this.priceError = page.locator('[data-error="price"]')
        this.stockError = page.locator('[data-error="stock"]')
    }

    async open(id?: number){
        console.log(`opening product form, id: ${id ?? 'new'}`)
        await this.page.goto(`${baseUrl}/product-form.html${id ? `?id=${id}` : ''}`)
    }

    // Fills only the given fields, the rest stay as they are.
    async fillForm(product: Partial<ProductForm>){
        console.log(`filling product form: ${JSON.stringify(product)}`)
        if (product.name !== undefined) await this.nameInput.fill(product.name)
        if (product.category !== undefined) await this.categorySelect.selectOption(product.category)
        if (product.price !== undefined) await this.priceInput.fill(product.price)
        if (product.stock !== undefined) await this.stockInput.fill(product.stock)
        if (product.active !== undefined) await this.activeCheckbox.setChecked(product.active)
    }

    async save(){
        console.log(`saving product`)
        await this.saveBtn.click()
    }

    async cancel(){
        console.log(`cancelling product form`)
        await this.cancelLink.click()
    }

    async checkFormValues(product: ProductForm){
        console.log(`checking form values`)
        await expect(this.nameInput).toHaveValue(product.name)
        await expect(this.categorySelect).toHaveValue(product.category)
        await expect(this.priceInput).toHaveValue(product.price)
        await expect(this.stockInput).toHaveValue(product.stock)
        await expect(this.activeCheckbox).toBeChecked({ checked: product.active })
    }

    async checkFieldErrors(errors: { name?: string, category?: string, price?: string, stock?: string }){
        console.log(`checking field errors`)
        await expect(this.nameError).toHaveText(errors.name ?? '')
        await expect(this.categoryError).toHaveText(errors.category ?? '')
        await expect(this.priceError).toHaveText(errors.price ?? '')
        await expect(this.stockError).toHaveText(errors.stock ?? '')
    }
}
