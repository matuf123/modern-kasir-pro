import { Product } from './types';

export const products: Product[] = [
  {
    id: '1',
    name: 'Kopi Susu Gula Aren',
    price: 18000,
    category: 'Minuman',
    image: 'https://picsum.photos/seed/coffee/200/200',
    stock: 50,
  },
  {
    id: '2',
    name: 'Es Teh Manis',
    price: 5000,
    category: 'Minuman',
    image: 'https://picsum.photos/seed/icetea/200/200',
    stock: 100,
  },
  {
    id: '3',
    name: 'Nasi Goreng Spesial',
    price: 25000,
    category: 'Makanan',
    image: 'https://picsum.photos/seed/friedrice/200/200',
    stock: 30,
  },
  {
    id: '4',
    name: 'Ayam Goreng Penyet',
    price: 22000,
    category: 'Makanan',
    image: 'https://picsum.photos/seed/chicken/200/200',
    stock: 25,
  },
  {
    id: '5',
    name: 'Kentang Goreng',
    price: 12000,
    category: 'Snack',
    image: 'https://picsum.photos/seed/fries/200/200',
    stock: 40,
  },
  {
    id: '6',
    name: 'Roti Bakar Cokelat',
    price: 15000,
    category: 'Snack',
    image: 'https://picsum.photos/seed/toast/200/200',
    stock: 20,
  },
  {
    id: '7',
    name: 'Matcha Latte',
    price: 20000,
    category: 'Minuman',
    image: 'https://picsum.photos/seed/matcha/200/200',
    stock: 35,
  },
  {
    id: '8',
    name: 'Mie Goreng Telur',
    price: 15000,
    category: 'Makanan',
    image: 'https://picsum.photos/seed/noodle/200/200',
    stock: 45,
  },
];

export const categories = ['Semua', 'Makanan', 'Minuman', 'Snack'];
