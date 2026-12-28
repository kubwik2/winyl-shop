import {
    addProduct,
    editProduct,
    getProductById,
    listGenres,
    listProducts,
    removeProduct
} from "../services/productService.js";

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

export async function postProduct(req, res, next) {
    try {
        const product = await addProduct(req.body);
        return res.status(201).json(product);
    } catch (error) {
        next(error);
    }
}

export async function putProduct(req, res, next) {
    try {
        const product = await editProduct(req.params.id, req.body);
        return res.json(product);
    } catch (error) {
        next(error);
    }
}

export async function deleteProduct(req, res, next) {
    try {
        const product = await removeProduct(req.params.id);
        return res.json({message: 'Product deleted successfully.'});
    } catch (error) {
        next(error);
    }
}