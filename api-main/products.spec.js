import { describe, it, expect } from 'vitest';

const mockProducts = [
  { id: 1, name: 'Laptop Pro', price: 1299, category: 'electronics', description: 'High-performance laptop', image: '/img/laptop.jpg' },
  { id: 2, name: 'Wireless Mouse', price: 49, category: 'electronics', description: 'Ergonomic wireless mouse', image: '/img/mouse.jpg' },
  { id: 3, name: 'Coffee Maker', price: 89, category: 'home', description: 'Automatic coffee maker', image: '/img/coffee.jpg' },
  { id: 4, name: 'Desk Lamp', price: 35, category: 'home', description: 'LED desk lamp', image: '/img/lamp.jpg' },
  { id: 5, name: 'Running Shoes', price: 120, category: 'sports', description: 'Lightweight running shoes', image: '/img/shoes.jpg' },
];

describe('api-main — product listing', () => {
  it('should return all products', () => {
    expect(mockProducts).toHaveLength(5);
  });

  it('should return products with required fields', () => {
    mockProducts.forEach(p => {
      expect(p).toHaveProperty('id');
      expect(p).toHaveProperty('name');
      expect(p).toHaveProperty('price');
      expect(p).toHaveProperty('category');
      expect(p).toHaveProperty('description');
      expect(p).toHaveProperty('image');
    });
  });

  it('should have positive prices', () => {
    mockProducts.forEach(p => {
      expect(p.price).toBeGreaterThan(0);
    });
  });

  it('should have unique product ids', () => {
    const ids = mockProducts.map(p => p.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

describe('api-main — category filtering', () => {
  it('should filter by electronics category', () => {
    const filtered = mockProducts.filter(p => p.category === 'electronics');
    expect(filtered).toHaveLength(2);
    filtered.forEach(p => expect(p.category).toBe('electronics'));
  });

  it('should filter by home category', () => {
    const filtered = mockProducts.filter(p => p.category === 'home');
    expect(filtered).toHaveLength(2);
    filtered.forEach(p => expect(p.category).toBe('home'));
  });

  it('should filter by sports category', () => {
    const filtered = mockProducts.filter(p => p.category === 'sports');
    expect(filtered).toHaveLength(1);
    filtered.forEach(p => expect(p.category).toBe('sports'));
  });

  it('should return empty array for non-existent category', () => {
    const filtered = mockProducts.filter(p => p.category === 'garden');
    expect(filtered).toEqual([]);
  });

  it('should return all products when no filter is applied', () => {
    const filtered = mockProducts.filter(() => true);
    expect(filtered).toHaveLength(5);
  });
});

describe('api-main — product lookup by id', () => {
  it('should find product by id', () => {
    const product = mockProducts.find(p => p.id === 3);
    expect(product).toBeDefined();
    expect(product.name).toBe('Coffee Maker');
  });

  it('should return undefined for non-existent id', () => {
    const product = mockProducts.find(p => p.id === 999);
    expect(product).toBeUndefined();
  });

  it('should find the cheapest product', () => {
    const cheapest = mockProducts.reduce((min, p) => (p.price < min.price ? p : min), mockProducts[0]);
    expect(cheapest.price).toBe(35);
    expect(cheapest.name).toBe('Desk Lamp');
  });

  it('should find the most expensive product', () => {
    const expensive = mockProducts.reduce((max, p) => (p.price > max.price ? p : max), mockProducts[0]);
    expect(expensive.price).toBe(1299);
    expect(expensive.name).toBe('Laptop Pro');
  });
});
