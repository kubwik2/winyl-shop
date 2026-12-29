import {
    createProduct,
    deleteProduct,
    findAll,
    findProductById,
    findGenres,
    updateProduct,
} from "../models/productModel.js";
import {AppError} from "../utils/AppError.js";

function formatProduct(product) {
    return {
        ...product,
        price: Number(product.price),
    };
}

function parseProductId(rawId) {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError('Nieprawidłowe ID produktu', 400);
    }
    return id;
}

function parseProductData(data = {}) {
    const title = typeof data.title === 'string' ? data.title.trim() : '';
    const artist = typeof data.artist === 'string' ? data.artist.trim() : '';
    const description = typeof data.description === 'string' ? data.description.trim() : '';

    if (!title) {
        throw new AppError('Tytuł płyty jest wymagany', 400);
    }
    if (!artist) {
        throw new AppError('Artysta jest wymagany', 400);
    }
    if (!description) {
        throw new AppError('Opis płyty jest wymagany', 400);
    }

    const year = Number(data.year);
    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
        throw new AppError('Rok wydania musi być liczbą całkowitą z zakresu 1900–2100', 400);
    }

    const price = Number(data.price);
    if (Number.isNaN(price) || price < 0) {
        throw new AppError('Cena musi być liczbą większą lub równą 0', 400);
    }

    const stock = data.stock !== undefined ? Number(data.stock) : 0;
    if (!Number.isInteger(stock) || stock < 0) {
        throw new AppError('Stan magazynowy musi być liczbą całkowitą większą lub równą 0', 400);
    }

    const genre = typeof data.genre === 'string' && data.genre.trim() ? data.genre.trim() : 'Inne';
    const features = data.features && typeof data.features === 'object' ? data.features : {};
    const cover = typeof data.cover === 'string' && data.cover.trim() ? data.cover.trim() : null;
    const featured = Boolean(data.featured);

    return {
        title,
        artist,
        genre,
        year,
        description,
        features,
        price,
        stock,
        cover,
        featured,
    };
}

export async function listProducts({search, genre, sort}) {
    const products = await findAll({search, genre, sort});
    return products.map(formatProduct);
}

export async function listGenres() {
    return await findGenres();
}

export async function getProductById(rawId) {
    const id = parseProductId(rawId);
    const product = await findProductById(id);
    if (!product) {
        throw new AppError('Nie znaleziono płyty o podanym ID', 404);
    }
    return formatProduct(product);
}

export async function addProduct(data) {
    const parsed = parseProductData(data);
    const created = await createProduct(parsed);
    return formatProduct(created);
}

export async function editProduct(rawId, data) {
    const id = parseProductId(rawId);
    const existing = await findProductById(id);
    if (!existing) {
        throw new AppError('Nie znaleziono płyty o podanym ID', 404);
    }
    const merged = parseProductData({
        ...existing,
        ...data,
    });
    const updated = await updateProduct(id, merged);
    return formatProduct(updated);
}

export async function removeProduct(rawId) {
    const id = parseProductId(rawId);
    const deleted = await deleteProduct(id);
    if (!deleted) {
        throw new AppError('Nie znaleziono płyty o podanym ID', 404);
    }
    return deleted;
}
