import {getProductById, listGenres, listProducts} from "../services/productService.js";

export async function getProducts(req, res, next) {
    const {search, genre, sort} = req.query;
    try {
        const products = await listProducts({search, genre, sort});
        return res.json(products);
    } catch (error) {
        next(error);
    }

}

export async function getGenres(req, res, next) {
    try {
        const genres = await listGenres();
        return res.json(genres);
    } catch (error) {
        next(error);
    }
}

export async function getProduct(req, res, next) {
    const {id} = req.params;
    try {
        const product = await getProductById(id);
        return res.json(product);
    } catch (error) {
        next(error);
    }
}