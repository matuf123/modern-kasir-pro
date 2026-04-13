/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  History, 
  Package, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  X, 
  CheckCircle2, 
  CreditCard, 
  Banknote, 
  QrCode,
  Printer,
  ChevronRight,
  Menu,
  Moon,
  Sun,
  LogOut,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { products as initialProducts, categories } from './data';
import { Product, CartItem, Transaction, View } from './types';

// Utils
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function App() {
  const [activeView, setActiveView] = useState<View>('pos');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'qris'>('cash');
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [showReceipt, setShowReceipt] = useState<Transaction | null>(null);

  // Derived state
  const filteredProducts = useMemo(() => {
    return initialProducts.filter((product) => {
      const matchesCategory = activeCategory === 'Semua' || product.category === activeCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cart]);

  const taxAmount = cartTotal * 0.11; // 11% PPN
  const grandTotal = cartTotal + taxAmount;

  // Actions
  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    toast.success(`${product.name} ditambahkan ke keranjang`);
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prevCart) => {
      return prevCart.map((item) => {
        if (item.id === productId) {
          const newQuantity = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQuantity };
        }
        return item;
      });
    });
  };

  const handleCheckout = () => {
    const paid = parseFloat(amountPaid) || 0;
    if (paymentMethod === 'cash' && paid < grandTotal) {
      toast.error('Jumlah pembayaran kurang');
      return;
    }

    const newTransaction: Transaction = {
      id: `TRX-${Date.now()}`,
      date: new Date(),
      items: [...cart],
      total: grandTotal,
      subtotal: cartTotal,
      tax: taxAmount,
      paymentMethod,
      amountPaid: paymentMethod === 'cash' ? paid : grandTotal,
      change: paymentMethod === 'cash' ? paid - grandTotal : 0,
    };

    setTransactions((prev) => [newTransaction, ...prev]);
    setCart([]);
    setShowCheckout(false);
    setAmountPaid('');
    setShowReceipt(newTransaction);
    toast.success('Transaksi Berhasil');
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] dark:bg-[#0F172A] text-[#1E293B] dark:text-[#F8FAFC] overflow-hidden">
      <Toaster position="top-center" richColors />
      
      {/* Sidebar */}
      <motion.aside 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-20 lg:w-64 border-r border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#1E293B] flex flex-col items-center lg:items-stretch py-6"
      >
        <div className="flex items-center gap-3 px-6 mb-10">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-none">
            <ShoppingCart className="text-white w-6 h-6" />
          </div>
          <h1 className="hidden lg:block font-bold text-xl tracking-tight">ProKasir</h1>
        </div>

        <nav className="flex-1 px-3 space-y-2">
          <NavItem 
            active={activeView === 'pos'} 
            onClick={() => setActiveView('pos')} 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard Point" 
          />
          <NavItem 
            active={activeView === 'transactions'} 
            onClick={() => setActiveView('transactions')} 
            icon={<History size={20} />} 
            label="Riwayat" 
          />
          <NavItem 
            active={activeView === 'inventory'} 
            onClick={() => setActiveView('inventory')} 
            icon={<Package size={20} />} 
            label="Inventaris" 
          />
        </nav>

        <div className="px-3 pt-6 border-t border-[#E2E8F0] dark:border-[#1E293B]">
          <NavItem 
            active={false}
            onClick={() => toast.info('Fitur Logout akan hadir segera')} 
            icon={<LogOut size={20} />} 
            label="Keluar" 
            danger
          />
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full bg-[#fdfdfd] dark:bg-[#0F172A] overflow-hidden">
        {/* Header */}
        <header className="h-20 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-white/80 dark:bg-[#1E293B]/80 backdrop-blur-md flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4 flex-1">
            <h2 className="text-lg font-semibold min-w-max hidden md:block">
              {activeView === 'pos' && 'Point of Sale'}
              {activeView === 'transactions' && 'Riwayat Transaksi'}
              {activeView === 'inventory' && 'Inventaris Produk'}
            </h2>
            {activeView === 'pos' && (
              <div className="relative max-w-md w-full ml-8">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input 
                  placeholder="Cari menu..." 
                  className="pl-10 h-10 bg-muted/50 border-none shadow-none focus-visible:ring-1 focus-visible:ring-indigo-500 rounded-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Kasir Aktif</p>
              <p className="text-sm font-semibold">Ilham Muzakky</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border-2 border-white shadow-sm">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Ilham" alt="Avatar" referrerPolicy="no-referrer" />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* POS View */}
          {activeView === 'pos' && (
            <>
              <div className="flex-1 p-6 overflow-hidden flex flex-col">
                <div className="mb-6">
                  <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
                    <ScrollArea className="w-full whitespace-nowrap">
                        <TabsList className="bg-transparent gap-2 h-auto p-0">
                        {categories.map(cat => (
                            <TabsTrigger 
                                key={cat} 
                                value={cat}
                                className="px-6 py-2.5 rounded-full border border-slate-200 dark:border-slate-800 data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:border-indigo-600 transition-all shadow-sm"
                            >
                            {cat}
                            </TabsTrigger>
                        ))}
                        </TabsList>
                    </ScrollArea>
                  </Tabs>
                </div>

                <ScrollArea className="flex-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 pr-4 pb-8">
                    <AnimatePresence mode="popLayout">
                      {filteredProducts.map((product) => (
                        <motion.div
                          layout
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.9, opacity: 0 }}
                          key={product.id}
                        >
                          <Card 
                            className="group overflow-hidden border-none shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 cursor-pointer h-full flex flex-col"
                            onClick={() => addToCart(product)}
                          >
                            <div className="relative h-40 overflow-hidden">
                              <img 
                                src={product.image} 
                                alt={product.name} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute top-2 right-2">
                                <Badge className="bg-white/90 text-slate-900 border-none shadow-sm backdrop-blur">
                                  {product.category}
                                </Badge>
                              </div>
                            </div>
                            <CardContent className="p-4 flex-1">
                              <h3 className="font-bold text-sm mb-1 leading-snug">{product.name}</h3>
                              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                                {formatCurrency(product.price)}
                              </p>
                            </CardContent>
                            <CardFooter className="p-4 pt-0">
                                <Button variant="outline" className="w-full rounded-xl border-slate-200 dark:border-slate-800 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    <Plus size={16} className="mr-2" />
                                    Tambah
                                </Button>
                            </CardFooter>
                          </Card>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </ScrollArea>
              </div>

              {/* Cart Section */}
              <div className="w-[400px] bg-white border-l border-[#E2E8F0] flex flex-col h-full shadow-2xl z-20">
                <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg">Pesanan Aktif</h3>
                    <p className="text-xs text-muted-foreground">{cart.length} menu dipilih</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-xl"
                    onClick={() => setCart([])}
                  >
                    <Trash2 size={20} />
                  </Button>
                </div>

                <div className="flex-1 overflow-hidden">
                  <ScrollArea className="h-full p-6">
                    <AnimatePresence mode="popLayout">
                      {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center pt-20">
                          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-4 text-indigo-200">
                            <ShoppingCart size={40} />
                          </div>
                          <p className="text-muted-foreground font-medium">Belum ada item</p>
                          <p className="text-xs text-muted-foreground px-10">Pilih menu di sebelah kiri untuk ditambahkan ke keranjang</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {cart.map((item) => (
                            <motion.div
                              layout
                              initial={{ x: 20, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              exit={{ x: -20, opacity: 0 }}
                              key={item.id}
                              className="flex items-center gap-4 group"
                            >
                              <div className="w-12 h-12 rounded-xl overflow-hidden shadow-sm">
                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-sm truncate">{item.name}</h4>
                                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">{formatCurrency(item.price)}</p>
                              </div>
                              <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg">
                                <button 
                                  onClick={() => updateQuantity(item.id, -1)}
                                  className="w-6 h-6 flex items-center justify-center hover:bg-white rounded shadow-sm text-slate-500"
                                >
                                  <Minus size={12} />
                                </button>
                                <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                                <button 
                                  onClick={() => updateQuantity(item.id, 1)}
                                  className="w-6 h-6 flex items-center justify-center hover:bg-white rounded shadow-sm text-slate-500"
                                >
                                  <Plus size={12} />
                                </button>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </AnimatePresence>
                  </ScrollArea>
                </div>

                <div className="p-6 bg-slate-50 border-t border-[#E2E8F0] space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-semibold">{formatCurrency(cartTotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">PPN (11%)</span>
                      <span className="font-semibold">{formatCurrency(taxAmount)}</span>
                    </div>
                  </div>
                  <Separator className="bg-slate-200" />
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-500">Total Akhir</span>
                    <span className="text-2xl font-black text-indigo-600">{formatCurrency(grandTotal)}</span>
                  </div>

                  <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
                    <DialogTrigger asChild>
                      <Button disabled={cart.length === 0} className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-lg font-bold shadow-lg shadow-indigo-200">
                        Bayar Sekarang
                        <ArrowRight size={20} className="ml-2" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-3xl">
                      <div className="p-8 space-y-8">
                        <DialogHeader>
                          <DialogTitle className="text-2xl font-bold">Pilih Pembayaran</DialogTitle>
                          <DialogDescription>
                            Total tagihan: <span className='font-bold text-indigo-600'>{formatCurrency(grandTotal)}</span>
                          </DialogDescription>
                        </DialogHeader>

                        <div className="grid grid-cols-3 gap-4">
                          <PaymentOption 
                            active={paymentMethod === 'cash'} 
                            onClick={() => setPaymentMethod('cash')} 
                            icon={<Banknote size={24} />} 
                            label="Tunai" 
                          />
                          <PaymentOption 
                            active={paymentMethod === 'card'} 
                            onClick={() => setPaymentMethod('card')} 
                            icon={<CreditCard size={24} />} 
                            label="Kartu" 
                          />
                          <PaymentOption 
                            active={paymentMethod === 'qris'} 
                            onClick={() => setPaymentMethod('qris')} 
                            icon={<QrCode size={24} />} 
                            label="QRIS" 
                          />
                        </div>

                        {paymentMethod === 'cash' && (
                          <div className="space-y-4 pt-4">
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold">Uang Diterima</Label>
                              <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">Rp</span>
                                <Input 
                                  placeholder="0"
                                  type="number"
                                  className="h-14 pl-12 text-xl font-bold rounded-2xl border-2 focus-visible:ring-indigo-500"
                                  value={amountPaid}
                                  onChange={(e) => setAmountPaid(e.target.value)}
                                  autoFocus
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              {[50000, 100000, 150000].map(val => (
                                <Button 
                                  key={val} 
                                  variant="outline" 
                                  className="rounded-xl font-semibold"
                                  onClick={() => setAmountPaid(val.toString())}
                                >
                                  {formatCurrency(val)}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col gap-3">
                          <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                            <span className="text-sm font-medium text-slate-500">Kembalian</span>
                            <span className="text-xl font-black text-emerald-600">
                              {paymentMethod === 'cash' 
                                ? formatCurrency(Math.max(0, (parseFloat(amountPaid) || 0) - grandTotal))
                                : formatCurrency(0)
                              }
                            </span>
                          </div>
                          
                          <Button 
                            className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-lg font-bold" 
                            onClick={handleCheckout}
                          >
                            Konfirmasi Pembayaran
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </>
          )}

          {/* Transactions View */}
          {activeView === 'transactions' && (
            <div className="flex-1 p-8 overflow-hidden">
                <Card className="border-none shadow-sm h-full flex flex-col overflow-hidden rounded-3xl">
                    <CardHeader className="p-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-2xl font-bold">Data Penjualan</CardTitle>
                                <CardDescription>Kelola dan pantau semua transaksi hari ini</CardDescription>
                            </div>
                            <Button variant="outline" className="rounded-xl">Unduh Laporan (CSV)</Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-hidden">
                        <ScrollArea className="h-full px-8">
                            <Table>
                                <TableHeader>
                                    <TableRow className="hover:bg-transparent border-slate-100">
                                        <TableHead className="py-4">No. Transaksi</TableHead>
                                        <TableHead className="py-4">Tanggal & Waktu</TableHead>
                                        <TableHead className="py-4">Metode</TableHead>
                                        <TableHead className="py-4 text-right">Total</TableHead>
                                        <TableHead className="py-4 text-center">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transactions.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-64 text-center">
                                                <div className="flex flex-col items-center justify-center text-muted-foreground">
                                                    <History size={48} className="mb-4 opacity-10" />
                                                    <p>Belum ada data transaksi</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        transactions.map((trx) => (
                                            <TableRow key={trx.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors">
                                                <TableCell className="font-bold py-5">{trx.id}</TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {format(trx.date, 'dd MMM yyyy, HH:mm', { locale: idLocale })}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="secondary" className="uppercase text-[10px] font-bold tracking-wider">
                                                        {trx.paymentMethod}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right font-black text-indigo-600">
                                                    {formatCurrency(trx.total)}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        className="rounded-lg h-9 w-9 p-0"
                                                        onClick={() => setShowReceipt(trx)}
                                                    >
                                                        <Printer size={16} />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
          )}

          {/* Inventory View */}
          {activeView === 'inventory' && (
            <div className="flex-1 p-8 overflow-hidden">
                 <Card className="border-none shadow-sm h-full flex flex-col overflow-hidden rounded-3xl">
                    <CardHeader className="p-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-2xl font-bold">Inventaris Produk</CardTitle>
                                <CardDescription>Pantau ketersediaan stok menu Anda</CardDescription>
                            </div>
                            <Button className="rounded-xl bg-indigo-600">Tambah Menu Baru</Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-hidden">
                        <ScrollArea className="h-full px-8">
                             <Table>
                                <TableHeader>
                                    <TableRow className="hover:bg-transparent border-slate-100">
                                        <TableHead className="py-4">Produk</TableHead>
                                        <TableHead className="py-4">Kategori</TableHead>
                                        <TableHead className="py-4 text-right">Harga</TableHead>
                                        <TableHead className="py-4 text-center">Stok</TableHead>
                                        <TableHead className="py-4 text-center">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {initialProducts.map((p) => (
                                        <TableRow key={p.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors">
                                            <TableCell className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                                                        <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                                    </div>
                                                    <span className="font-bold">{p.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className="rounded-full px-3">{p.category}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right font-medium">
                                                {formatCurrency(p.price)}
                                            </TableCell>
                                            <TableCell className="text-center font-bold">
                                                {p.stock}
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Badge className={p.stock > 10 ? 'bg-emerald-500' : 'bg-amber-500'}>
                                                    {p.stock > 10 ? 'Tersedia' : 'Hampir Habis'}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
          )}
        </div>
      </main>

      {/* Receipt Dialog */}
      <Dialog open={!!showReceipt} onOpenChange={() => setShowReceipt(null)}>
        <DialogContent className="max-w-[400px] rounded-3xl p-8">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center">
              <CheckCircle2 size={40} />
            </div>
            <div className="space-y-1">
                <DialogTitle className="text-2xl font-black">Pembayaran Berhasil!</DialogTitle>
                <p className="text-sm text-muted-foreground">{showReceipt?.id}</p>
            </div>
          </div>

          <div className="my-8 border-y-2 border-dashed border-slate-100 py-6 space-y-4">
            {showReceipt?.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-slate-600">{item.name} x{item.quantity}</span>
                <span className="font-bold">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
            <Separator className="bg-slate-100" />
            <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-bold">{formatCurrency(showReceipt?.subtotal || 0)}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-slate-500">PPN (11%)</span>
                    <span className="font-bold">{formatCurrency(showReceipt?.tax || 0)}</span>
                </div>
                <div className="flex justify-between text-lg pt-2">
                    <span className="font-black text-slate-900">Total</span>
                    <span className="font-black text-indigo-600">{formatCurrency(showReceipt?.total || 0)}</span>
                </div>
            </div>
          </div>

          <div className="space-y-3">
            <Button className="w-full h-12 rounded-xl bg-indigo-600 font-bold" onClick={() => window.print()}>
               <Printer size={18} className="mr-2" />
               Cetak Struk
            </Button>
            <Button variant="outline" className="w-full h-12 rounded-xl font-bold" onClick={() => setShowReceipt(null)}>
               Tutup
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Subcomponents
function NavItem({ active, onClick, icon, label, danger }: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ReactNode; 
  label: string;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group
        ${active 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
          : danger 
            ? 'text-red-500 hover:bg-red-50 hover:text-red-600'
            : 'text-slate-500 hover:bg-indigo-50 hover:text-indigo-600'
        }
      `}
    >
      <span className={`${active ? 'text-white' : ''}`}>{icon}</span>
      <span className="hidden lg:block font-bold text-sm">{label}</span>
      {active && <motion.div layoutId="nav-pill" className="hidden lg:block ml-auto"><ChevronRight size={16} /></motion.div>}
    </button>
  );
}

function PaymentOption({ active, onClick, icon, label }: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ReactNode; 
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all gap-2
        ${active 
          ? 'border-indigo-600 bg-indigo-50 text-indigo-600 ring-4 ring-indigo-50' 
          : 'border-slate-100 hover:border-slate-200 text-slate-500'
        }
      `}
    >
      {icon}
      <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}
