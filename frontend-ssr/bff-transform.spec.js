import { describe, it, expect } from 'vitest';

// ===== Test data =====
const mockAuthData = {
  user: { id: 1, name: 'Alice', email: 'alice@example.com', role: 'admin' },
};

const mockProductsData = {
  products: [
    { id: 1, name: 'Laptop Pro', price: 1299, category: 'electronics', description: 'High-performance laptop', image: '/img/laptop.jpg' },
    { id: 2, name: 'Wireless Mouse', price: 49, category: 'electronics', description: 'Ergonomic mouse', image: '/img/mouse.jpg' },
    { id: 3, name: 'Coffee Maker', price: 89, category: 'home', description: 'Automatic coffee maker', image: '/img/coffee.jpg' },
  ],
};

const mockEmptyAuth = {};
const mockEmptyProducts = { products: [] };

// ===== Functions under test (copied from BFF logic in server.js) =====
function transformForWeb(authData, productsData) {
  const user = authData?.user || null;
  const products = productsData?.products || [];
  return { user, products, title: 'MyTests Store' };
}

function transformForMobile(authData, productsData) {
  const user = authData?.user || null;
  const products = (productsData?.products || []).map(p => ({
    id: p.id,
    name: p.name,
    price: p.price,
    category: p.category,
  }));
  return {
    screen: 'home',
    user,
    products,
    meta: { title: 'MyTests Store', total: products.length },
  };
}

// ===== Tests =====
describe('transformForWeb', () => {
  it('should return full product data with user', () => {
    const result = transformForWeb(mockAuthData, mockProductsData);
    expect(result.user).toEqual(mockAuthData.user);
    expect(result.products).toHaveLength(3);
    expect(result.products[0]).toHaveProperty('description');
    expect(result.products[0]).toHaveProperty('image');
    expect(result.title).toBe('MyTests Store');
  });

  it('should handle missing auth data', () => {
    const result = transformForWeb(mockEmptyAuth, mockProductsData);
    expect(result.user).toBeNull();
    expect(result.products).toHaveLength(3);
  });

  it('should handle empty products', () => {
    const result = transformForWeb(mockAuthData, mockEmptyProducts);
    expect(result.user).toEqual(mockAuthData.user);
    expect(result.products).toEqual([]);
  });

  it('should handle completely empty data', () => {
    const result = transformForWeb({}, {});
    expect(result.user).toBeNull();
    expect(result.products).toEqual([]);
  });
});

describe('transformForMobile', () => {
  it('should return trimmed product data', () => {
    const result = transformForMobile(mockAuthData, mockProductsData);
    expect(result.screen).toBe('home');
    expect(result.user).toEqual(mockAuthData.user);
    expect(result.products).toHaveLength(3);
    // Mobile products should NOT have description or image
    expect(result.products[0]).not.toHaveProperty('description');
    expect(result.products[0]).not.toHaveProperty('image');
    // But should have id, name, price, category
    expect(result.products[0]).toHaveProperty('id');
    expect(result.products[0]).toHaveProperty('name');
    expect(result.products[0]).toHaveProperty('price');
    expect(result.products[0]).toHaveProperty('category');
  });

  it('should include meta with total count', () => {
    const result = transformForMobile(mockAuthData, mockProductsData);
    expect(result.meta.title).toBe('MyTests Store');
    expect(result.meta.total).toBe(3);
  });

  it('should handle missing auth gracefully', () => {
    const result = transformForMobile(mockEmptyAuth, mockProductsData);
    expect(result.user).toBeNull();
    expect(result.products).toHaveLength(3);
  });

  it('should return empty products array when no products', () => {
    const result = transformForMobile(mockAuthData, mockEmptyProducts);
    expect(result.products).toEqual([]);
    expect(result.meta.total).toBe(0);
  });

  it('should handle completely empty data', () => {
    const result = transformForMobile({}, {});
    expect(result.user).toBeNull();
    expect(result.products).toEqual([]);
    expect(result.meta.total).toBe(0);
  });
});

describe('Mobile vs Web transformation difference', () => {
  it('should produce different structures', () => {
    const web = transformForWeb(mockAuthData, mockProductsData);
    const mobile = transformForMobile(mockAuthData, mockProductsData);

    // Web has 'title', mobile has 'screen' and 'meta'
    expect(web).toHaveProperty('title');
    expect(web).not.toHaveProperty('screen');
    expect(mobile).toHaveProperty('screen');
    expect(mobile).toHaveProperty('meta');
    expect(mobile).not.toHaveProperty('title');

    // Mobile products are lighter
    const webKeys = Object.keys(web.products[0]);
    const mobileKeys = Object.keys(mobile.products[0]);
    expect(mobileKeys.length).toBeLessThan(webKeys.length);
  });
});
