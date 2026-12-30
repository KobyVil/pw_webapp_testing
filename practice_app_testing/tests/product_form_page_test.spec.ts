import { test, expect } from '@playwright/test';
import { baseUrl, users } from '../consts';
import { LoginPage } from "../pages/login_page"
import { ProductPage } from "../pages/product_page"
import { ProductFormPage } from "../pages/product_form_page"
import { ProductForm } from '../models/product_model';
import { UserType } from '../models/users_model';

const newProduct: ProductForm = { name: 'Test Lamp', category: 'Home', price: '15.5', stock: '3', active: true }

test.describe('product form page', () => {
    let productForm: ProductFormPage
    let productPage: ProductPage

    test.beforeEach(async ({page}) => {
        await page.request.post('/api/reset')
        await page.goto(baseUrl)
        const loginPage = new LoginPage(page)
        const user = users[UserType.Admin]
        await loginPage.performLogin(user.name, user.pswd)
        productForm = new ProductFormPage(page)
        productPage = new ProductPage(page)
        await productForm.header.navigateToProducts()
        await productPage.waitForProductsLoaded()
    })

    // Restore the seed products, the dashboard and products tests depend on them.
    test.afterEach(async ({page}) => {
        await page.request.post('/api/reset')
    })

    test('add a new product', async ({page}) => {
        await productPage.openAddProduct()
        await expect(productForm.title).toHaveText('Add product')
        await productForm.fillForm(newProduct)
        await productForm.save()

        await expect(page).toHaveURL(`${baseUrl}/products.html?saved=new`)
        await expect(productPage.toast).toHaveText('Product added')
        await productPage.search(newProduct.name)
        await expect(productPage.productRow(newProduct.name).getByRole('cell'))
            .toContainText(['Test Lamp', 'Home', '$15.50', '3', 'Active'])
    })

    test('edit an existing product', async ({page}) => {
        await productPage.openEditProduct('Wireless Mouse')
        await expect(productForm.title).toHaveText('Edit product')
        await productForm.checkFormValues({ name: 'Wireless Mouse', category: 'Electronics', price: '24.99', stock: '40', active: true })
        await productForm.fillForm({ price: '30', stock: '5', active: false })
        await productForm.save()

        await expect(page).toHaveURL(`${baseUrl}/products.html?saved=edit`)
        await expect(productPage.toast).toHaveText('Product updated')
        await expect(productPage.productRow('Wireless Mouse').getByRole('cell'))
            .toContainText(['Wireless Mouse', 'Electronics', '$30.00', '5', 'Inactive'])
    })

    test('empty form shows all field errors', async ({page}) => {
        await productForm.open()
        await productForm.save()
        await productForm.checkFieldErrors({
            name: 'Name must be at least 3 characters',
            category: 'Choose a category',
            price: 'Price must be greater than 0',
            stock: 'Stock must be a whole number, 0 or more',
        })
        await expect(page).toHaveURL(`${baseUrl}/product-form.html`)
    })

    test('invalid values show field errors', async () => {
        await productForm.open()
        await productForm.fillForm({ name: 'ab', category: 'Toys', price: '0', stock: '-1' })
        await productForm.save()
        await productForm.checkFieldErrors({
            name: 'Name must be at least 3 characters',
            price: 'Price must be greater than 0',
            stock: 'Stock must be a whole number, 0 or more',
        })
    })

    test('cancel does not save the product', async ({page}) => {
        await productPage.openAddProduct()
        await productForm.fillForm(newProduct)
        await productForm.cancel()

        await expect(page).toHaveURL(`${baseUrl}/products.html`)
        await productPage.search(newProduct.name)
        await expect(productPage.emptyMsg).toBeVisible()
    })

    test('unknown product id shows an error', async () => {
        await productForm.open(999)
        await expect(productForm.errorMsg).toHaveText('Product not found')
        await expect(productForm.form).toBeHidden()
    })

    test('viewer has no permission to edit products', async () => {
        await productForm.header.logout()
        const loginPage = new LoginPage(productForm.page)
        const user = users[UserType.Viewer]
        await loginPage.performLogin(user.name, user.pswd)
        await productForm.open()
        await expect(productForm.errorMsg).toHaveText('You do not have permission to edit products')
        await expect(productForm.form).toBeHidden()
    })
})
