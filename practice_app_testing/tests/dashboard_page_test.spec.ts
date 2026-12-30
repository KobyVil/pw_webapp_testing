import { test, expect } from '@playwright/test';
import { baseUrl, users } from '../consts';
import { LoginPage } from "../pages/login_page"
import { DashboardPage } from "../pages/dashboard_page"
import { UserType } from '../models/users_model';

test('verify data in dashboard page',async ({page}) => {
    await page.goto(baseUrl)
    const loginPage = new LoginPage(page)
    const user = users[UserType.Admin]
    await loginPage.performLogin(user.name, user.pswd)
    const dashboardPage = new DashboardPage(page)
    await dashboardPage.waitForCardsLoaded()
    await dashboardPage.checkTotalProducts(12)
    await dashboardPage.checkActiveProductsCount(10)
    await dashboardPage.checkOutOfStockCount(2)
    await dashboardPage.checkTotalInventory('9,682.27')
    await dashboardPage.header.logout()

})