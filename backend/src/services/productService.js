import {findAll, findById, findGenres} from "../models/productModel.js";
import {AppError} from "../utils/AppError.js";

function formatProduct(product) {
    return {
        ...product,
        price: Number(product.price),
    };
}

export async function listProducts({search, genre, sort}) {
    const products = await findAll({search, genre, sort});
    return products.map(formatProduct);
}
export async function listGenres(){
    return await findGenres()
}
export async function getProductById(rawId){
    const id = Number(rawId);
    if(!Number.isInteger(id) || id <= 0){
        throw new AppError('Nieprawidłowe ID produktu',400)
    }
    const product = await findById(id)
    if(!product){
        throw new AppError('Nie znaleziono płyty o podanym ID', 404)
    }
    return formatProduct(product);
}