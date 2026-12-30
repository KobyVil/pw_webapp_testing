import { test } from '@playwright/test';
import { baseUrl, users } from '../consts';
import { LoginPage } from "../pages/login_page"
import { ProductPage } from "../pages/product_page"
import { UserType } from '../models/users_model';

test('verify totals in products page',async ({page}) => {
    await page.goto(baseUrl)
    const loginPage = new LoginPage(page)
    const user = users[UserType.Admin]
    await loginPage.performLogin(user.name, user.pswd)
    const productPage = new ProductPage(page)
    await productPage.header.navigateToProducts()
    await productPage.checkTotals({ total: 12, active: 10, outOfStock: 2, value: 9682.27 })
})
