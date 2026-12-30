export interface Product {
    name: string
    category: string
    price: number
    stock: number
    status: string
}

export interface ProductTotals {
    total: number
    active: number
    outOfStock: number
    value: number
}


export interface ProductForm {
    name: string
    category: string
    price: string
    stock: string
    active: boolean
}
