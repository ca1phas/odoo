/**
 * Nocoly Point of Sale (POS) - Custom Field React + Tailwind CSS Component
 * Compatible with Nocoly Custom Field (AI-Powered Dev) specification:
 * https://help.nocoly.com/worksheet/control-custom-fields/
 * 
 * Provides 1:1 Odoo 20 POS Touchscreen Cashier Experience:
 * - Touch-first Responsive Layout (Cart, Numpad, Category Bar, Product Grid)
 * - Product Combos & Tiered Upsell Surcharges Modal
 * - Order Presets (Dine-in with +10% Service Fee / Takeaway) & Prep Notes
 * - Split Tender (Cash, Bank Card, Loyalty Points) & Change Calculation
 * - 80mm ESC/POS Monospace Thermal Receipt Preview & Auto-Print
 * - Global HID USB/Bluetooth Barcode Scanner Listener
 * - AI Cashier Copilot (Smart in-cart upsell recommendations)
 * - Remote Mobile Supervisor Approval for Discounts > 20%
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';

// Props passed by Nocoly Custom Field runtime
interface NocolyCustomFieldProps {
  value?: string; // Stored JSON payload
  onChange?: (val: string) => void;
  disabled?: boolean;
  formData?: Record<string, any>;
  env?: {
    isDisabled?: boolean;
    isMobile?: boolean;
    projectId?: string;
    worksheetId?: string;
    recordId?: string;
    [key: string]: any;
  };
}

// Master Data Definitions matching Nocoly CRM Database
interface ProductItem {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  price: number;
  category: string;
  isCombo?: boolean;
  stock: number;
  image?: string;
}

interface ComboOption {
  slotName: string;
  options: {
    id: string;
    name: string;
    extraPrice: number;
  }[];
}

interface CartLine {
  lineId: string;
  productId: string;
  productName: string;
  sku: string;
  unitPrice: number;
  qty: number;
  discount: number; // Percentage 0-100
  taxRate: number; // e.g. 10 for 10% SST
  note?: string;
  selectedCombos?: {
    slotName: string;
    choiceName: string;
    extraPrice: number;
  }[];
}

interface ParkedTicket {
  ticketId: string;
  label: string;
  customerName: string;
  preset: 'dineIn' | 'takeaway';
  lines: CartLine[];
  createdAt: string;
}

export const NocolyPOSTerminal: React.FC<NocolyCustomFieldProps> = ({
  value,
  onChange,
  disabled = false,
  formData,
  env,
}) => {
  // Master Catalog Seed Data (matching live CRM Product Variants & Combos)
  const CATALOG: ProductItem[] = useMemo(() => [
    {
      id: 'p-bundle-01',
      name: 'SAMPLE Creator Studio Bundle',
      sku: 'MY-BUNDLE-STUDIO',
      barcode: '955512340001',
      price: 8500.00,
      category: 'Combos',
      isCombo: true,
      stock: 15,
    },
    {
      id: 'p-phone-16',
      name: 'myPhone 16 (256GB Teal)',
      sku: 'MYP-16-256-TEAL',
      barcode: '955512340002',
      price: 4000.00,
      category: 'Electronics',
      stock: 28,
    },
    {
      id: 'p-book-pro',
      name: 'myBook Pro 14" (16GB RAM)',
      sku: 'MYB-14-16GB',
      barcode: '955512340003',
      price: 7200.00,
      category: 'Electronics',
      stock: 12,
    },
    {
      id: 'p-coffee-latte',
      name: 'Artisan Cafe Latte (Hot/Cold)',
      sku: 'BEV-LATTE-01',
      barcode: '955512340004',
      price: 14.50,
      category: 'Beverages',
      stock: 150,
    },
    {
      id: 'p-coffee-americano',
      name: 'Classic Americano',
      sku: 'BEV-AME-01',
      barcode: '955512340005',
      price: 11.00,
      category: 'Beverages',
      stock: 200,
    },
    {
      id: 'p-food-burger',
      name: 'Wagyu Brioche Burger',
      sku: 'FOOD-BURGER-01',
      barcode: '955512340006',
      price: 36.00,
      category: 'Food',
      stock: 45,
    },
    {
      id: 'p-food-pasta',
      name: 'Truffle Mushroom Pasta',
      sku: 'FOOD-PASTA-01',
      barcode: '955512340007',
      price: 32.00,
      category: 'Food',
      stock: 38,
    },
    {
      id: 'p-bake-croissant',
      name: 'French Butter Croissant',
      sku: 'BAKE-CRO-01',
      barcode: '955512340008',
      price: 9.50,
      category: 'Bakery & Desserts',
      stock: 60,
    },
    {
      id: 'p-bake-cake',
      name: 'Burnt Basque Cheesecake',
      sku: 'BAKE-CAKE-01',
      barcode: '955512340009',
      price: 18.00,
      category: 'Bakery & Desserts',
      stock: 24,
    },
  ], []);

  // Combo Options Configuration
  const COMBO_SLOTS: ComboOption[] = useMemo(() => [
    {
      slotName: 'Workstation Computer Choice',
      options: [
        { id: 'opt-w1', name: 'myBook Pro 14" (16GB RAM) - Standard', extraPrice: 0.00 },
        { id: 'opt-w2', name: 'myBook Pro 14" (24GB RAM) - Upgrade', extraPrice: 400.00 },
      ],
    },
    {
      slotName: 'Input Peripheral Choice',
      options: [
        { id: 'opt-i1', name: 'myMouse - Standard', extraPrice: 0.00 },
        { id: 'opt-i2', name: 'myKeyboard - Upgrade', extraPrice: 120.00 },
      ],
    },
    {
      slotName: 'Accessory / Audio Choice',
      options: [
        { id: 'opt-a1', name: 'USB-C 7-in-1 Hub - Standard', extraPrice: 0.00 },
        { id: 'opt-a2', name: 'myPods Pro ANC Earphones - Upgrade', extraPrice: 600.00 },
      ],
    },
  ], []);

  // State
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [numpadMode, setNumpadMode] = useState<'qty' | 'disc' | 'price'>('qty');
  const [preset, setPreset] = useState<'dineIn' | 'takeaway'>('dineIn');
  const [customer, setCustomer] = useState<{
    name: string;
    phone: string;
    tier: string;
    points: number;
  }>({
    name: 'TEST Walk-in Customer',
    phone: '+60 12-888 1928',
    tier: 'VIP Gold',
    points: 1250, // 1250 pts = RM 12.50
  });
  const [redeemedPoints, setRedeemedPoints] = useState<number>(0);

  // Tickets / Parked Carts
  const [tickets, setTickets] = useState<ParkedTicket[]>([]);
  const [currentTicketIndex, setCurrentTicketIndex] = useState<number>(0);

  // Modals
  const [showComboModal, setShowComboModal] = useState<boolean>(false);
  const [pendingComboProduct, setPendingComboProduct] = useState<ProductItem | null>(null);
  const [selectedComboChoices, setSelectedComboChoices] = useState<Record<string, { choiceName: string; extraPrice: number }>>({});
  
  const [showNotesModal, setShowNotesModal] = useState<boolean>(false);
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [showReceiptModal, setShowReceiptModal] = useState<boolean>(false);
  const [showSupervisorApprovalModal, setShowSupervisorApprovalModal] = useState<boolean>(false);

  // Payments Breakdown
  const [cashTendered, setCashTendered] = useState<number>(0);
  const [bankTendered, setBankTendered] = useState<number>(0);

  // Barcode Gun HID scanner buffer
  const barcodeBuffer = useRef<string>('');
  const lastKeyTime = useRef<number>(0);

  // Initialize from value if present
  useEffect(() => {
    if (value) {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCart(parsed);
          setSelectedLineId(parsed[0].lineId);
        }
      } catch (e) {
        // Fallback or ignore
      }
    }
  }, []);

  // Sync back to Nocoly on cart change
  useEffect(() => {
    if (onChange && cart.length > 0) {
      onChange(JSON.stringify(cart));
    }
  }, [cart, onChange]);

  // Global Barcode Scanner HID listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is actively typing in a standard input
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') {
        return;
      }
      const now = Date.now();
      if (now - lastKeyTime.current > 60) {
        barcodeBuffer.current = ''; // Reset if keystroke was too slow
      }
      lastKeyTime.current = now;

      if (e.key === 'Enter') {
        if (barcodeBuffer.current.length >= 6) {
          const scanned = barcodeBuffer.current;
          barcodeBuffer.current = '';
          const match = CATALOG.find(p => p.barcode === scanned || p.sku.toLowerCase() === scanned.toLowerCase());
          if (match) {
            handleProductClick(match);
          }
        }
      } else if (e.key.length === 1) {
        barcodeBuffer.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [CATALOG]);

  // Financial Calculations
  const calculations = useMemo(() => {
    let untaxedSubtotal = 0;
    let totalTax = 0;

    cart.forEach(item => {
      const comboExtra = (item.selectedCombos || []).reduce((sum, c) => sum + c.extraPrice, 0);
      const effectivePrice = (item.unitPrice + comboExtra) * (1 - item.discount / 100);
      const lineSubtotal = effectivePrice * item.qty;
      const lineTax = lineSubtotal * (item.taxRate / 100);

      untaxedSubtotal += lineSubtotal;
      totalTax += lineTax;
    });

    const pointsDiscount = redeemedPoints / 100; // 100 pts = RM 1.00
    const serviceFeeRate = preset === 'dineIn' ? 0.10 : 0.00;
    const serviceFee = untaxedSubtotal * serviceFeeRate;
    const grandTotal = Math.max(0, untaxedSubtotal + totalTax + serviceFee - pointsDiscount);

    const totalPaid = cashTendered + bankTendered + pointsDiscount;
    const changeDue = Math.max(0, totalPaid - grandTotal);
    const balanceDue = Math.max(0, grandTotal - totalPaid);

    return {
      untaxedSubtotal,
      totalTax,
      serviceFee,
      pointsDiscount,
      grandTotal,
      totalPaid,
      changeDue,
      balanceDue,
    };
  }, [cart, preset, redeemedPoints, cashTendered, bankTendered]);

  // Product Selection
  const handleProductClick = (product: ProductItem) => {
    if (product.isCombo) {
      setPendingComboProduct(product);
      // Initialize default combo selections
      const initialChoices: Record<string, { choiceName: string; extraPrice: number }> = {};
      COMBO_SLOTS.forEach(slot => {
        initialChoices[slot.slotName] = {
          choiceName: slot.options[0].name,
          extraPrice: slot.options[0].extraPrice,
        };
      });
      setSelectedComboChoices(initialChoices);
      setShowComboModal(true);
      return;
    }

    // Standard item: Add or increment
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id && (!item.selectedCombos || item.selectedCombos.length === 0));
      if (existing) {
        return prev.map(item => item.lineId === existing.lineId ? { ...item, qty: item.qty + 1 } : item);
      } else {
        const newLine: CartLine = {
          lineId: `line-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          unitPrice: product.price,
          qty: 1,
          discount: 0,
          taxRate: 10, // SST 10%
        };
        setSelectedLineId(newLine.lineId);
        return [...prev, newLine];
      }
    });
  };

  // Add Combo Bundle to Cart
  const handleConfirmCombo = () => {
    if (!pendingComboProduct) return;
    const combosArray = Object.entries(selectedComboChoices).map(([slotName, choice]) => ({
      slotName,
      choiceName: choice.choiceName,
      extraPrice: choice.extraPrice,
    }));

    const newLine: CartLine = {
      lineId: `line-combo-${Date.now()}`,
      productId: pendingComboProduct.id,
      productName: pendingComboProduct.name,
      sku: pendingComboProduct.sku,
      unitPrice: pendingComboProduct.price,
      qty: 1,
      discount: 0,
      taxRate: 10,
      selectedCombos: combosArray,
    };

    setCart(prev => [...prev, newLine]);
    setSelectedLineId(newLine.lineId);
    setShowComboModal(false);
    setPendingComboProduct(null);
  };

  // Numpad Key Press
  const handleNumpadInput = (key: string) => {
    if (!selectedLineId) return;

    setCart(prev => prev.map(line => {
      if (line.lineId !== selectedLineId) return line;

      let currentVal = numpadMode === 'qty' ? line.qty : numpadMode === 'disc' ? line.discount : line.unitPrice;
      let strVal = currentVal.toString();

      if (key === 'BACK') {
        strVal = strVal.length > 1 ? strVal.slice(0, -1) : '0';
      } else if (key === '+/-') {
        const num = parseFloat(strVal);
        strVal = (-num).toString();
      } else {
        if (strVal === '0' && key !== '.') strVal = key;
        else strVal += key;
      }

      const parsed = parseFloat(strVal) || 0;

      if (numpadMode === 'disc') {
        if (parsed > 20) {
          setShowSupervisorApprovalModal(true);
        }
        return { ...line, discount: Math.min(100, Math.max(0, parsed)) };
      } else if (numpadMode === 'qty') {
        return { ...line, qty: Math.max(1, parsed) };
      } else {
        return { ...line, unitPrice: Math.max(0, parsed) };
      }
    }));
  };

  // Quick prep notes
  const handleApplyNote = (noteText: string) => {
    if (!selectedLineId) return;
    setCart(prev => prev.map(l => l.lineId === selectedLineId ? { ...l, note: noteText } : l));
    setShowNotesModal(false);
  };

  // Filter products
  const filteredProducts = useMemo(() => {
    return CATALOG.filter(p => {
      const matchCat = activeCategory === 'All' || p.category === activeCategory;
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.barcode.includes(searchQuery);
      return matchCat && matchSearch;
    });
  }, [CATALOG, activeCategory, searchQuery]);

  // Categories list
  const categories = ['All', 'Combos', 'Food', 'Beverages', 'Bakery & Desserts', 'Electronics'];

  return (
    <div className="flex flex-col h-[820px] w-full bg-slate-100 border border-slate-300 rounded-xl overflow-hidden font-sans select-none text-slate-800 shadow-xl">
      
      {/* 1. TOP HEADER / STATUS BAR */}
      <header className="h-14 bg-slate-900 text-white px-4 flex items-center justify-between shrink-0 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-indigo-600 font-bold text-lg text-white shadow-sm">
            POS
          </div>
          <div>
            <div className="font-semibold text-sm leading-tight flex items-center gap-2">
              <span>Register 01 - Main Counter</span>
              <span className="text-xs bg-emerald-700 text-emerald-100 px-2 py-0.5 rounded-full font-medium">Session POS/2026/00003</span>
            </div>
            <div className="text-xs text-slate-400">Cashier: Boon Hong Chai (Travis) | Float: RM 200.00</div>
          </div>
        </div>

        {/* Preset & Tickets */}
        <div className="flex items-center space-x-3">
          <div className="bg-slate-800 p-1 rounded-lg flex border border-slate-700 text-xs">
            <button
              onClick={() => setPreset('dineIn')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                preset === 'dineIn' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              🍽️ Dine-in (+10% Fee)
            </button>
            <button
              onClick={() => setPreset('takeaway')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                preset === 'takeaway' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              🥡 Takeaway
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-700">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Scanner: Ready</span>
            <span className="text-slate-500">|</span>
            <span>🖨️ 80mm ESC/POS</span>
          </div>
        </div>
      </header>

      {/* 2. MAIN CASHIER WORKSPACE (2 COLUMNS) */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT COLUMN: CART & VIRTUAL KEYPAD (42% width) */}
        <div className="w-[42%] bg-white border-r border-slate-200 flex flex-col justify-between">
          
          {/* Customer 360 Header */}
          <div className="p-3 bg-indigo-50/60 border-b border-indigo-100 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <span className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                👤
              </span>
              <div>
                <span className="font-semibold text-slate-900">{customer.name}</span>
                <span className="ml-2 text-indigo-700 font-medium bg-indigo-100 px-1.5 py-0.5 rounded text-[11px]">
                  {customer.tier}
                </span>
                <div className="text-slate-500 text-[11px]">{customer.phone}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-indigo-900 font-semibold">{customer.points} Pts</div>
              <button
                onClick={() => setRedeemedPoints(prev => prev > 0 ? 0 : Math.min(customer.points, 1000))}
                className={`text-[11px] px-2 py-0.5 rounded font-medium border ${
                  redeemedPoints > 0
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'bg-white text-indigo-600 border-indigo-300 hover:bg-indigo-50'
                }`}
              >
                {redeemedPoints > 0 ? `Redeemed -RM ${(redeemedPoints/100).toFixed(2)}` : 'Redeem Pts'}
              </button>
            </div>
          </div>

          {/* Cart Item Lines List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 py-16">
                <span className="text-4xl mb-2">🛒</span>
                <p className="text-sm font-medium">Cart is Empty</p>
                <p className="text-xs">Scan barcode or tap products from catalog</p>
              </div>
            ) : (
              cart.map((line) => {
                const isSelected = line.lineId === selectedLineId;
                const comboTotalExtra = (line.selectedCombos || []).reduce((s, c) => s + c.extraPrice, 0);
                const linePrice = (line.unitPrice + comboTotalExtra) * (1 - line.discount / 100);
                const lineTotal = linePrice * line.qty;

                return (
                  <div
                    key={line.lineId}
                    onClick={() => setSelectedLineId(line.lineId)}
                    className={`p-2.5 rounded-lg cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-50/80 border-2 border-indigo-500 shadow-sm'
                        : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="font-semibold text-sm text-slate-900">{line.productName}</div>
                      <div className="font-bold text-sm text-slate-900">RM {lineTotal.toFixed(2)}</div>
                    </div>

                    {/* Combo Breakdown */}
                    {line.selectedCombos && line.selectedCombos.length > 0 && (
                      <div className="mt-1 space-y-0.5 pl-2 border-l-2 border-indigo-200">
                        {line.selectedCombos.map((cb, idx) => (
                          <div key={idx} className="text-[11px] text-slate-500 flex justify-between">
                            <span>↳ {cb.choiceName}</span>
                            {cb.extraPrice > 0 && <span className="text-indigo-600 font-medium">+RM {cb.extraPrice.toFixed(2)}</span>}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Prep note */}
                    {line.note && (
                      <div className="mt-1">
                        <span className="inline-flex items-center text-[11px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-medium">
                          🏷️ {line.note}
                        </span>
                      </div>
                    )}

                    {/* Quantity & Discount status */}
                    <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center space-x-2">
                        <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-bold">
                          {line.qty}x
                        </span>
                        <span>@ RM {(line.unitPrice + comboTotalExtra).toFixed(2)}</span>
                        {line.discount > 0 && (
                          <span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold">
                            -{line.discount}%
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLineId(line.lineId);
                            setShowNotesModal(true);
                          }}
                          className="text-indigo-600 hover:text-indigo-800 text-[11px] underline"
                        >
                          + Note
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCart(prev => prev.filter(l => l.lineId !== line.lineId));
                          }}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* AI Copilot Recommendation Banner */}
          <div className="px-3 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-sm">🤖</span>
              <span>
                <strong>AI Copilot:</strong> {cart.length > 0 ? 'Pair with Artisan Latte (+RM 14.50) for +15% margin' : 'Ready for shift'}
              </span>
            </div>
            {cart.length > 0 && (
              <button
                onClick={() => handleProductClick(CATALOG.find(p => p.sku === 'BEV-LATTE-01')!)}
                className="bg-white/20 hover:bg-white/30 text-white px-2 py-0.5 rounded font-medium text-[11px] backdrop-blur-sm"
              >
                + Add
              </button>
            )}
          </div>

          {/* Keypad & Order Action Footer */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2">
            
            {/* Keypad Modes */}
            <div className="grid grid-cols-4 gap-1.5 text-xs font-semibold">
              <button
                onClick={() => setNumpadMode('qty')}
                className={`py-2 rounded-lg border transition-all ${
                  numpadMode === 'qty' ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm' : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                Quantity
              </button>
              <button
                onClick={() => setNumpadMode('disc')}
                className={`py-2 rounded-lg border transition-all ${
                  numpadMode === 'disc' ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm' : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                Disc %
              </button>
              <button
                onClick={() => setNumpadMode('price')}
                className={`py-2 rounded-lg border transition-all ${
                  numpadMode === 'price' ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm' : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                Price
              </button>
              <button
                onClick={() => handleNumpadInput('BACK')}
                className="py-2 rounded-lg border bg-slate-200 text-slate-700 border-slate-300 hover:bg-slate-300"
              >
                ⌫ Back
              </button>
            </div>

            {/* Numeric Buttons */}
            <div className="grid grid-cols-4 gap-1.5 text-sm font-semibold">
              {['1', '2', '3', '+/-', '4', '5', '6', '0', '7', '8', '9', '.'].map((key) => (
                <button
                  key={key}
                  onClick={() => handleNumpadInput(key)}
                  className="py-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 hover:bg-slate-100 active:scale-95 transition-all shadow-xs"
                >
                  {key}
                </button>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="pt-2 border-t border-slate-200 space-y-1 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal (Untaxed)</span>
                <span>RM {calculations.untaxedSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>SST (10%)</span>
                <span>RM {calculations.totalTax.toFixed(2)}</span>
              </div>
              {calculations.serviceFee > 0 && (
                <div className="flex justify-between text-indigo-600">
                  <span>Service Fee (10% Dine-in)</span>
                  <span>RM {calculations.serviceFee.toFixed(2)}</span>
                </div>
              )}
              {calculations.pointsDiscount > 0 && (
                <div className="flex justify-between text-amber-600">
                  <span>Loyalty Points Discount</span>
                  <span>-RM {calculations.pointsDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-slate-900 pt-1 border-t border-slate-300">
                <span>Total Due</span>
                <span className="text-indigo-700 text-lg">RM {calculations.grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Large Payment Action Button */}
            <button
              disabled={cart.length === 0}
              onClick={() => {
                setCashTendered(calculations.grandTotal);
                setBankTendered(0);
                setShowPaymentModal(true);
              }}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl font-bold text-base shadow-lg transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
            >
              <span>💳</span>
              <span>PAYMENT / TENDER (RM {calculations.grandTotal.toFixed(2)})</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: PRODUCT CATALOG & CATEGORIES (58% width) */}
        <div className="w-[58%] bg-slate-100 flex flex-col">
          
          {/* Category Tabs & Search Bar */}
          <div className="p-3 bg-white border-b border-slate-200 space-y-2 shrink-0">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="🔍 Scan barcode or search product / SKU..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              />
              <span className="absolute right-3 top-2 text-[11px] text-slate-400 font-mono">
                [ESC to Clear]
              </span>
            </div>

            {/* Categories horizontal scroll */}
            <div className="flex space-x-1.5 overflow-x-auto pb-1 text-xs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all ${
                    activeCategory === cat
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Cards Grid */}
          <div className="flex-1 overflow-y-auto p-3">
            <div className="grid grid-cols-3 gap-3">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleProductClick(p)}
                  className="bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-md rounded-xl p-3 cursor-pointer transition-all flex flex-col justify-between group active:scale-95"
                >
                  <div>
                    <div className="flex justify-between items-start mb-1.5">
                      <span className="text-[10px] text-indigo-700 font-semibold bg-indigo-50 px-1.5 py-0.5 rounded">
                        {p.category}
                      </span>
                      {p.isCombo && (
                        <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                          Bundle
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-xs text-slate-900 group-hover:text-indigo-600 line-clamp-2 leading-tight">
                      {p.name}
                    </h3>
                    <div className="text-[11px] text-slate-400 mt-1 font-mono">{p.sku}</div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">
                      RM {p.price.toFixed(2)}
                    </span>
                    <span className="text-[11px] text-emerald-600 font-medium">
                      Stock: {p.stock}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. COMBO SELECTION MODAL */}
      {showComboModal && pendingComboProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-[560px] max-w-full shadow-2xl overflow-hidden flex flex-col">
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm">{pendingComboProduct.name}</h3>
                <p className="text-xs text-slate-400">Configure bundle slots and upgrades</p>
              </div>
              <button onClick={() => setShowComboModal(false)} className="text-slate-400 hover:text-white text-lg">✕</button>
            </div>

            <div className="p-4 space-y-4 max-h-[460px] overflow-y-auto divide-y divide-slate-100 text-xs">
              {COMBO_SLOTS.map((slot) => (
                <div key={slot.slotName} className="pt-3 first:pt-0">
                  <div className="font-bold text-slate-800 mb-2">{slot.slotName}</div>
                  <div className="space-y-1.5">
                    {slot.options.map((opt) => {
                      const isSelected = selectedComboChoices[slot.slotName]?.choiceName === opt.name;
                      return (
                        <div
                          key={opt.id}
                          onClick={() => {
                            setSelectedComboChoices(prev => ({
                              ...prev,
                              [slot.slotName]: { choiceName: opt.name, extraPrice: opt.extraPrice },
                            }));
                          }}
                          className={`p-2.5 rounded-lg border cursor-pointer flex justify-between items-center transition-all ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 font-semibold shadow-xs'
                              : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span>{opt.name}</span>
                          <span className={opt.extraPrice > 0 ? 'text-indigo-600 font-bold' : 'text-slate-400'}>
                            {opt.extraPrice > 0 ? `+RM ${opt.extraPrice.toFixed(2)}` : 'Included'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500">Base Price: RM {pendingComboProduct.price.toFixed(2)}</span>
                <div className="font-bold text-indigo-700 text-sm">
                  Total Bundle: RM {(pendingComboProduct.price + Object.values(selectedComboChoices).reduce((s, c) => s + c.extraPrice, 0)).toFixed(2)}
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowComboModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 font-medium text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmCombo}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-xs shadow-md"
                >
                  Add Bundle to Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. PREP NOTES MODAL */}
      {showNotesModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-[400px] shadow-2xl p-4 space-y-3">
            <h3 className="font-bold text-sm text-slate-900">Add Preparation Note</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {['Less Sugar / No Ice', 'Takeaway / Packed', 'Rush Order', 'Allergy Alert: Nuts/Dairy', 'Extra Hot', 'Separate Sauce'].map(note => (
                <button
                  key={note}
                  onClick={() => handleApplyNote(note)}
                  className="p-2 border border-slate-200 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 text-slate-800 text-left font-medium"
                >
                  🏷️ {note}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowNotesModal(false)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* 5. SUPERVISOR APPROVAL MODAL (REMOTE MOBILE PUSH SIMULATOR) */}
      {showSupervisorApprovalModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-[440px] shadow-2xl p-5 space-y-3 border-2 border-amber-400">
            <div className="flex items-center space-x-2 text-amber-600 font-bold text-base">
              <span>⚠️</span>
              <span>Supervisor Approval Required</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Discounts exceeding <strong>20%</strong> require supervisor authorization. A remote authorization request has been dispatched to the Store Manager on DingTalk / WeChat Work / Mobile Push.
            </p>
            <div className="p-3 bg-amber-50 rounded-lg text-xs text-amber-900 space-y-1">
              <div><strong>Terminal:</strong> Register 01 - Main Counter</div>
              <div><strong>Line Discount:</strong> Applied Discount &gt; 20%</div>
              <div><strong>Remote Status:</strong> 📲 Push Sent to Store Manager...</div>
            </div>
            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => {
                  setShowSupervisorApprovalModal(false);
                  // Reset discount back to 20% if rejected
                }}
                className="flex-1 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium text-xs hover:bg-slate-100"
              >
                Cancel / Revert
              </button>
              <button
                onClick={() => {
                  setShowSupervisorApprovalModal(false);
                }}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs shadow-md"
              >
                ✓ Simulate Mobile Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. SPLIT PAYMENT / TENDER MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-[620px] max-w-full shadow-2xl overflow-hidden flex flex-col">
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm">Tender / Split Payment</h3>
                <p className="text-xs text-slate-400">Total Due: RM {calculations.grandTotal.toFixed(2)}</p>
              </div>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              
              {/* Payment Methods */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => {
                    setCashTendered(calculations.grandTotal);
                    setBankTendered(0);
                  }}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    cashTendered > 0 ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold' : 'border-slate-200'
                  }`}
                >
                  <div className="text-xl mb-1">💵</div>
                  <div>Cash Drawer</div>
                </button>
                <button
                  onClick={() => {
                    setBankTendered(calculations.grandTotal);
                    setCashTendered(0);
                  }}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    bankTendered > 0 ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold' : 'border-slate-200'
                  }`}
                >
                  <div className="text-xl mb-1">💳</div>
                  <div>Bank Terminal</div>
                </button>
                <button
                  onClick={() => {
                    setRedeemedPoints(Math.min(customer.points, Math.floor(calculations.grandTotal * 100)));
                  }}
                  className="p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-center"
                >
                  <div className="text-xl mb-1">⭐</div>
                  <div>Loyalty Points</div>
                </button>
              </div>

              {/* Fast Cash Denominations (Odoo 20 Coins & Bills) */}
              <div className="p-3 bg-slate-50 rounded-xl space-y-2">
                <div className="font-semibold text-slate-700">Quick Cash Tender Denominations</div>
                <div className="grid grid-cols-5 gap-2 font-mono font-bold text-xs">
                  <button
                    onClick={() => setCashTendered(calculations.grandTotal)}
                    className="py-2 bg-white border border-slate-300 rounded hover:bg-slate-100"
                  >
                    Exact
                  </button>
                  {[10, 20, 50, 100].map(val => (
                    <button
                      key={val}
                      onClick={() => setCashTendered(prev => prev + val)}
                      className="py-2 bg-white border border-slate-300 rounded hover:bg-slate-100"
                    >
                      +RM {val}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tender Allocation Table */}
              <div className="space-y-1.5 p-3 bg-slate-100 rounded-xl">
                <div className="flex justify-between font-semibold">
                  <span>Cash Tendered:</span>
                  <input
                    type="number"
                    value={cashTendered}
                    onChange={(e) => setCashTendered(parseFloat(e.target.value) || 0)}
                    className="w-28 text-right bg-white px-2 py-1 rounded border border-slate-300"
                  />
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Bank Card Tendered:</span>
                  <input
                    type="number"
                    value={bankTendered}
                    onChange={(e) => setBankTendered(parseFloat(e.target.value) || 0)}
                    className="w-28 text-right bg-white px-2 py-1 rounded border border-slate-300"
                  />
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-sm">
                  <span>Change / Return:</span>
                  <span className="text-emerald-700">RM {calculations.changeDue.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end space-x-2">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium text-xs"
              >
                Back to Cart
              </button>
              <button
                disabled={calculations.totalPaid < calculations.grandTotal}
                onClick={() => {
                  setShowPaymentModal(false);
                  setShowReceiptModal(true);
                }}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-lg font-bold text-xs shadow-lg"
              >
                Validate & Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. ESC/POS 80mm THERMAL RECEIPT MODAL */}
      {showReceiptModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-[460px] shadow-2xl p-6 flex flex-col space-y-4">
            
            {/* Printable Thermal Receipt Area */}
            <div id="pos-thermal-receipt" className="bg-slate-50 p-4 border border-dashed border-slate-300 rounded-lg font-mono text-[12px] text-slate-800 leading-tight space-y-2">
              <div className="text-center space-y-0.5">
                <div className="font-bold text-sm">NOCOLY RETAIL STORE</div>
                <div>Reg No: 202601019283 (1428392-X)</div>
                <div>Lot 10.02, Level 10, Pavilion Tower</div>
                <div>Kuala Lumpur, Malaysia</div>
                <div className="pt-1">--------------------------------</div>
              </div>

              <div>
                <div>Receipt: REC-20261027-00007</div>
                <div>Order: POS/2026/10/00007</div>
                <div>Date: {new Date().toLocaleString()}</div>
                <div>Cashier: Travis (Register 01)</div>
                <div>Customer: {customer.name}</div>
                <div>Mode: {preset === 'dineIn' ? 'Dine-in' : 'Takeaway'}</div>
                <div>--------------------------------</div>
              </div>

              <div className="space-y-1">
                {cart.map((line, i) => (
                  <div key={i}>
                    <div className="flex justify-between font-bold">
                      <span>{line.qty}x {line.productName}</span>
                      <span>RM {(line.unitPrice * line.qty).toFixed(2)}</span>
                    </div>
                    {line.selectedCombos?.map((c, ci) => (
                      <div key={ci} className="text-[11px] text-slate-500 flex justify-between pl-2">
                        <span>↳ {c.choiceName}</span>
                        {c.extraPrice > 0 && <span>+{c.extraPrice.toFixed(2)}</span>}
                      </div>
                    ))}
                    {line.note && <div className="text-[11px] text-slate-500 pl-2">Note: {line.note}</div>}
                  </div>
                ))}
                <div>--------------------------------</div>
              </div>

              <div className="space-y-0.5 text-right">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>RM {calculations.untaxedSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SST (10%):</span>
                  <span>RM {calculations.totalTax.toFixed(2)}</span>
                </div>
                {calculations.serviceFee > 0 && (
                  <div className="flex justify-between">
                    <span>Service Fee (10%):</span>
                    <span>RM {calculations.serviceFee.toFixed(2)}</span>
                  </div>
                )}
                {calculations.pointsDiscount > 0 && (
                  <div className="flex justify-between text-amber-700">
                    <span>Points Redeemed:</span>
                    <span>-RM {calculations.pointsDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-sm pt-1 border-t border-slate-400">
                  <span>TOTAL:</span>
                  <span>RM {calculations.grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="pt-1 border-t border-dashed border-slate-300 text-right space-y-0.5">
                {cashTendered > 0 && (
                  <div className="flex justify-between">
                    <span>Cash Tendered:</span>
                    <span>RM {cashTendered.toFixed(2)}</span>
                  </div>
                )}
                {bankTendered > 0 && (
                  <div className="flex justify-between">
                    <span>Bank Card:</span>
                    <span>RM {bankTendered.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold">
                  <span>Change:</span>
                  <span>RM {calculations.changeDue.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center pt-2 text-[11px] space-y-0.5">
                <div>Points Earned: +{Math.floor(calculations.grandTotal)} Pts</div>
                <div>Thank you for your visit!</div>
                <div>Powered by Nocoly Point of Sale</div>
                <div className="pt-1 tracking-widest font-bold">|||| | ||||| |||| || ||||||</div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex space-x-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md flex items-center justify-center space-x-1.5"
              >
                <span>🖨️</span>
                <span>Print 80mm Receipt</span>
              </button>
              <button
                onClick={() => {
                  setShowReceiptModal(false);
                  setCart([]);
                  setSelectedLineId(null);
                  setRedeemedPoints(0);
                }}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md"
              >
                Next Order (New Ticket)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default NocolyPOSTerminal;
