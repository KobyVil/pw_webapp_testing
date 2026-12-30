import { test, expect, type Page, Locator } from '@playwright/test';
import { baseUrl } from '../consts';
import { HeaderBlock } from '../blocks/header_block';
HeaderBlock

export class DashboardPage{
    readonly header: HeaderBlock
    readonly page: Page
    readonly totalProducts: Locator
    readonly totalProductsCount: Locator
    readonly activeProducts: Locator
    readonly activeProductsCount: Locator
    readonly outOfStock: Locator
    readonly outOfStockCount: Locator
    readonly inventotyValue: Locator
    readonly inventotyValueCount: Locator
    readonly cards: Locator

    constructor(page: Page){
        this.page = page
        this.header = new HeaderBlock(page)

        this.totalProducts = page.getByTestId('stat-total')
        this.totalProductsCount = this.totalProducts.locator('.big')

        this.activeProducts = page.getByTestId('stat-active')
        this.activeProductsCount = this.activeProducts.locator('.big')

        this.outOfStock = page.getByTestId('stat-out-of-stock')
        this.outOfStockCount = this.outOfStock.locator('.big')

        this.inventotyValue = page.getByTestId('stat-value')
        this.inventotyValueCount = this.inventotyValue.locator('.big')

        this.cards = page.locator('[class="card"]')
    }

    async waitForCardsLoaded(num: number = 4){
        console.log(`waiting for all cards are loaded`)
        await expect(this.cards).toHaveCount(num)
    }

    async checkTotalProducts(num: number){
        console.log(`checking total products number`)
        await expect(this.totalProductsCount).toHaveText(String(num))
    }

    async checkActiveProductsCount(num: number){
        console.log(`checking active products number`)
        await expect(this.activeProductsCount).toHaveText(String(num))
    }

    async checkOutOfStockCount(num: number){
        console.log(`checking out of stock products number`)
        await expect(this.outOfStockCount).toHaveText(String(num))
    }

    async checkTotalInventory(str: string){
        console.log(`checking inventory value`)
        await expect(this.inventotyValueCount).toContainText(str)
    }
}