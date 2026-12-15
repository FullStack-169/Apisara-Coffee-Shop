import React, { useState, useEffect, useMemo } from 'react';
import {
  User,
  LayoutDashboard,
  Coffee,
  MapPin,
  Clock,
  ShoppingBag,
  History,
  ShieldCheck,
  PauseCircle,
  Search,
  ChevronRight,
  CheckCircle2,
  ClipboardList,
  PackageCheck,
  AlertTriangle,
  X,
  CheckCircle,
  PlusCircle,
  Check,
  XCircle,
  RotateCcw,
  Printer,
  UserCheck,
  Trash2,
  Zap,
  CalendarClock,
  AlertCircle
} from 'lucide-react';
import { coffeeApi } from './api.js';

// ============================================================================
// INITIAL DATA (Matches backend/db/seed.sql & Demo.html 100%)
// ============================================================================
const INITIAL_ACCOUNTS = [
  { id: 1, name: 'นักศึกษา A', role: 'customer', loyalty: 7 },
  { id: 2, name: 'นักศึกษา B', role: 'customer', loyalty: 4 },
  { id: 3, name: 'พี่บาริสต้า', role: 'staff', loyalty: 0 }
];

const INITIAL_INGREDIENTS = [
  { id: 'ing_coffee', name: 'เมล็ดกาแฟ (คั่วกลาง/คั่วเข้ม)', emoji: '🫘', inStock: true },
  { id: 'ing_milk', name: 'นมสดพาสเจอร์ไรส์', emoji: '🥛', inStock: true },
  { id: 'ing_matcha', name: 'ผงมัทฉะเกียวโต', emoji: '🍵', inStock: true },
  { id: 'ing_thaitea', name: 'ใบชาไทยคัดพิเศษ', emoji: '🍂', inStock: true },
  { id: 'ing_yuzu', name: 'ส้มยูซุ & โซดา', emoji: '🍋', inStock: true },
  { id: 'ing_brownsugar', name: 'ซอสบราวน์ชูการ์', emoji: '🍯', inStock: true },
  { id: 'ing_oatmilk', name: 'นมโอ๊ต (Oat Milk)', emoji: '🌾', inStock: true },
  { id: 'ing_whip', name: 'วิปครีม (Whipped Cream)', emoji: '🍦', inStock: true }
];

const TOPPING_OPTIONS = [
  { label: 'เปลี่ยนเป็นนมโอ๊ต (Oat Milk)', price: 15, ingredientId: 'ing_oatmilk' },
  { label: 'เพิ่มช็อตกาแฟ (+1 Shot)', price: 15, ingredientId: 'ing_coffee' },
  { label: 'วิปครีม (Whipped Cream)', price: 10, ingredientId: 'ing_whip' }
];

const INITIAL_MENU = [
  { id: 'm1', name: 'อเมริกาโน่ (Americano)', category: 'กาแฟ', price: 55, emoji: '☕', desc: 'เอสเพรสโซ่เข้มข้นผสมน้ำแร่เย็นสดชื่น เลือกเมล็ดคั่วได้', popular: true, ingredients: ['ing_coffee'] },
  { id: 'm2', name: 'ลาเต้เย็น (Iced Cafe Latte)', category: 'กาแฟ', price: 65, emoji: '🥛', desc: 'ช็อตเอสเพรสโซ่หอมกรุ่นผสานนมสดแท้ นุ่มละมุน', popular: true, ingredients: ['ing_coffee', 'ing_milk'] },
  { id: 'm3', name: 'เอสเพรสโซ่เย็นสไตล์ไทย', category: 'กาแฟ', price: 65, emoji: '🧊', desc: 'สูตรเข้มข้น หวานมัน ถึงใจชาวมหาลัยก่อนเข้าเรียน', popular: false, ingredients: ['ing_coffee', 'ing_milk'] },
  { id: 'm4', name: 'คาราเมลมัคคิอาโต้', category: 'กาแฟ', price: 75, emoji: '🍯', desc: 'กาแฟนมสดราดซอสคาราเมลโฮมเมดหอมหวาน', popular: false, ingredients: ['ing_coffee', 'ing_milk'] },
  { id: 'm5', name: 'อุจิมัทฉะลาเต้ (Uji Matcha)', category: 'ชาและมัทฉะ', price: 75, emoji: '🍵', desc: 'ผงมัทฉะแท้จากเกียวโต ตีสดแก้วต่อแก้วกับนมสด', popular: true, ingredients: ['ing_matcha', 'ing_milk'] },
  { id: 'm6', name: 'ชาไทยเย็น (Thai Milk Tea)', category: 'ชาและมัทฉะ', price: 55, emoji: '🧡', desc: 'ใบชาใต้คัดพิเศษ กลิ่นหอมเอกลักษณ์ หวานกำลังดี', popular: false, ingredients: ['ing_thaitea', 'ing_milk'] },
  { id: 'm7', name: 'ยูซุเลมอนโซดา (Yuzu Soda)', category: 'นมและโซดา', price: 65, emoji: '🍋', desc: 'ส้มยูซุแท้ผสมโซดาซ่า เปรี้ยวหวานสดชื่นแก้ง่วงบ่าย', popular: true, ingredients: ['ing_yuzu'] },
  { id: 'm8', name: 'นมสดบราวน์ชูการ์', category: 'นมและโซดา', price: 60, emoji: '🧋', desc: 'นมสดพาสเจอร์ไรส์เคี่ยวกับน้ำตาลทรายแดงหอมไหม้', popular: false, ingredients: ['ing_milk', 'ing_brownsugar'] },
  { id: 'm9', name: 'ครัวซองต์เนยสดฝรั่งเศส', category: 'เบเกอรี่', price: 65, emoji: '🥐', desc: 'อบใหม่ร้อนๆ กรอบนอกนุ่มใน หอมเนยแท้ 100%', popular: true, stockQty: 6 },
  { id: 'm10', name: 'บราวนี่ดาร์กช็อกโกแลต', category: 'เบเกอรี่', price: 55, emoji: '🍫', desc: 'เนื้อหนึบเข้มข้น ทานคู่กับอเมริกาโน่เข้ากันสุดๆ', popular: false, stockQty: 0 }
];

const INITIAL_ORDERS = [
  {
    id: 'U001',
    userId: 1,
    pickupName: 'มินท์',
    customerName: 'มินท์ (นักศึกษา A)',
    pickupTime: 'รับทันที',
    createdAt: '14 ธ.ค. 2569 • 11:40',
    orderMonth: '2026-12',
    totalPaid: 70,
    status: 'preparing',
    items: [
      {
        menuId: 'm1',
        category: 'กาแฟ',
        name: 'อเมริกาโน่ (Americano)',
        emoji: '☕',
        qty: 1,
        unitPrice: 70,
        type: 'เย็น',
        bean: 'คั่วเข้ม (Dark Roast)',
        sweet: 'หวาน 0% (ไม่หวาน)',
        toppings: ['เพิ่มช็อตกาแฟ (+1 Shot)'],
        note: 'ไม่รับหลอด'
      }
    ]
  },
  {
    id: 'U002',
    userId: 1,
    pickupName: 'มินท์',
    customerName: 'มินท์ (นักศึกษา A)',
    pickupTime: 'นัดรับ 12:00 น.',
    createdAt: '14 ธ.ค. 2569 • 11:44',
    orderMonth: '2026-12',
    totalPaid: 65,
    status: 'new',
    items: [
      {
        menuId: 'm9',
        category: 'เบเกอรี่',
        name: 'ครัวซองต์เนยสดฝรั่งเศส',
        emoji: '🥐',
        qty: 1,
        unitPrice: 65,
        type: '',
        bean: '',
        sweet: '',
        toppings: [],
        note: 'อุ่นร้อนให้ด้วยครับ'
      }
    ]
  },
  {
    id: 'U003',
    userId: 2,
    pickupName: 'พลอย',
    customerName: 'พลอย (นักศึกษา B)',
    pickupTime: 'รับทันที',
    createdAt: '14 ธ.ค. 2569 • 11:38',
    orderMonth: '2026-12',
    totalPaid: 90,
    status: 'ready',
    items: [
      {
        menuId: 'm5',
        category: 'ชาและมัทฉะ',
        name: 'อุจิมัทฉะลาเต้ (Uji Matcha)',
        emoji: '🍵',
        qty: 1,
        unitPrice: 90,
        type: 'เย็น',
        bean: '',
        sweet: 'หวาน 25% (หวานน้อยมาก)',
        toppings: ['เปลี่ยนเป็นนมโอ๊ต (Oat Milk)'],
        note: ''
      }
    ]
  },
  {
    id: 'U004',
    userId: 1,
    pickupName: 'มินท์',
    customerName: 'มินท์ (นักศึกษา A)',
    pickupTime: 'รับทันที',
    createdAt: '13 ธ.ค. 2569 • 09:15',
    orderMonth: '2026-12',
    totalPaid: 65,
    status: 'completed',
    loyaltyAwarded: true,
    items: [
      {
        menuId: 'm2',
        category: 'กาแฟ',
        name: 'ลาเต้เย็น (Iced Cafe Latte)',
        emoji: '🥛',
        qty: 1,
        unitPrice: 65,
        type: 'เย็น',
        bean: 'คั่วกลาง (House Blend)',
        sweet: 'หวาน 100% (ปกติ)',
        toppings: [],
        note: ''
      }
    ]
  },
  {
    id: 'U005',
    userId: 2,
    pickupName: 'พลอย',
    customerName: 'พลอย (นักศึกษา B)',
    pickupTime: 'นัดรับ 14:30 น.',
    createdAt: '22 พ.ย. 2569 • 14:10',
    orderMonth: '2026-11',
    totalPaid: 65,
    status: 'completed',
    loyaltyAwarded: true,
    items: [
      {
        menuId: 'm7',
        category: 'นมและโซดา',
        name: 'ยูซุเลมอนโซดา (Yuzu Soda)',
        emoji: '🍋',
        qty: 1,
        unitPrice: 65,
        type: 'เย็น',
        bean: '',
        sweet: 'หวาน 100% (ปกติ)',
        toppings: [],
        note: ''
      }
    ]
  },
  {
    id: 'U006',
    userId: 1,
    pickupName: 'มินท์',
    customerName: 'มินท์ (นักศึกษา A)',
    pickupTime: 'รับทันที',
    createdAt: '18 ต.ค. 2569 • 10:05',
    orderMonth: '2026-10',
    totalPaid: 55,
    status: 'completed',
    loyaltyAwarded: true,
    items: [
      {
        menuId: 'm6',
        category: 'ชาและมัทฉะ',
        name: 'ชาไทยเย็น (Thai Milk Tea)',
        emoji: '🧡',
        qty: 1,
        unitPrice: 55,
        type: 'เย็น',
        bean: '',
        sweet: 'หวาน 50% (หวานกำลังดี)',
        toppings: [],
        note: ''
      }
    ]
  }
];

const CATEGORIES = ['ทั้งหมด', 'กาแฟ', 'ชาและมัทฉะ', 'นมและโซดา', 'เบเกอรี่'];
const EMOJI_OPTIONS = ['☕', '🥛', '🧊', '🍯', '🍵', '🧡', '🍋', '🧋', '🥐', '🍫'];

// Subtle notification chime via Web Audio API (no external CDN failure risk)
function playChime(type = 'new') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'new') {
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.12); // E5
    } else {
      osc.frequency.setValueAtTime(783.99, now); // G5
    }
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.start(now);
    osc.stop(now + 0.36);
  } catch {
    // Ignore autoplay restriction errors
  }
}

export default function App() {
  // Core State
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [currentUserId, setCurrentUserId] = useState(1);
  const [ingredients, setIngredients] = useState(INITIAL_INGREDIENTS);
  const [menuData, setMenuData] = useState(INITIAL_MENU);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [orderCounter, setOrderCounter] = useState(7);

  // Store Settings & Navigation
  const [shopOpen, setShopOpen] = useState(true);
  const [waitTime, setWaitTime] = useState('10-15 นาที');
  const [customerTab, setCustomerTab] = useState('menu'); // 'menu' | 'active' | 'history'
  const [baristaTab, setBaristaTab] = useState('orders'); // 'orders' | 'stock' | 'history'
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [baristaMonthFilter, setBaristaMonthFilter] = useState('all');

  // Cart & Checkout State
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [pickupTime, setPickupTime] = useState('');
  const [pickupMode, setPickupMode] = useState('asap'); // 'asap' | 'scheduled'
  // คำนวณเวลานัดรับตามเวลาเปิดร้าน 08:30 - 16:30 + ระยะเวลาความเร็วที่บาริสต้าตั้งไว้
  const prepMinutes = useMemo(() => {
    const match = String(waitTime).match(/(\d+)(?!.*\d)/);
    return match ? Number(match[1]) : 15; // ดึงเลขนาทีสูงสุดจาก waitTime เช่น '10-15 นาที' -> 15
  }, [waitTime]);

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = 8 * 60 + 30;   // 08:30 (510 นาที)
  const closeMinutes = 23 * 60 + 59; // 16:30 ตอนนี้ทดสอบจึงใช้เวลาถึง 23.59

  const formatHHMM = (mins) => {
    const h = String(Math.floor(mins / 60)).padStart(2, '0');
    const m = String(mins % 60).padStart(2, '0');
    return `${h}:${m}`;
  };

  const isWithinOrderWindow = nowMinutes >= openMinutes && nowMinutes <= closeMinutes;
  const minPickupMins = Math.max(nowMinutes, openMinutes) + prepMinutes;
  const maxPickupMins = closeMinutes + prepMinutes;

  const minPickupStr = formatHHMM(minPickupMins);
  const maxPickupStr = formatHHMM(maxPickupMins);
  const activePickupTime =
    pickupTime && pickupTime >= minPickupStr && pickupTime <= maxPickupStr
      ? pickupTime
      : minPickupStr;

  const formattedOrderPickupTime =
    pickupMode === 'asap'
      ? `รับทันทีที่ทำเสร็จ (~${minPickupStr} น.)`
      : `นัดรับ ${activePickupTime} น.`;

  const [pickupNameInput, setPickupNameInput] = useState('');
  const [pickupNameError, setPickupNameError] = useState('');

  // Customization Modal State
  const [customModalItem, setCustomModalItem] = useState(null);
  const [modalType, setModalType] = useState('เย็น');
  const [modalTypePrice, setModalTypePrice] = useState(0);
  const [modalBean, setModalBean] = useState('คั่วกลาง (House Blend)');
  const [modalBeanPrice, setModalBeanPrice] = useState(0);
  const [modalSweet, setModalSweet] = useState('หวาน 100% (ปกติ)');
  const [modalToppings, setModalToppings] = useState([]);
  const [modalNote, setModalNote] = useState('');
  const [modalQty, setModalQty] = useState(1);

  // Cancel Order Confirmation Modal State
  const [pendingCancelOrder, setPendingCancelOrder] = useState(null);

  // Add New Menu Modal State (Barista)
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuCategory, setNewMenuCategory] = useState('กาแฟ');
  const [newMenuPrice, setNewMenuPrice] = useState(65);
  const [newMenuEmoji, setNewMenuEmoji] = useState('☕');
  const [newMenuDesc, setNewMenuDesc] = useState('');
  const [newMenuIngs, setNewMenuIngs] = useState([]);
  const [newMenuInitialQty, setNewMenuInitialQty] = useState(10);
  const [newMenuPopular, setNewMenuPopular] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState([]);
  const [backendConnected, setBackendConnected] = useState(false);

  const currentUser = useMemo(
    () => accounts.find((a) => a.id === currentUserId) || accounts[0],
    [accounts, currentUserId]
  );

  // Sync with Backend REST API when available
  async function syncFromBackend(uid = currentUserId) {
    try {
      const [boot, drinksRes, ordersRes] = await Promise.all([
        coffeeApi.getBootstrap(uid),
        coffeeApi.getDrinks(uid),
        coffeeApi.getOrders(uid)
      ]);
      if (boot?.accounts) setAccounts(boot.accounts);
      if (boot?.store) {
        setShopOpen(boot.store.shopOpen);
        setWaitTime(boot.store.waitTime);
      }
      if (boot?.ingredients) setIngredients(boot.ingredients);
      if (drinksRes?.drinks) setMenuData(drinksRes.drinks);
      if (ordersRes?.orders) setOrders(ordersRes.orders);
      setBackendConnected(true);
    } catch {
      // Fallback to built-in demo state if opened standalone without backend
      setBackendConnected(false);
    }
  }

  useEffect(() => {
    syncFromBackend(currentUserId);
  }, [currentUserId]);

  function showToast(title, message, color = 'coffee') {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, title, message, color }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }

  // Evaluate real-time availability of a menu item
  function getItemAvailability(item) {
    if (item.category === 'เบเกอรี่') {
      const qty = item.stockQty ?? 0;
      return {
        available: qty > 0,
        reason: qty > 0 ? `เหลือ ${qty} ชิ้น` : 'สินค้าหมด (0 ชิ้น)',
        maxQty: qty
      };
    }
    const missingIngs = (item.ingredients || [])
      .map((id) => ingredients.find((i) => i.id === id))
      .filter((ing) => ing && !ing.inStock);

    if (missingIngs.length > 0) {
      return {
        available: false,
        reason: `วัตถุดิบหมด (${missingIngs.map((i) => i.name.split(' ')[0]).join(', ')})`,
        maxQty: 0
      };
    }
    return {
      available: true,
      reason: 'พร้อมขาย',
      maxQty: 99
    };
  }

  // Switch Account Handler
  function handleSwitchAccount(userId) {
    setCurrentUserId(userId);
  }

  // Filtered Menu
  const filteredMenu = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return menuData.filter((item) => {
      const matchCat = selectedCategory === 'ทั้งหมด' || item.category === selectedCategory;
      const matchSearch =
        item.name.toLowerCase().includes(q) || (item.desc || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [menuData, selectedCategory, searchQuery]);

  // Customer Orders (BOLA filtered on client + enforced on backend)
  const myActiveOrders = useMemo(
    () => orders.filter((o) => o.userId === currentUser.id && o.status !== 'completed'),
    [orders, currentUser.id]
  );

  const myCompletedOrders = useMemo(
    () => orders.filter((o) => o.userId === currentUser.id && o.status === 'completed'),
    [orders, currentUser.id]
  );

  // Barista Orders
  const newOrders = useMemo(() => orders.filter((o) => o.status === 'new'), [orders]);
  const prepOrders = useMemo(() => orders.filter((o) => o.status === 'preparing'), [orders]);
  const readyOrders = useMemo(() => orders.filter((o) => o.status === 'ready'), [orders]);
  const allCompletedOrders = useMemo(() => orders.filter((o) => o.status === 'completed'), [orders]);

  const filteredBaristaHistory = useMemo(() => {
    if (baristaMonthFilter === 'all') return allCompletedOrders;
    return allCompletedOrders.filter((o) => o.orderMonth === baristaMonthFilter);
  }, [allCompletedOrders, baristaMonthFilter]);

  const baristaHistoryRevenue = useMemo(
    () =>
      filteredBaristaHistory.reduce((sum, o) => {
        const amt =
          o.totalPaid !== undefined
            ? o.totalPaid
            : o.items.reduce((s, it) => s + (it.unitPrice || 0) * it.qty, 0);
        return sum + amt;
      }, 0),
    [filteredBaristaHistory]
  );

  const activeBaristaBadgeCount = newOrders.length + prepOrders.length;

  // ============================================================================
  // CUSTOMIZATION MODAL HANDLERS
  // ============================================================================
  function openCustomModal(item) {
    if (!item || !getItemAvailability(item).available) return;
    setCustomModalItem(item);
    setModalType(item.category === 'เบเกอรี่' ? '' : 'เย็น');
    setModalTypePrice(0);
    setModalBean(item.category === 'กาแฟ' ? 'คั่วกลาง (House Blend)' : '');
    setModalBeanPrice(0);
    setModalSweet(item.category === 'เบเกอรี่' ? '' : 'หวาน 100% (ปกติ)');
    setModalToppings([]);
    setModalNote('');
    setModalQty(1);
  }

  function toggleModalTopping(label) {
    setModalToppings((prev) =>
      prev.includes(label) ? prev.filter((t) => t !== label) : [...prev, label]
    );
  }

  function changeModalQty(delta) {
    if (!customModalItem) return;
    const maxAllowed = getItemAvailability(customModalItem).maxQty;
    const nextQty = Math.max(1, modalQty + delta);
    if (nextQty > maxAllowed) {
      showToast('จำกัดจำนวนตามสต็อกหน้าร้าน', `เมนูนี้มีคงเหลือทั้งหมด ${maxAllowed} ชิ้นครับ`, 'error');
      return;
    }
    setModalQty(nextQty);
  }

  const modalUnitPrice = useMemo(() => {
    if (!customModalItem) return 0;
    const topPrice = modalToppings.reduce((sum, lbl) => {
      const found = TOPPING_OPTIONS.find((t) => t.label === lbl);
      return sum + (found ? found.price : 0);
    }, 0);
    return customModalItem.price + modalTypePrice + modalBeanPrice + topPrice;
  }, [customModalItem, modalTypePrice, modalBeanPrice, modalToppings]);

  function confirmAddToCart() {
    if (!customModalItem) return;
    const cartItem = {
      cartId: Date.now() + Math.random(),
      menuId: customModalItem.id,
      category: customModalItem.category,
      name: customModalItem.name,
      emoji: customModalItem.emoji,
      qty: modalQty,
      unitPrice: modalUnitPrice,
      type: modalType,
      bean: modalBean,
      sweet: modalSweet,
      toppings: [...modalToppings],
      note: modalNote.trim()
    };
    setCart((prev) => [...prev, cartItem]);
    setCustomModalItem(null);
    showToast('เพิ่มลงตะกร้าแล้ว', `${cartItem.name} x${cartItem.qty}`);
  }

  // ============================================================================
  // CART & ORDER SUBMISSION HANDLERS
  // ============================================================================
  const totalCartQty = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [cart]
  );

  function validatePickupName(rawVal, showErrorOnEmpty = false) {
    const trimmed = rawVal.trim();
    const regex = /^[A-Za-z฀-๿\s]+$/;
    if (trimmed.length === 0) {
      setPickupNameError(
        showErrorOnEmpty ? '⚠️ กรุณากรอกชื่อผู้มารับสินค้าอย่างน้อย 1 ตัวอักษร' : ''
      );
      return { valid: false, value: '' };
    }
    if (trimmed.length > 25) {
      setPickupNameError('⚠️ ชื่อผู้มารับต้องยาวไม่เกิน 25 ตัวอักษร');
      return { valid: false, value: trimmed };
    }
    if (!regex.test(trimmed)) {
      setPickupNameError(
        '⚠️ ใช้ได้เฉพาะตัวอักษรภาษาไทยหรือภาษาอังกฤษเท่านั้น (ห้ามมีตัวเลขหรืออักขระพิเศษ)'
      );
      return { valid: false, value: trimmed };
    }
    setPickupNameError('');
    return { valid: true, value: trimmed };
  }

  async function submitCustomerOrder() {
    if (cart.length === 0) return;

    const validation = validatePickupName(pickupNameInput, true);
    if (!validation.valid) {
      showToast(
        'กรุณากรอกชื่อผู้มารับให้ถูกต้อง',
        'ใช้ได้เฉพาะภาษาไทยหรือภาษาอังกฤษ 1–25 ตัวอักษร ห้ามมีอักขระพิเศษหรือตัวเลข',
        'error'
      );
      return;
    }

    const cleanPickupName = validation.value;

    if (backendConnected) {
      try {
       const res = await coffeeApi.createOrder(currentUser.id, {
          pickupName: cleanPickupName,
          pickupTime: formattedOrderPickupTime,
          pickupMode,
          rawPickupTime: pickupMode === 'scheduled' ? activePickupTime : null,
          items: cart
        });
      
        await syncFromBackend(currentUser.id);
        setCart([]);
        setIsCartOpen(false);
        setCustomerTab('active');
        playChime('new');
        showToast(
          `201 Created — คิว #${res.order.id}`,
          'ส่งออเดอร์เข้าหน้าจอบาริสต้าแล้ว สามารถติดตามสถานะได้ที่แท็บคำสั่งซื้อของฉัน',
          'green'
        );
        return;
      } catch (err) {
        showToast(`${err.status || 422} ${err.title}`, err.message, 'error');
        return;
      }
    }

    // Local fallback execution
    const orderId = `U00${orderCounter}`;
    setOrderCounter((c) => c + 1);
    const now = new Date();
    const thaiMonthsShort = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const timeStr = `${now.getDate()} ${thaiMonthsShort[now.getMonth()]} ${now.getFullYear() + 543} • ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const orderMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const newOrder = {
      id: orderId,
      userId: currentUser.id,
      pickupName: cleanPickupName,
      customerName: `${cleanPickupName} (${currentUser.name})`,
      pickupTime: formattedOrderPickupTime,
      createdAt: timeStr,
      orderMonth: orderMonthKey,
      totalPaid: cartSubtotal,
      status: 'new',
      items: JSON.parse(JSON.stringify(cart))
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Deduct bakery stock
    setMenuData((prev) =>
      prev.map((m) => {
        if (m.category !== 'เบเกอรี่') return m;
        const orderedQty = cart
          .filter((c) => c.menuId === m.id)
          .reduce((s, c) => s + c.qty, 0);
        return orderedQty > 0 ? { ...m, stockQty: Math.max(0, (m.stockQty ?? 0) - orderedQty) } : m;
      })
    );

    setCart([]);
    setIsCartOpen(false);
    setCustomerTab('active');
    playChime('new');
    showToast(
      `201 Created — คิว #${orderId}`,
      'ส่งออเดอร์เข้าหน้าจอบาริสต้าแล้ว สามารถติดตามสถานะได้ที่แท็บคำสั่งซื้อของฉัน',
      'green'
    );
  }

  // ============================================================================
  // ORDER CANCELLATION (BOLA + 409 CONFLICT) & REORDER
  // ============================================================================
  function handleCancelCustomerOrder(order) {
    if (order.userId !== currentUser.id && currentUser.role !== 'staff') {
      showToast('403 Forbidden (BOLA)', 'คุณไม่มีสิทธิ์ยกเลิกออเดอร์ของลูกค้ารายอื่น', 'error');
      return;
    }

    if (order.status === 'preparing' || order.status === 'ready') {
      showToast(
        '409 Conflict (ปฏิเสธคำขอ)',
        'ไม่สามารถยกเลิกออเดอร์ที่บาริสต้ากำลังชงหรือเสร็จแล้วได้',
        'error'
      );
      return;
    }

    setPendingCancelOrder(order);
  }

  async function executeConfirmedCancelOrder() {
    if (!pendingCancelOrder) return;
    const target = pendingCancelOrder;

    if (backendConnected) {
      try {
        await coffeeApi.cancelOrder(currentUser.id, target.id);
        await syncFromBackend(currentUser.id);
        setPendingCancelOrder(null);
        showToast(
          `ยกเลิกคิว #${target.id} สำเร็จ`,
          'ยืนยันการยกเลิกและลบรายการออกจากคิวของร้านเรียบร้อยแล้ว'
        );
        return;
      } catch (err) {
        setPendingCancelOrder(null);
        showToast(`${err.status} ${err.title}`, err.message, 'error');
        return;
      }
    }

    // Restore bakery stock locally
    setMenuData((prev) =>
      prev.map((m) => {
        if (m.category !== 'เบเกอรี่') return m;
        const restoreQty = target.items
          .filter((it) => it.menuId === m.id)
          .reduce((s, it) => s + it.qty, 0);
        return restoreQty > 0 ? { ...m, stockQty: (m.stockQty ?? 0) + restoreQty } : m;
      })
    );

    setOrders((prev) => prev.filter((o) => o.id !== target.id));
    setPendingCancelOrder(null);
    showToast(
      `ยกเลิกคิว #${target.id} สำเร็จ`,
      'ยืนยันการยกเลิกและลบรายการออกจากคิวของร้านเรียบร้อยแล้ว'
    );
  }

  function reorderFromHistory(order) {
    let addedCount = 0;
    const outOfStockNames = [];
    const newItems = [];

    order.items.forEach((item) => {
      const menuRef = menuData.find((m) => m.id === item.menuId || m.name === item.name);
      if (menuRef && !getItemAvailability(menuRef).available) {
        outOfStockNames.push(item.name);
        return;
      }
      newItems.push({
        ...JSON.parse(JSON.stringify(item)),
        cartId: Date.now() + Math.random()
      });
      addedCount += item.qty;
    });

    if (addedCount > 0) {
      setCart((prev) => [...prev, ...newItems]);
      setCustomerTab('menu');
      setIsCartOpen(true);
      showToast('เพิ่มรายการสั่งซ้ำลงตะกร้าแล้ว', `เพิ่ม ${addedCount} รายการจากคิว #${order.id}`, 'green');
    }
    if (outOfStockNames.length > 0) {
      showToast('บางเมนูหมดชั่วคราว', `ไม่สามารถเพิ่ม ${outOfStockNames.join(', ')} ได้ในขณะนี้`, 'error');
    }
  }

  // ============================================================================
  // BARISTA KDS & ADMIN ACTIONS
  // ============================================================================
  async function handleToggleShopOpen() {
    const nextState = !shopOpen;
    if (backendConnected) {
      try {
        await coffeeApi.updateStoreSettings(currentUser.id, { shopOpen: nextState });
        await syncFromBackend(currentUser.id);
      } catch {
        // fallback below
      }
    }
    setShopOpen(nextState);
    if (nextState) {
      showToast('เปิดรับออเดอร์แล้ว', 'นักศึกษาสามารถกดสั่งเครื่องดื่มได้ตามปกติ', 'green');
    } else {
      showToast('ปิดรับออเดอร์ชั่วคราว', 'หน้าเว็บลูกค้าจะขึ้นแจ้งเตือนพักรับออเดอร์');
    }
  }

  async function handleUpdateWaitTime(val) {
    setWaitTime(val);
    if (backendConnected) {
      try {
        await coffeeApi.updateStoreSettings(currentUser.id, { waitTime: val });
      } catch {
        // ignore
      }
    }
    showToast('อัปเดตเวลารอคิวแล้ว', `แสดงบนหน้าจอลูกค้าเป็น "${val}"`);
  }

  async function advanceOrderStatus(orderId, nextStatus) {
    if (backendConnected) {
      try {
        await coffeeApi.updateOrderStatus(currentUser.id, orderId, nextStatus);
        await syncFromBackend(currentUser.id);
      } catch (err) {
        showToast(`${err.status} ${err.title}`, err.message, 'error');
        return;
      }
    } else {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          if (nextStatus === 'completed' && !o.loyaltyAwarded) {
            const drinkCups = o.items
              .filter((i) => i.category !== 'เบเกอรี่')
              .reduce((sum, i) => sum + i.qty, 0);
            if (drinkCups > 0) {
              setAccounts((accs) =>
                accs.map((a) =>
                  a.id === o.userId && a.role === 'customer'
                    ? { ...a, loyalty: Math.min(10, (a.loyalty || 0) + drinkCups) }
                    : a
                )
              );
            }
            return { ...o, status: nextStatus, loyaltyAwarded: true };
          }
          return { ...o, status: nextStatus };
        })
      );
    }

    if (nextStatus === 'preparing') {
      showToast(`รับออเดอร์ #${orderId} แล้ว`, 'กำลังพิมพ์สติกเกอร์แปะแก้ว...');
    } else if (nextStatus === 'ready') {
      playChime('ready');
      showToast(`ออเดอร์ #${orderId} เสร็จแล้ว!`, 'แจ้งเตือนไปยังมือถือลูกค้าเรียบร้อย', 'green');
    } else if (nextStatus === 'completed') {
      showToast(`ปิดงานคิว #${orderId}`, 'ย้ายรายการไปยังประวัติคำสั่งซื้อและเพิ่มแต้มสะสมให้ลูกค้าแล้ว', 'green');
    }
  }

  async function toggleIngredientStock(ingId) {
    const target = ingredients.find((i) => i.id === ingId);
    if (!target) return;
    const nextStock = !target.inStock;

    if (backendConnected) {
      try {
        await coffeeApi.toggleIngredient(currentUser.id, ingId);
        await syncFromBackend(currentUser.id);
      } catch {
        // fallback below
      }
    }
    setIngredients((prev) =>
      prev.map((i) => (i.id === ingId ? { ...i, inStock: nextStock } : i))
    );
    showToast(
      nextStock ? `เปิดใช้วัตถุดิบ "${target.name}" แล้ว` : `ปิดวัตถุดิบ "${target.name}" ชั่วคราว`,
      'อัปเดตเมนูเครื่องดื่มและท็อปปิ้งที่เกี่ยวข้องเรียบร้อยแล้ว',
      nextStock ? 'green' : 'error'
    );
  }

  async function adjustBakeryStock(itemId, delta) {
    const target = menuData.find((m) => m.id === itemId);
    if (!target || target.category !== 'เบเกอรี่') return;
    const nextQty = Math.max(0, (target.stockQty ?? 0) + delta);

    if (backendConnected) {
      try {
        await coffeeApi.adjustBakeryStock(currentUser.id, itemId, delta);
        await syncFromBackend(currentUser.id);
      } catch {
        // fallback below
      }
    }
    setMenuData((prev) =>
      prev.map((m) => (m.id === itemId ? { ...m, stockQty: nextQty } : m))
    );
    showToast(`อัปเดตสต็อก "${target.name}"`, `คงเหลือหน้าร้าน ${nextQty} ชิ้น`);
  }

  async function handleCreateNewMenu(e) {
    e.preventDefault();
    const cleanName = newMenuName.trim();
    const numPrice = Number(newMenuPrice);
    if (!cleanName || numPrice <= 0) {
      showToast('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุชื่อเมนูและราคาให้ถูกต้อง', 'error');
      return;
    }

    const payload = {
      name: cleanName,
      category: newMenuCategory,
      price: numPrice,
      emoji: newMenuEmoji,
      desc: newMenuDesc.trim() || `เมนูพิเศษสูตรของร้าน UNI BREW (${newMenuCategory})`,
      popular: newMenuPopular,
      ingredients: newMenuCategory === 'เบเกอรี่' ? [] : newMenuIngs,
      stockQty: newMenuCategory === 'เบเกอรี่' ? Number(newMenuInitialQty || 10) : null
    };

    if (backendConnected) {
      try {
        await coffeeApi.createDrink(currentUser.id, payload);
        await syncFromBackend(currentUser.id);
      } catch (err) {
        showToast(`${err.status} ${err.title}`, err.message, 'error');
        return;
      }
    } else {
      setMenuData((prev) => [
        {
          id: 'm_' + Date.now(),
          ...payload,
          isCustom: true
        },
        ...prev
      ]);
    }

    setIsAddMenuOpen(false);
    setNewMenuName('');
    setNewMenuDesc('');
    setNewMenuIngs([]);
    setNewMenuPopular(false);
    showToast(
      `เพิ่มเมนู "${cleanName}" สำเร็จ!`,
      'เมนูใหม่แสดงบนหน้ารายการสินค้าของลูกค้าพร้อมสั่งซื้อแล้ว',
      'green'
    );
  }

  async function deleteCustomMenu(item) {
    if (backendConnected) {
      try {
        await coffeeApi.deleteDrink(currentUser.id, item.id);
        await syncFromBackend(currentUser.id);
      } catch {
        // fallback below
      }
    }
    setMenuData((prev) => prev.filter((m) => m.id !== item.id));
    showToast(`ลบเมนู "${item.name}" แล้ว`, 'นำออกจากรายการสินค้าเรียบร้อย');
  }

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <div className="min-h-screen flex flex-col">
      {/* 1. TOP ROLE & ACCOUNT SWITCHER BAR (SIMULATING X-USER-ID & BOLA) */}
      <div className="bg-coffee-950 text-coffee-50 px-4 py-2.5 sticky top-0 z-50 border-b border-coffee-800/80 shadow-xs">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Simulated HTTP Header Pill */}
          <div className="flex items-center gap-2.5 text-xs">
            <span className="font-mono bg-matcha-600 text-white font-bold px-2.5 py-1 rounded-lg text-[11px] tracking-tight flex items-center gap-1.5 border border-matcha-400/30 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-matcha-200 animate-pulse"></span>
              <span>X-User-Id: {currentUser.id} ({currentUser.role})</span>
            </span>
            <span className="hidden md:inline text-coffee-300 text-xs">
              สลับบัญชีทดสอบระบบ BOLA & KDS:
            </span>
          </div>

          {/* 3 Test Accounts Switcher */}
          <div className="flex bg-coffee-900 p-1 rounded-xl gap-1 overflow-x-auto no-scrollbar border border-coffee-800">
            <button
              type="button"
              onClick={() => handleSwitchAccount(1)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap relative ${
                currentUserId === 1
                  ? 'font-bold bg-coffee-50 text-coffee-950 shadow-sm'
                  : 'font-medium text-coffee-200 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>นักศึกษา A</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchAccount(2)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap relative ${
                currentUserId === 2
                  ? 'font-bold bg-coffee-50 text-coffee-950 shadow-sm'
                  : 'font-medium text-coffee-200 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>นักศึกษา B</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchAccount(3)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap relative ${
                currentUserId === 3
                  ? 'font-bold bg-coffee-50 text-coffee-950 shadow-sm'
                  : 'font-medium text-coffee-200 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>บาริสต้า (Staff)</span>
              {activeBaristaBadgeCount > 0 && (
                <span className="ml-1 bg-matcha-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {activeBaristaBadgeCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* TOAST NOTIFICATION CONTAINER */}
      <div className="fixed top-16 right-4 z-[60] flex flex-col gap-2 pointer-events-none max-w-sm w-full">
        {toasts.map((t) => {
          let bgClass = 'bg-coffee-900 text-white border-white/10';
          if (t.color === 'green') bgClass = 'bg-matcha-700 text-white border-matcha-500/30';
          if (t.color === 'error') bgClass = 'bg-rose-700 text-white border-rose-400/40';
          return (
            <div
              key={t.id}
              className={`${bgClass} p-3.5 rounded-2xl shadow-xl border pointer-events-auto transition-all animate-fade-in`}
            >
              <div className="font-bold text-xs">{t.title}</div>
              <div className="text-[11px] opacity-95 mt-0.5 leading-relaxed">{t.message}</div>
            </div>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* 2. CUSTOMER VIEW (CLEAN & AIRY)                                       */}
      {/* ===================================================================== */}
      {currentUser.role === 'customer' && (
        <div className="flex-1 pb-28 animate-fade-in">
          {/* Shop Header */}
          <header className="bg-white/95 backdrop-blur-md border-b border-coffee-200/70 sticky top-[46px] sm:top-[50px] z-30">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-3.5 pb-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-coffee-800 to-coffee-950 text-coffee-50 flex items-center justify-center shadow-xs shrink-0 border border-coffee-700/40 relative">
                  <Coffee className="w-5 h-5" />
                  <span className="w-3 h-3 rounded-full bg-matcha-500 border-2 border-white absolute -bottom-0.5 -right-0.5"></span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-bold text-base sm:text-lg text-coffee-950 tracking-tight">
                      Black Caffee
                    </h1>
                    {shopOpen ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-matcha-50 text-matcha-700 border border-matcha-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-matcha-500 animate-pulse"></span>
                        เปิดรับออเดอร์
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                        พักรับออเดอร์ชั่วคราว
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-coffee-600 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-matcha-600" />
                      ใต้อาคารบุญชูปณิธาน
                    </span>
                    <span className="text-coffee-300">•</span>
                    <span className="flex items-center gap-1 font-medium text-coffee-800 bg-coffee-100/80 px-2 py-0.5 rounded-md">
                      <Clock className="w-3.5 h-3.5 text-coffee-700" />
                      รอประมาณ <span>{waitTime}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Cart Button */}
              <button
                type="button"
                onClick={() => {
                  setPickupNameError('');
                  setIsCartOpen(true);
                }}
                className="relative p-2.5 rounded-2xl bg-coffee-100/80 hover:bg-coffee-200/80 text-coffee-900 transition-colors shrink-0 border border-coffee-200/80"
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-1.5 -right-1.5 bg-matcha-600 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                  {totalCartQty}
                </span>
              </button>
            </div>

            {/* Customer Sub-Navigation Tabs */}
            <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-1 pb-3">
              <div className="grid grid-cols-3 gap-1.5 bg-coffee-100/80 p-1 rounded-2xl border border-coffee-200/70">
                <button
                  type="button"
                  onClick={() => setCustomerTab('menu')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs transition-all ${
                    customerTab === 'menu'
                      ? 'font-bold bg-white text-coffee-950 shadow-xs'
                      : 'font-medium text-coffee-700 hover:text-coffee-950'
                  }`}
                >
                  <Coffee className="w-3.5 h-3.5 shrink-0 text-matcha-600" />
                  <span>รายการสินค้า</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerTab('active')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs transition-all ${
                    customerTab === 'active'
                      ? 'font-bold bg-white text-coffee-950 shadow-xs'
                      : 'font-medium text-coffee-700 hover:text-coffee-950'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>คำสั่งซื้อของฉัน</span>
                  {myActiveOrders.length > 0 && (
                    <span className="bg-matcha-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                      {myActiveOrders.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerTab('history')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs transition-all ${
                    customerTab === 'history'
                      ? 'font-bold bg-white text-coffee-950 shadow-xs'
                      : 'font-medium text-coffee-700 hover:text-coffee-950'
                  }`}
                >
                  <History className="w-3.5 h-3.5 shrink-0" />
                  <span>ประวัติคำสั่งซื้อ</span>
                  <span className="bg-coffee-200/80 text-coffee-800 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    {myCompletedOrders.length}
                  </span>
                </button>
              </div>
            </div>
          </header>

          {/* Main Customer Container */}
          <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
            {/* BOLA Privacy Context Bar */}
            <div className="bg-white border border-coffee-200/80 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-2 text-xs shadow-2xs">
              <div className="flex items-center gap-2 text-coffee-700">
                <ShieldCheck className="w-4 h-4 text-matcha-600 shrink-0" />
                <span>
                  กำลังใช้งานในชื่อ <strong className="text-coffee-950">{currentUser.name}</strong>
                </span>
              </div>
              <span className="font-mono text-[10px] bg-matcha-50 text-matcha-700 border border-matcha-200/80 px-2.5 py-0.5 rounded-md font-semibold">
                Private Session
              </span>
            </div>

            {/* Shop Closed Warning Banner */}
            {!shopOpen && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3 text-rose-800">
                <PauseCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-sm">ขณะนี้ร้านพักรับออเดอร์ชั่วคราว</h3>
                  <p className="text-xs text-rose-700 mt-0.5 leading-relaxed">
                    บาริสต้ากำลังเร่งเคลียร์คิวช่วงพักเที่ยง สามารถเลือกดูรายการเมนูก่อนได้ครับ
                  </p>
                </div>
              </div>
            )}

            {/* TAB 1: รายการสินค้า (MENU) */}
            {customerTab === 'menu' && (
              <div className="space-y-6 animate-fade-in">
                {/* Digital Loyalty Card */}
                <div className="bg-gradient-to-br from-white via-coffee-50/40 to-matcha-50/50 border border-coffee-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-matcha-700 bg-matcha-100/80 border border-matcha-200 px-2.5 py-0.5 rounded-full">
                          บัตรสะสมแต้ม
                        </span>
                        <span className="text-xs text-coffee-600">ครบ 10 แก้ว ฟรี 1 แก้ว</span>
                      </div>
                      <h3 className="font-bold text-sm sm:text-base text-coffee-950 mt-1.5">
                        สะสมแต้มเครื่องดื่มของคุณ
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-bold text-matcha-700">
                        {currentUser.loyalty || 0}/10
                      </span>
                      <span className="block text-[10px] text-coffee-500">แก้วที่สะสม</span>
                    </div>
                  </div>
                  {/* 10 Stamps Visual */}
                  <div className="grid grid-cols-10 gap-1.5 sm:gap-2.5 mt-4">
                    {Array.from({ length: 10 }, (_, idx) => {
                      const stepNum = idx + 1;
                      const filled = stepNum <= (currentUser.loyalty || 0);
                      const isFreeCup = stepNum === 10;
                      return (
                        <div
                          key={stepNum}
                          className={`aspect-square rounded-full flex items-center justify-center text-[10px] font-bold border ${
                            filled
                              ? 'bg-matcha-600 text-white border-matcha-600 shadow-2xs'
                              : isFreeCup
                              ? 'bg-matcha-50 text-matcha-700 border-matcha-300 border-dashed'
                              : 'bg-coffee-50 text-coffee-400 border-coffee-200'
                          }`}
                        >
                          {filled ? '✓' : isFreeCup ? '🎁' : stepNum}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Search & Category Filter */}
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-coffee-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ค้นหาเมนูเครื่องดื่มหรือเบเกอรี่..."
                      className="w-full pl-11 pr-4 py-3 bg-white border border-coffee-200 rounded-2xl text-sm placeholder:text-coffee-400 focus:outline-none focus:ring-2 focus:ring-matcha-600/20 focus:border-matcha-600 transition-all shadow-2xs"
                    />
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                            active
                              ? 'bg-coffee-900 text-coffee-50 shadow-2xs'
                              : 'bg-white text-coffee-700 border border-coffee-200 hover:bg-coffee-50 hover:text-coffee-950'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Menu Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredMenu.length === 0 ? (
                    <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-coffee-200/80">
                      <p className="text-sm text-coffee-500">
                        ไม่พบเมนูที่ค้นหา ลองเปลี่ยนคำค้นหาดูนะครับ
                      </p>
                    </div>
                  ) : (
                    filteredMenu.map((item) => {
                      const status = getItemAvailability(item);
                      return (
                        <div
                          key={item.id}
                          className={`bg-white rounded-2xl p-4 border border-coffee-200/80 shadow-2xs flex gap-4 items-center transition-all ${
                            !status.available
                              ? 'opacity-60'
                              : 'hover:border-matcha-400 hover:shadow-xs'
                          }`}
                        >
                          <div className="w-20 h-20 rounded-2xl bg-coffee-50 border border-coffee-100 flex items-center justify-center text-4xl shrink-0 relative">
                            {item.emoji}
                            {item.popular && status.available && (
                              <span className="absolute -top-1.5 -left-1.5 bg-matcha-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shadow-2xs">
                                ขายดี
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                            <div>
                              <h3 className="font-bold text-sm sm:text-[15px] text-coffee-950 truncate">
                                {item.name}
                              </h3>
                              <p className="text-xs text-coffee-600 line-clamp-2 mt-1 leading-relaxed">
                                {item.desc}
                              </p>
                            </div>
                            <div className="flex items-center justify-between mt-3 pt-2 border-t border-coffee-100 gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm sm:text-base text-coffee-900">
                                  {item.price} ฿
                                </span>
                                {item.category === 'เบเกอรี่' && status.available && (
                                  <span className="text-[10px] font-semibold bg-matcha-50 text-matcha-700 border border-matcha-200 px-2 py-0.5 rounded-md">
                                    {status.reason}
                                  </span>
                                )}
                              </div>
                              {!status.available ? (
                                <span
                                  className="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200/80 text-[10px] font-bold truncate max-w-[125px]"
                                  title={status.reason}
                                >
                                  {status.reason}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={!shopOpen}
                                  onClick={() => openCustomModal(item)}
                                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all shrink-0 ${
                                    shopOpen
                                      ? 'bg-coffee-800 hover:bg-matcha-700 text-white shadow-2xs active:scale-95'
                                      : 'bg-coffee-200 text-coffee-400 cursor-not-allowed'
                                  }`}
                                >
                                  <span>+ เลือก</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: คำสั่งซื้อของฉัน (ACTIVE ORDERS) */}
            {customerTab === 'active' && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <h2 className="font-bold text-base sm:text-lg text-coffee-950">
                    คำสั่งซื้อที่กำลังดำเนินการ
                  </h2>
                  <p className="text-xs text-coffee-600 mt-0.5">
                    ติดตามสถานะคิวแบบเรียลไทม์ เมื่อรับสินค้าแล้วรายการจะย้ายไปที่ประวัติคำสั่งซื้อ
                  </p>
                </div>

                <div className="space-y-3.5">
                  {myActiveOrders.length === 0 ? (
                    <div className="bg-white border border-dashed border-coffee-200 rounded-2xl p-8 text-center space-y-3">
                      <div className="text-3xl">☕</div>
                      <div>
                        <p className="font-bold text-sm text-coffee-900">
                          ไม่มีคำสั่งซื้อที่กำลังดำเนินการ
                        </p>
                        <p className="text-xs text-coffee-500 mt-0.5">
                          ออเดอร์ที่รับสินค้าแล้วจะย้ายไปอยู่ที่แท็บ "ประวัติคำสั่งซื้อ"
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCustomerTab('menu')}
                        className="px-4 py-2 rounded-xl bg-coffee-800 hover:bg-coffee-900 text-white text-xs font-bold"
                      >
                        ไปเลือกสั่งเครื่องดื่ม
                      </button>
                    </div>
                  ) : (
                    myActiveOrders.map((order) => {
                      let step = 1;
                      let statusTitle = '1. รับออเดอร์แล้ว — รอบาริสต้ากดรับคิว';
                      let statusColor = 'border-coffee-300 bg-coffee-100/70';
                      let badgeColor = 'bg-coffee-700 text-white';

                      if (order.status === 'preparing') {
                        step = 2;
                        statusTitle = '2. บาริสต้ากำลังชงเครื่องดื่มของคุณ...';
                        statusColor = 'border-coffee-500 bg-coffee-100/95';
                        badgeColor = 'bg-coffee-900 text-white';
                      } else if (order.status === 'ready') {
                        step = 3;
                        statusTitle = '3. เสร็จแล้ว! มารับที่เคาน์เตอร์ได้เลย 🎉';
                        statusColor = 'border-matcha-500 bg-matcha-50 pulse-ready';
                        badgeColor = 'bg-matcha-600 text-white';
                      }

                      const itemsSummary = order.items
                        .map((i) => `${i.qty}x ${i.name}`)
                        .join(', ');
                      const isCancellable = order.status === 'new';

                      return (
                        <div
                          key={order.id}
                          className={`rounded-2xl border-2 ${statusColor} p-4 shadow-2xs transition-all`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`px-3 py-1 rounded-xl font-mono font-bold text-sm ${badgeColor} shrink-0`}
                              >
                                #{order.id}
                              </span>
                              <div>
                                <h3 className="font-bold text-sm text-coffee-950">{statusTitle}</h3>
                                <p className="text-xs text-coffee-700 font-medium mt-0.5">
                                  {itemsSummary}
                                </p>
                                <p className="text-[11px] text-coffee-600 mt-1">
                                  ผู้มารับหน้าร้าน:{' '}
                                  <strong className="text-coffee-950">
                                    {order.pickupName || order.customerName}
                                  </strong>
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <span className="text-[11px] font-semibold bg-white px-2.5 py-0.5 rounded-lg border border-coffee-200 text-coffee-800">
                                {order.pickupTime}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCancelCustomerOrder(order)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1 ${
                                  isCancellable
                                    ? 'bg-white hover:bg-rose-100 text-rose-700 border-rose-200'
                                    : 'bg-white/70 hover:bg-rose-50 text-stone-500 border-stone-300'
                                }`}
                              >
                                <XCircle className="w-3 h-3" />
                                <span>ยกเลิก</span>
                              </button>
                            </div>
                          </div>

                          {/* 3-Step Progress Bar */}
                          <div className="grid grid-cols-3 gap-2 mt-3.5 text-center text-[11px] font-semibold">
                            <div className="space-y-1">
                              <div
                                className={`h-1.5 rounded-full ${
                                  step >= 1 ? 'bg-matcha-600' : 'bg-coffee-200'
                                }`}
                              ></div>
                              <span className={step >= 1 ? 'text-coffee-900' : 'text-coffee-400'}>
                                1. รับออเดอร์
                              </span>
                            </div>
                            <div className="space-y-1">
                              <div
                                className={`h-1.5 rounded-full ${
                                  step >= 2 ? 'bg-matcha-600' : 'bg-coffee-200'
                                }`}
                              ></div>
                              <span className={step >= 2 ? 'text-coffee-900' : 'text-coffee-400'}>
                                2. กำลังชง
                              </span>
                            </div>
                            <div className="space-y-1">
                              <div
                                className={`h-1.5 rounded-full ${
                                  step >= 3 ? 'bg-matcha-600' : 'bg-coffee-200'
                                }`}
                              ></div>
                              <span
                                className={
                                  step >= 3 ? 'text-matcha-700 font-bold' : 'text-coffee-400'
                                }
                              >
                                3. พร้อมรับ
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: ประวัติคำสั่งซื้อ (ORDER HISTORY) */}
            {customerTab === 'history' && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <h2 className="font-bold text-base sm:text-lg text-coffee-950">
                    ประวัติคำสั่งซื้อที่สำเร็จแล้ว
                  </h2>
                  <p className="text-xs text-coffee-600 mt-0.5">
                    รายการที่คุณได้รับสินค้าเรียบร้อยแล้ว สามารถกดสั่งซ้ำเมนูเดิมได้ทันที
                  </p>
                </div>

                <div className="space-y-3.5">
                  {myCompletedOrders.length === 0 ? (
                    <div className="bg-white border border-dashed border-coffee-200 rounded-2xl p-8 text-center space-y-2">
                      <div className="text-3xl">🧾</div>
                      <p className="font-bold text-sm text-coffee-900">
                        ยังไม่มีประวัติคำสั่งซื้อของ {currentUser.name}
                      </p>
                      <p className="text-xs text-coffee-500">
                        เมื่อคุณรับเครื่องดื่มเรียบร้อยแล้ว รายการจะถูกย้ายมาเก็บไว้ที่นี่ครับ
                      </p>
                    </div>
                  ) : (
                    myCompletedOrders.map((order) => {
                      const computedTotal =
                        order.totalPaid !== undefined
                          ? order.totalPaid
                          : order.items.reduce((sum, i) => sum + (i.unitPrice || 0) * i.qty, 0);

                      return (
                        <div
                          key={order.id}
                          className="bg-white rounded-2xl border border-coffee-200 p-4 shadow-2xs space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-coffee-100 pb-2.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-xs bg-coffee-100 text-coffee-900 px-2.5 py-1 rounded-lg">
                                #{order.id}
                              </span>
                              <div>
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-matcha-700 bg-matcha-50 px-2 py-0.5 rounded-full">
                                  <CheckCircle2 className="w-3 h-3" />
                                  ได้รับสินค้าแล้ว
                                </span>
                                <p className="text-[11px] text-coffee-500 mt-0.5">
                                  {order.createdAt} • {order.pickupTime}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-[11px] text-coffee-500 block">
                                ยอดชำระสุทธิ
                              </span>
                              <span className="font-bold text-sm text-coffee-900">
                                {computedTotal} ฿
                              </span>
                            </div>
                          </div>

                          <div>
                            {order.items.map((it, idx) => {
                              const specs = [
                                it.type,
                                it.bean,
                                it.sweet,
                                ...(it.toppings || [])
                              ]
                                .filter(Boolean)
                                .join(' • ');
                              return (
                                <div
                                  key={idx}
                                  className="flex items-start justify-between gap-2 text-xs py-1.5 border-b border-coffee-100 last:border-b-0"
                                >
                                  <div>
                                    <span className="font-bold text-coffee-900">
                                      {it.qty}x {it.name}
                                    </span>
                                    {specs && (
                                      <p className="text-[11px] text-coffee-600">{specs}</p>
                                    )}
                                    {it.note && (
                                      <p className="text-[11px] text-amber-700">
                                        หมายเหตุ: {it.note}
                                      </p>
                                    )}
                                  </div>
                                  <span className="font-semibold text-coffee-800 shrink-0">
                                    {(it.unitPrice || 0) * it.qty} ฿
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          <div className="pt-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => reorderFromHistory(order)}
                              className="px-3.5 py-2 rounded-xl bg-coffee-100 hover:bg-coffee-200 text-coffee-900 text-xs font-bold flex items-center gap-1.5 transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>สั่งซ้ำรายการนี้</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </main>

          {/* Floating Bottom Cart Bar */}
          {totalCartQty > 0 && (
            <div className="fixed bottom-5 inset-x-0 z-30 px-4">
              <div className="max-w-3xl mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    setPickupNameError('');
                    setIsCartOpen(true);
                  }}
                  className="w-full bg-coffee-900 hover:bg-coffee-950 text-white rounded-2xl p-4 shadow-xl border border-coffee-700/60 flex items-center justify-between transition-all active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="bg-matcha-500 text-white font-bold text-sm w-8 h-8 rounded-xl flex items-center justify-center shadow-2xs">
                      {totalCartQty}
                    </span>
                    <div className="text-left">
                      <p className="text-sm font-bold">ดูตะกร้าและชำระเงิน</p>
                      <p className="text-[11px] text-coffee-200">รับหน้าร้านไม่ต้องต่อคิว</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base text-matcha-200">{cartSubtotal} ฿</span>
                    <ChevronRight className="w-5 h-5 text-coffee-300" />
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. BARISTA KDS & ADMIN VIEW (CLEAN)                                   */}
      {/* ===================================================================== */}
      {currentUser.role === 'staff' && (
        <div className="flex-1 bg-coffee-50 pb-12 animate-fade-in">
          {/* Barista Control Header */}
          <div className="bg-white border-b border-coffee-200/80 px-4 sm:px-6 py-4">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="w-2.5 h-2.5 rounded-full bg-matcha-500"></span>
                  <h1 className="font-bold text-lg sm:text-xl text-coffee-950 tracking-tight">
                    Barista KDS — จัดการออเดอร์หน้าร้าน
                  </h1>
                  <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-md bg-matcha-50 text-matcha-700 border border-matcha-200 font-semibold">
                    Staff Mode
                  </span>
                </div>
                <p className="text-xs text-coffee-600 mt-1">
                  จัดการคิวเครื่องดื่มและอัปเดตสถานะสต็อกหน้าร้านแบบเรียลไทม์
                </p>
              </div>

              {/* Live Store Controls */}
              <div className="flex flex-wrap items-center gap-3 bg-coffee-50/90 p-2 rounded-2xl border border-coffee-200/80">
                <div className="flex items-center gap-2 pl-2 pr-3 border-r border-coffee-200">
                  <span className="text-xs font-medium text-coffee-700">หน้าร้าน:</span>
                  <button
                    type="button"
                    onClick={handleToggleShopOpen}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-colors ${
                      shopOpen ? 'bg-matcha-600' : 'bg-rose-600'
                    }`}
                  >
                    {shopOpen ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>เปิดรับออเดอร์</span>
                      </>
                    ) : (
                      <>
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>พักรับออเดอร์ชั่วคราว</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2 pr-1">
                  <span className="text-xs font-medium text-coffee-700">เวลารอคิว:</span>
                  <select
                    value={waitTime}
                    onChange={(e) => handleUpdateWaitTime(e.target.value)}
                    className="bg-white border border-coffee-200 text-coffee-900 text-xs font-semibold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-matcha-600/20"
                  >
                    <option value="5-10 นาที">5-10 นาที (คิวว่าง)</option>
                    <option value="10-15 นาที">10-15 นาที (ปกติ)</option>
                    <option value="15-20 นาที">15-20 นาที (เริ่มแน่น)</option>
                    <option value="25+ นาที">25+ นาที (ช่วงพักเที่ยง)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Barista Sub-Navigation Tabs */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
            <div className="inline-flex flex-wrap items-center gap-1.5 bg-coffee-100/90 p-1 rounded-2xl border border-coffee-200/80">
              <button
                type="button"
                onClick={() => setBaristaTab('orders')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm flex items-center gap-2 transition-all ${
                  baristaTab === 'orders'
                    ? 'font-bold bg-white text-coffee-950 shadow-xs'
                    : 'font-medium text-coffee-700 hover:text-coffee-950'
                }`}
              >
                <ClipboardList className="w-4 h-4 text-matcha-600" />
                <span>กระดานออเดอร์ (Order Board)</span>
              </button>
              <button
                type="button"
                onClick={() => setBaristaTab('stock')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm flex items-center gap-2 transition-all ${
                  baristaTab === 'stock'
                    ? 'font-bold bg-white text-coffee-950 shadow-xs'
                    : 'font-medium text-coffee-700 hover:text-coffee-950'
                }`}
              >
                <PackageCheck className="w-4 h-4" />
                <span>วัตถุดิบ & เบเกอรี่</span>
              </button>
              <button
                type="button"
                onClick={() => setBaristaTab('history')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm flex items-center gap-2 transition-all ${
                  baristaTab === 'history'
                    ? 'font-bold bg-white text-coffee-950 shadow-xs'
                    : 'font-medium text-coffee-700 hover:text-coffee-950'
                }`}
              >
                <History className="w-4 h-4" />
                <span>ประวัติคำสั่งซื้อทั้งหมด</span>
                <span className="bg-coffee-200 text-coffee-900 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {allCompletedOrders.length}
                </span>
              </button>
            </div>

            {/* SUB-VIEW A: 3-COLUMN KANBAN ORDER BOARD */}
            {baristaTab === 'orders' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
                {/* Column 1: New Orders */}
                <div className="bg-white border border-coffee-200/90 rounded-2xl p-4 flex flex-col min-h-[460px] shadow-2xs">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-coffee-100">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-coffee-500"></span>
                      <h2 className="font-bold text-coffee-950 text-sm sm:text-base">
                        1. ออเดอร์เข้าใหม่
                      </h2>
                    </div>
                    <span className="bg-coffee-100 text-coffee-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {newOrders.length}
                    </span>
                  </div>
                  <div className="space-y-3.5 flex-1">
                    {newOrders.length === 0 ? (
                      <div className="text-center py-16 text-xs text-coffee-400 border border-dashed border-coffee-200 rounded-2xl bg-coffee-50/50">
                        ไม่มีออเดอร์ในขั้นตอนนี้
                      </div>
                    ) : (
                      newOrders.map((order) => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          columnType="new"
                          onAdvance={advanceOrderStatus}
                        />
                      ))
                    )}
                  </div>
                </div>

                {/* Column 2: Preparing */}
                <div className="bg-white border border-coffee-200/90 rounded-2xl p-4 flex flex-col min-h-[460px] shadow-2xs">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-coffee-100">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-coffee-800"></span>
                      <h2 className="font-bold text-coffee-950 text-sm sm:text-base">
                        2. ออเดอร์ที่กำลังเตรียม
                      </h2>
                    </div>
                    <span className="bg-coffee-800 text-coffee-50 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {prepOrders.length}
                    </span>
                  </div>
                  <div className="space-y-3.5 flex-1">
                    {prepOrders.length === 0 ? (
                      <div className="text-center py-16 text-xs text-coffee-400 border border-dashed border-coffee-200 rounded-2xl bg-coffee-50/50">
                        ไม่มีออเดอร์ในขั้นตอนนี้
                      </div>
                    ) : (
                      prepOrders.map((order) => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          columnType="preparing"
                          onAdvance={advanceOrderStatus}
                        />
                      ))
                    )}
                  </div>
                </div>

                {/* Column 3: Ready for Pick-up */}
                <div className="bg-white border border-matcha-200 rounded-2xl p-4 flex flex-col min-h-[460px] shadow-2xs">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-matcha-100">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-matcha-500"></span>
                      <h2 className="font-bold text-matcha-900 text-sm sm:text-base">
                        3. พร้อมรับที่เคาน์เตอร์
                      </h2>
                    </div>
                    <span className="bg-matcha-100 text-matcha-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {readyOrders.length}
                    </span>
                  </div>
                  <div className="space-y-3.5 flex-1">
                    {readyOrders.length === 0 ? (
                      <div className="text-center py-16 text-xs text-coffee-400 border border-dashed border-coffee-200 rounded-2xl bg-coffee-50/50">
                        ไม่มีออเดอร์ในขั้นตอนนี้
                      </div>
                    ) : (
                      readyOrders.map((order) => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          columnType="ready"
                          onAdvance={advanceOrderStatus}
                        />
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SUB-VIEW B: INGREDIENTS & BAKERY STOCK MANAGEMENT */}
            {baristaTab === 'stock' && (
              <div className="mt-5 space-y-6">
                {/* Top Action Header */}
                <div className="bg-white border border-coffee-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-base sm:text-lg text-coffee-950">
                      จัดการสต็อกวัตถุดิบ & เบเกอรี่
                    </h2>
                    <p className="text-xs text-coffee-600 mt-0.5">
                      อัปเดตสถานะวัตถุดิบและจำนวนชิ้นคงเหลือหน้าร้าน ซิงก์กับหน้าลูกค้าทันที
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddMenuOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-coffee-800 hover:bg-coffee-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>+ เพิ่มเมนูใหม่</span>
                  </button>
                </div>

                {/* 1. Ingredients Availability */}
                <div className="bg-white border border-coffee-200/90 rounded-2xl p-4 sm:p-6 shadow-2xs">
                  <div className="pb-4 border-b border-coffee-100">
                    <h2 className="font-bold text-base sm:text-lg text-coffee-950">
                      1. สถานะวัตถุดิบเครื่องดื่ม & ท็อปปิ้ง
                    </h2>
                    <p className="text-xs text-coffee-600 mt-0.5">
                      หากกดปิดวัตถุดิบ เมนูเครื่องดื่มที่ใช้ส่วนผสมนั้นจะปิดรับออเดอร์อัตโนมัติ
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-4">
                    {ingredients.map((ing) => (
                      <div
                        key={ing.id}
                        className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-colors ${
                          ing.inStock
                            ? 'border-coffee-200 bg-white'
                            : 'border-rose-200 bg-rose-50/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl shrink-0">{ing.emoji}</span>
                          <div className="min-w-0">
                            <h4
                              className="font-bold text-xs sm:text-sm text-coffee-950 truncate"
                              title={ing.name}
                            >
                              {ing.name}
                            </h4>
                            <span
                              className={`text-[11px] font-medium ${
                                ing.inStock ? 'text-matcha-600' : 'text-rose-600'
                              }`}
                            >
                              {ing.inStock ? 'มีวัตถุดิบพร้อมใช้' : 'วัตถุดิบหมดชั่วคราว'}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleIngredientStock(ing.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
                            ing.inStock
                              ? 'bg-matcha-100 text-matcha-800 hover:bg-matcha-200'
                              : 'bg-rose-600 text-white hover:bg-rose-700'
                          }`}
                        >
                          {ing.inStock ? 'เปิดใช้' : 'หมด'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Bakery Piece-Count Stock */}
                <div className="bg-white border border-coffee-200/90 rounded-2xl p-4 sm:p-6 shadow-2xs">
                  <div className="pb-4 border-b border-coffee-100">
                    <h2 className="font-bold text-base sm:text-lg text-coffee-950">
                      2. เบเกอรี่ (นับจำนวนชิ้น)
                    </h2>
                    <p className="text-xs text-coffee-600 mt-0.5">
                      ปรับจำนวนชิ้นคงเหลือหน้าร้าน หากเหลือ 0 ชิ้น หน้าลูกค้าจะขึ้นสถานะสินค้าหมด
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-4">
                    {menuData
                      .filter((m) => m.category === 'เบเกอรี่')
                      .map((item) => {
                        const qty = item.stockQty ?? 0;
                        const isOut = qty === 0;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-colors ${
                              isOut
                                ? 'border-rose-200 bg-rose-50/50'
                                : 'border-coffee-200 bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-3xl shrink-0">{item.emoji}</span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <h4 className="font-bold text-xs sm:text-sm text-coffee-950 truncate">
                                    {item.name}
                                  </h4>
                                  {item.isCustom && (
                                    <button
                                      type="button"
                                      onClick={() => deleteCustomMenu(item)}
                                      className="text-rose-500 hover:text-rose-700"
                                      title="ลบเมนู"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                                <p className="text-[11px] text-coffee-600">
                                  {item.price} ฿ •{' '}
                                  {isOut ? (
                                    <span className="text-rose-600 font-bold">สินค้าหมด</span>
                                  ) : (
                                    `คงเหลือ ${qty} ชิ้น`
                                  )}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0 bg-coffee-50 p-1 rounded-xl border border-coffee-200">
                              <button
                                type="button"
                                disabled={qty <= 0}
                                onClick={() => adjustBakeryStock(item.id, -1)}
                                className="w-7 h-7 rounded-lg bg-white text-coffee-900 font-bold flex items-center justify-center shadow-2xs disabled:opacity-40"
                              >
                                -
                              </button>
                              <span className="w-7 text-center font-mono font-bold text-xs text-coffee-950">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustBakeryStock(item.id, 1)}
                                className="w-7 h-7 rounded-lg bg-white text-coffee-900 font-bold flex items-center justify-center shadow-2xs"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}

            {/* SUB-VIEW C: BARISTA ALL CUSTOMERS ORDER HISTORY WITH MONTH FILTER */}
            {baristaTab === 'history' && (
              <div className="mt-5 space-y-4">
                <div className="bg-white border border-coffee-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-bold text-base sm:text-lg text-coffee-950">
                      ประวัติคำสั่งซื้อของลูกค้าทั้งหมด
                    </h2>
                    <p className="text-xs text-coffee-600 mt-0.5">
                      แสดงรายการออเดอร์ที่ส่งมอบสำเร็จแล้วทั้งหมด สามารถกรองดูตามรายเดือนได้
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="barista-history-month-filter"
                        className="text-xs font-semibold text-coffee-700 whitespace-nowrap"
                      >
                        กรองตามเดือน:
                      </label>
                      <select
                        id="barista-history-month-filter"
                        value={baristaMonthFilter}
                        onChange={(e) => setBaristaMonthFilter(e.target.value)}
                        className="bg-coffee-50 border border-coffee-200 text-coffee-900 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-matcha-600/20"
                      >
                        <option value="all">แสดงทั้งหมด (All Months)</option>
                        <option value="2026-12">ธันวาคม 2569 (Dec 2026)</option>
                        <option value="2026-11">พฤศจิกายน 2569 (Nov 2026)</option>
                        <option value="2026-10">ตุลาคม 2569 (Oct 2026)</option>
                      </select>
                    </div>

                    <div className="bg-matcha-50 border border-matcha-200 px-3.5 py-1.5 rounded-xl text-right">
                      <span className="text-[10px] text-matcha-700 block font-medium">
                        ยอดรวม ({filteredBaristaHistory.length} ออเดอร์)
                      </span>
                      <span className="font-bold text-sm text-matcha-800">
                        {baristaHistoryRevenue} ฿
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3.5">
                  {filteredBaristaHistory.length === 0 ? (
                    <div className="col-span-full bg-white border border-dashed border-stone-300 rounded-2xl p-10 text-center space-y-1.5">
                      <div className="text-3xl">📂</div>
                      <p className="font-bold text-sm text-stone-800">
                        ไม่พบประวัติคำสั่งซื้อในเดือนที่เลือก
                      </p>
                      <p className="text-xs text-stone-500">
                        ลองเลือกตัวกรองเป็น "แสดงทั้งหมด" เพื่อดูรายการย้อนหลังทั้งหมดครับ
                      </p>
                    </div>
                  ) : (
                    filteredBaristaHistory.map((order) => {
                      const paid =
                        order.totalPaid !== undefined
                          ? order.totalPaid
                          : order.items.reduce((s, it) => s + (it.unitPrice || 0) * it.qty, 0);

                      return (
                        <div
                          key={order.id}
                          className="bg-white rounded-2xl border border-coffee-200/90 p-4 shadow-2xs space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2 border-b border-coffee-100 pb-2.5">
                            <div className="flex items-start gap-2.5">
                              <span className="font-mono font-bold text-xs bg-coffee-100 text-coffee-950 px-2.5 py-1 rounded-lg border border-coffee-200/80">
                                #{order.id}
                              </span>
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-xs text-coffee-950">
                                    ผู้รับ: {order.pickupName || order.customerName}
                                  </span>
                                  <span className="text-[10px] text-coffee-600 bg-coffee-50 border border-coffee-200/60 px-1.5 py-0.5 rounded">
                                    {order.customerName}
                                  </span>
                                </div>
                                <p className="text-[11px] text-coffee-500 mt-0.5">
                                  {order.createdAt} • {order.pickupTime}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-matcha-700 bg-matcha-50 border border-matcha-200 px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3" />
                                ส่งมอบแล้ว
                              </span>
                              <span className="block font-bold text-sm text-coffee-950 mt-1">
                                {paid} ฿
                              </span>
                            </div>
                          </div>

                          <div>
                            {order.items.map((it, idx) => {
                              const specs = [
                                it.type,
                                it.bean,
                                it.sweet,
                                ...(it.toppings || [])
                              ]
                                .filter(Boolean)
                                .join(' • ');
                              return (
                                <div
                                  key={idx}
                                  className="flex items-start justify-between gap-2 text-xs py-1.5 border-b border-coffee-100 last:border-b-0"
                                >
                                  <div>
                                    <span className="font-bold text-coffee-950">
                                      {it.qty}x {it.name}
                                    </span>
                                    {specs && (
                                      <p className="text-[11px] text-coffee-600">{specs}</p>
                                    )}
                                    {it.note && (
                                      <p className="text-[11px] text-coffee-800 font-medium">
                                        หมายเหตุ: {it.note}
                                      </p>
                                    )}
                                  </div>
                                  <span className="font-semibold text-coffee-800 shrink-0">
                                    {(it.unitPrice || 0) * it.qty} ฿
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 4: CONFIRM CANCEL ORDER MODAL                                   */}
      {/* ===================================================================== */}
      {pendingCancelOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 animate-fade-in">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1.5">
              <h3 className="font-bold text-base sm:text-lg text-stone-900">
                ยืนยันการยกเลิกคำสั่งซื้อ?
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                คุณต้องการยกเลิกคำสั่งซื้อ{' '}
                <strong className="font-mono text-rose-700">#{pendingCancelOrder.id}</strong> (
                <span>
                  {pendingCancelOrder.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                </span>
                ) ใช่หรือไม่? หากยกเลิกแล้วจะไม่สามารถกู้คืนคิวนี้ได้
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingCancelOrder(null)}
                className="py-2.5 px-4 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 font-bold text-xs sm:text-sm transition-colors"
              >
                ไม่ยกเลิก (เก็บไว้)
              </button>
              <button
                type="button"
                onClick={executeConfirmedCancelOrder}
                className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors"
              >
                ยืนยันยกเลิกออเดอร์
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1: DRINK CUSTOMIZATION MODAL                                    */}
      {/* ===================================================================== */}
      {customModalItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-slide-up">
            {/* Modal Header */}
            <div className="relative p-4 sm:p-5 border-b border-coffee-100 flex items-center gap-3.5 bg-coffee-50">
              <div className="w-16 h-16 rounded-2xl bg-white border border-coffee-200 flex items-center justify-center text-3xl shadow-2xs shrink-0">
                {customModalItem.emoji}
              </div>
              <div className="flex-1 pr-8">
                <h3 className="font-bold text-lg text-coffee-900">{customModalItem.name}</h3>
                <p className="text-xs text-coffee-600 line-clamp-2 mt-0.5">
                  {customModalItem.desc}
                </p>
                <p className="text-sm font-bold text-coffee-800 mt-1">
                  {customModalItem.category === 'เบเกอรี่'
                    ? `${customModalItem.price} ฿ (คงเหลือ ${customModalItem.stockQty} ชิ้น)`
                    : `เริ่มต้น ${customModalItem.price} ฿`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCustomModalItem(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-coffee-800 flex items-center justify-center border border-coffee-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1">
              {customModalItem.category !== 'เบเกอรี่' && (
                <>
                  {/* 1. Drink Type */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="font-bold text-sm text-coffee-900">รูปแบบเครื่องดื่ม</label>
                      <span className="text-[11px] bg-coffee-100 text-coffee-700 px-2 py-0.5 rounded-full">
                        เลือก 1 ข้อ
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: 'ร้อน', label: '🔥 ร้อน (Hot)', price: 0, priceLabel: 'ฟรี' },
                        { val: 'เย็น', label: '🧊 เย็น (Iced)', price: 0, priceLabel: 'ฟรี' },
                        { val: 'ปั่น', label: '🌪️ ปั่น (Frappe)', price: 10, priceLabel: '+10฿' }
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => {
                            setModalType(opt.val);
                            setModalTypePrice(opt.price);
                          }}
                          className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                            modalType === opt.val
                              ? 'border-coffee-800 bg-coffee-800 text-white shadow-2xs'
                              : 'border-coffee-200 bg-white text-coffee-800 hover:bg-coffee-50'
                          }`}
                        >
                          <span>{opt.label}</span>
                          <span className="text-[11px] opacity-75">{opt.priceLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Coffee Beans (Only for Coffee category) */}
                  {customModalItem.category === 'กาแฟ' && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="font-bold text-sm text-coffee-900">เลือกเมล็ดกาแฟ</label>
                        <span className="text-[11px] bg-coffee-100 text-coffee-700 px-2 py-0.5 rounded-full">
                          เลือก 1 ข้อ
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {[
                          {
                            val: 'คั่วกลาง (House Blend)',
                            title: 'คั่วกลาง (House)',
                            sub: 'หอมนุ่ม • ฟรี',
                            price: 0
                          },
                          {
                            val: 'คั่วเข้ม (Dark Roast)',
                            title: 'คั่วเข้ม (Dark)',
                            sub: 'เข้มข้น • ฟรี',
                            price: 0
                          },
                          {
                            val: 'คั่วอ่อนพิเศษ (Fruity)',
                            title: 'คั่วอ่อนพิเศษ',
                            sub: 'โทนผลไม้ • +15฿',
                            price: 15,
                            highlight: true
                          }
                        ].map((b) => (
                          <button
                            key={b.val}
                            type="button"
                            onClick={() => {
                              setModalBean(b.val);
                              setModalBeanPrice(b.price);
                            }}
                            className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                              modalBean === b.val
                                ? 'border-coffee-800 bg-coffee-50 ring-2 ring-coffee-800 text-coffee-950'
                                : 'border-coffee-200 bg-white text-coffee-800 hover:bg-coffee-50'
                            }`}
                          >
                            <div className="font-semibold">{b.title}</div>
                            <div
                              className={`text-[11px] ${
                                b.highlight ? 'text-amber-700 font-medium' : 'opacity-75'
                              }`}
                            >
                              {b.sub}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. Sweetness Level */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="font-bold text-sm text-coffee-900">ระดับความหวาน</label>
                      <span className="text-[11px] bg-coffee-100 text-coffee-700 px-2 py-0.5 rounded-full">
                        เลือก 1 ข้อ
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { val: 'หวาน 0% (ไม่หวาน)', label: '0%' },
                        { val: 'หวาน 25% (หวานน้อยมาก)', label: '25%' },
                        { val: 'หวาน 50% (หวานกำลังดี)', label: '50%' },
                        { val: 'หวาน 100% (ปกติ)', label: '100%' }
                      ].map((sw) => (
                        <button
                          key={sw.val}
                          type="button"
                          onClick={() => setModalSweet(sw.val)}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold text-center transition-all ${
                            modalSweet === sw.val
                              ? 'border-coffee-800 bg-coffee-800 text-white'
                              : 'border-coffee-200 bg-white text-coffee-800 hover:bg-coffee-50'
                          }`}
                        >
                          {sw.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 4. Toppings / Milk Alternatives */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="font-bold text-sm text-coffee-900">
                        ท็อปปิ้ง & นมทางเลือก
                      </label>
                      <span className="text-[11px] text-coffee-500">เลือกได้มากกว่า 1 ข้อ</span>
                    </div>
                    <div className="space-y-2">
                      {TOPPING_OPTIONS.map((top) => {
                        const ing = ingredients.find((i) => i.id === top.ingredientId);
                        const available = ing ? ing.inStock : true;
                        const checked = modalToppings.includes(top.label);
                        return (
                          <label
                            key={top.label}
                            className={`flex items-center justify-between p-2.5 rounded-xl border transition-colors ${
                              available
                                ? 'border-coffee-200 cursor-pointer hover:bg-coffee-50'
                                : 'border-stone-200 bg-stone-100 opacity-60 cursor-not-allowed'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={!available}
                                onChange={() => toggleModalTopping(top.label)}
                                className="w-4 h-4 accent-coffee-800 rounded"
                              />
                              <span className="text-xs font-medium text-coffee-900">
                                {top.label}
                              </span>
                              {!available && (
                                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                                  หมด
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-semibold text-coffee-700">
                              +{top.price}฿
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* 5. Note to Barista */}
              <div className="space-y-1.5">
                <label className="font-bold text-sm text-coffee-900">
                  หมายเหตุถึงบาริสต้า (ถ้ามี)
                </label>
                <input
                  type="text"
                  value={modalNote}
                  onChange={(e) => setModalNote(e.target.value)}
                  placeholder="เช่น ไม่รับหลอด, แยกน้ำแข็ง, อุ่นร้อน..."
                  className="w-full px-3.5 py-2.5 border border-coffee-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-coffee-500"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-coffee-100 bg-white flex items-center gap-3">
              <div className="flex items-center border border-coffee-200 rounded-xl bg-coffee-50 p-1">
                <button
                  type="button"
                  onClick={() => changeModalQty(-1)}
                  className="w-8 h-8 rounded-lg bg-white text-coffee-900 font-bold flex items-center justify-center shadow-2xs"
                >
                  -
                </button>
                <span className="w-8 text-center font-bold text-sm">{modalQty}</span>
                <button
                  type="button"
                  onClick={() => changeModalQty(1)}
                  className="w-8 h-8 rounded-lg bg-white text-coffee-900 font-bold flex items-center justify-center shadow-2xs"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={confirmAddToCart}
                className="flex-1 bg-coffee-800 hover:bg-coffee-900 text-white font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-between shadow-md transition-all"
              >
                <span>เพิ่มลงตะกร้า</span>
                <span>{modalUnitPrice * modalQty} ฿</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: CART & PROMPTPAY CHECKOUT                                    */}
      {/* ===================================================================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-slide-up">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-coffee-100 flex items-center justify-between bg-coffee-50">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-coffee-800" />
                <h3 className="font-bold text-lg text-coffee-900">สรุปรายการสั่งซื้อ</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="w-8 h-8 rounded-full bg-white text-coffee-800 flex items-center justify-center border border-coffee-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1">
              {cart.length === 0 ? (
                <div className="text-center py-8 space-y-2">
                  <div className="text-4xl">🛒</div>
                  <p className="font-bold text-sm text-coffee-900">ตะกร้ายังว่างอยู่เลย</p>
                  <p className="text-xs text-coffee-500">
                    เลือกเมนูเครื่องดื่มหรือเบเกอรี่ที่ชอบได้เลยครับ
                  </p>
                </div>
              ) : (
                <>
                  {/* Cart Items List */}
                  <div className="space-y-3">
                    {cart.map((item) => {
                      const details = [item.type, item.bean, item.sweet, ...item.toppings]
                        .filter(Boolean)
                        .join(' • ');
                      return (
                        <div
                          key={item.cartId}
                          className="flex items-start justify-between gap-3 bg-coffee-50/70 p-3 rounded-2xl border border-coffee-100"
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="bg-coffee-800 text-white text-xs font-bold px-2 py-0.5 rounded-lg mt-0.5">
                              {item.qty}x
                            </span>
                            <div>
                              <h4 className="font-bold text-xs sm:text-sm text-coffee-900">
                                {item.name}
                              </h4>
                              {details && (
                                <p className="text-[11px] text-coffee-600 mt-0.5">{details}</p>
                              )}
                              {item.note && (
                                <p className="text-[11px] text-amber-700 font-medium mt-0.5">
                                  หมายเหตุ: {item.note}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <span className="font-bold text-xs sm:text-sm text-coffee-900">
                              {item.unitPrice * item.qty} ฿
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setCart((prev) => prev.filter((c) => c.cartId !== item.cartId))
                              }
                              className="text-[11px] text-rose-500 hover:underline"
                            >
                              ลบ
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Checkout Form Section */}
                  <div className="space-y-4 pt-2 border-t border-coffee-100">
                 
                    {/* Pick-up Time Selection */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-coffee-900 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-coffee-600" />
                          <span>เวลารับเครื่องดื่มที่ร้าน</span>
                        </label>
                        <span className="text-[11px] font-medium text-coffee-500">
                          เปิดรับ 08:30 – 16:30 น.
                        </span>
                      </div>

                      {/* ป้ายแจ้งเตือนเมื่ออยู่นอกเวลาเปิดร้าน 08:30 - 16:30 */}
                      {!isWithinOrderWindow && (
                        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-rose-50/90 border border-rose-200 text-rose-800">
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <div className="text-xs leading-relaxed">
                            <p className="font-bold">ขณะนี้ร้านปิดอยู่</p>
                            <p className="text-rose-700/90 text-[11px]">
                              กรุณาสั่งออเดอร์ในช่วงเวลาทำการ 08:30 – 16:30 น.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* การ์ดตัวเลือก 2 สไตล์คุมธีม Coffee & Matcha */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={!isWithinOrderWindow}
                          onClick={() => setPickupMode('asap')}
                          className={`relative p-3 rounded-2xl border text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                            pickupMode === 'asap'
                              ? 'bg-coffee-900 text-white border-coffee-900 shadow-sm ring-2 ring-coffee-900/15'
                              : 'bg-coffee-50/80 text-coffee-900 border-coffee-200 hover:bg-coffee-100/70'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span
                              className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                                pickupMode === 'asap'
                                  ? 'bg-matcha-500/25 text-matcha-300'
                                  : 'bg-coffee-200/70 text-coffee-700'
                              }`}
                            >
                              <Zap className="w-3.5 h-3.5" />
                            </span>
                            {pickupMode === 'asap' && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-matcha-600 text-white">
                                เลือกอยู่
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-bold leading-snug">
                            รับทันทีที่ทำเสร็จ
                          </div>
                          <div
                            className={`text-[11px] font-mono mt-0.5 ${
                              pickupMode === 'asap' ? 'text-coffee-200' : 'text-coffee-500'
                            }`}
                          >
                            ~{minPickupStr} น.
                          </div>
                        </button>

                        <button
                          type="button"
                          disabled={!isWithinOrderWindow}
                          onClick={() => setPickupMode('scheduled')}
                          className={`relative p-3 rounded-2xl border text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                            pickupMode === 'scheduled'
                              ? 'bg-coffee-900 text-white border-coffee-900 shadow-sm ring-2 ring-coffee-900/15'
                              : 'bg-coffee-50/80 text-coffee-900 border-coffee-200 hover:bg-coffee-100/70'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span
                              className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                                pickupMode === 'scheduled'
                                  ? 'bg-amber-400/20 text-amber-300'
                                  : 'bg-coffee-200/70 text-coffee-700'
                              }`}
                            >
                              <CalendarClock className="w-3.5 h-3.5" />
                            </span>
                            {pickupMode === 'scheduled' && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-matcha-600 text-white">
                                เลือกอยู่
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-bold leading-snug">
                            เลือกเวลานัดรับ
                          </div>
                          <div
                            className={`text-[11px] mt-0.5 ${
                              pickupMode === 'scheduled' ? 'text-coffee-200' : 'text-coffee-500'
                            }`}
                          >
                            {pickupMode === 'scheduled'
                              ? `นัดรับ ${activePickupTime} น.`
                              : 'ระบุเวลาเองได้'}
                          </div>
                        </button>
                      </div>

                      {/* Custom Time Picker คุมธีมครีม-น้ำตาล-มัทฉะ (แสดงเฉพาะเมื่อเลือกนัดรับ) */}
                      {pickupMode === 'scheduled' && (() => {
                        const [selH, selM] = activePickupTime.split(':').map(Number);
                        const minH = Math.floor(minPickupMins / 60);
                        const maxH = Math.floor(maxPickupMins / 60);
                        const hoursList = [];
                        for (let h = minH; h <= maxH; h++) hoursList.push(h);

                        const minutesList = [];
                        for (let m = 0; m < 60; m++) {
                          const total = selH * 60 + m;
                          if (total >= minPickupMins && total <= maxPickupMins) {
                            minutesList.push(m);
                          }
                        }

                        const handleHourChange = (newH) => {
                          let targetMins = newH * 60 + selM;
                          if (targetMins < minPickupMins) targetMins = minPickupMins;
                          if (targetMins > maxPickupMins) targetMins = maxPickupMins;
                          setPickupTime(formatHHMM(targetMins));
                        };

                        const handleMinuteChange = (newM) => {
                          setPickupTime(formatHHMM(selH * 60 + newM));
                        };

                        const quickPresets = [
                          { label: 'เร็วสุด', mins: minPickupMins },
                          { label: '+15 นาที', mins: minPickupMins + 15 },
                          { label: '+30 นาที', mins: minPickupMins + 30 },
                          { label: '+1 ชม.', mins: minPickupMins + 60 }
                        ].filter((p) => p.mins <= maxPickupMins);

                        return (
                          <div className="p-3.5 rounded-2xl bg-coffee-50 border border-coffee-200 space-y-3 animate-fade-in">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-coffee-900">
                                กำหนดเวลานัดรับ
                              </span>
                              <span className="text-[11px] font-mono text-coffee-600 bg-coffee-100 px-2 py-0.5 rounded-full">
                                ช่วง {minPickupStr} – {maxPickupStr} น.
                              </span>
                            </div>

                            {/* ปุ่มกดเลือกเวลาด่วน */}
                            {quickPresets.length > 1 && (
                              <div className="flex flex-wrap gap-1.5">
                                {quickPresets.map((preset) => {
                                  const presetStr = formatHHMM(preset.mins);
                                  const isSelected = activePickupTime === presetStr;
                                  return (
                                    <button
                                      key={preset.label}
                                      type="button"
                                      disabled={!isWithinOrderWindow}
                                      onClick={() => setPickupTime(presetStr)}
                                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                                        isSelected
                                          ? 'bg-matcha-600 text-white shadow-2xs'
                                          : 'bg-white text-coffee-700 border border-coffee-200 hover:border-coffee-400'
                                      }`}
                                    >
                                      {preset.label}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* ตัวเลือก ชั่วโมง : นาที แบบคุมธีมร้าน */}
                            <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-coffee-200 shadow-2xs">
                              <div className="flex-1">
                                <label
                                  htmlFor="pickup-hour-select"
                                  className="block text-[10px] font-medium text-coffee-400 px-1.5"
                                >
                                  ชั่วโมง
                                </label>
                                <select
                                  id="pickup-hour-select"
                                  value={selH}
                                  onChange={(e) => handleHourChange(Number(e.target.value))}
                                  disabled={!isWithinOrderWindow}
                                  className="w-full px-1.5 py-1 bg-transparent font-mono text-sm font-bold text-coffee-900 focus:outline-none cursor-pointer"
                                >
                                  {hoursList.map((h) => (
                                    <option key={h} value={h}>
                                      {String(h).padStart(2, '0')} นาฬิกา
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <span className="font-mono font-bold text-coffee-300 text-base">:</span>

                              <div className="flex-1">
                                <label
                                  htmlFor="pickup-minute-select"
                                  className="block text-[10px] font-medium text-coffee-400 px-1.5"
                                >
                                  นาที
                                </label>
                                <select
                                  id="pickup-minute-select"
                                  value={selM}
                                  onChange={(e) => handleMinuteChange(Number(e.target.value))}
                                  disabled={!isWithinOrderWindow}
                                  className="w-full px-1.5 py-1 bg-transparent font-mono text-sm font-bold text-coffee-900 focus:outline-none cursor-pointer"
                                >
                                  {minutesList.map((m) => (
                                    <option key={m} value={m}>
                                      {String(m).padStart(2, '0')} นาที
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Customer Nickname (Required & Validated) */}
                    

                    {/* Customer Nickname (Required & Validated) */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="customer-name-input"
                          className="text-xs font-bold text-coffee-900"
                        >
                          ชื่อผู้มารับเครื่องดื่ม <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[11px] text-stone-400 font-mono">
                          {pickupNameInput.length}/25
                        </span>
                      </div>
                      <input
                        type="text"
                        id="customer-name-input"
                        maxLength={25}
                        value={pickupNameInput}
                        onChange={(e) => {
                          setPickupNameInput(e.target.value);
                          validatePickupName(e.target.value, false);
                        }}
                        placeholder="กรอกชื่อภาษาไทยหรืออังกฤษ (เช่น มินท์, Mint)"
                        className={`w-full px-3.5 py-2.5 border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-coffee-500 transition-colors ${
                          pickupNameError
                            ? 'border-rose-500 ring-2 ring-rose-200'
                            : 'border-coffee-200'
                        }`}
                      />
                      {pickupNameError && (
                        <p className="text-[11px] text-rose-600 font-medium mt-1.5 flex items-center gap-1">
                          <span>{pickupNameError}</span>
                        </p>
                      )}
                    </div>

                    {/* Price Summary */}
                    <div className="bg-coffee-50 rounded-2xl p-3.5 space-y-1.5 text-xs">
                      <div className="flex justify-between text-coffee-600">
                        <span>รวมค่าเครื่องดื่ม / เบเกอรี่</span>
                        <span>{cartSubtotal} ฿</span>
                      </div>
                      <div className="flex justify-between font-bold text-base text-coffee-900 pt-2 border-t border-coffee-200">
                        <span>ยอดชำระสุทธิ</span>
                        <span>{cartSubtotal} ฿</span>
                      </div>
                    </div>

                    {/* Simulated PromptPay QR Section */}
                    <div className="border-2 border-dashed border-matcha-300 bg-matcha-50/70 rounded-2xl p-4 text-center space-y-2">
                      <div className="inline-flex items-center gap-1.5 bg-matcha-700 text-white text-[11px] font-bold px-3 py-1 rounded-full">
                        <span>Thai QR Payment / PromptPay</span>
                      </div>
                      <p className="text-xs text-coffee-800 font-medium">
                        สแกน QR Code เพื่อชำระเงินอัตโนมัติ (ไม่ต้องแนบสลิป)
                      </p>

                      <div className="w-36 h-36 mx-auto bg-white p-2.5 rounded-2xl border border-matcha-200 shadow-2xs flex items-center justify-center">
                        <svg viewBox="0 0 100 100" className="w-full h-full text-coffee-950">
                          <rect x="5" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="5" />
                          <rect x="12" y="12" width="11" height="11" fill="currentColor" />
                          <rect x="70" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="5" />
                          <rect x="77" y="12" width="11" height="11" fill="currentColor" />
                          <rect x="5" y="70" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="5" />
                          <rect x="12" y="77" width="11" height="11" fill="currentColor" />
                          <rect x="38" y="8" width="6" height="6" fill="currentColor" />
                          <rect x="50" y="8" width="12" height="6" fill="currentColor" />
                          <rect x="38" y="20" width="12" height="6" fill="currentColor" />
                          <rect x="8" y="38" width="6" height="12" fill="currentColor" />
                          <rect x="20" y="44" width="18" height="6" fill="currentColor" />
                          <rect x="44" y="38" width="12" height="12" fill="#38674A" />
                          <rect x="64" y="38" width="6" height="18" fill="currentColor" />
                          <rect x="78" y="44" width="16" height="6" fill="currentColor" />
                          <rect x="38" y="60" width="12" height="6" fill="currentColor" />
                          <rect x="56" y="66" width="12" height="12" fill="currentColor" />
                          <rect x="76" y="70" width="18" height="6" fill="currentColor" />
                          <rect x="40" y="78" width="8" height="16" fill="currentColor" />
                          <rect x="76" y="84" width="12" height="10" fill="currentColor" />
                        </svg>
                      </div>
                      <p className="text-xs font-bold text-coffee-950">
                        ยอดโอน: <span className="text-base text-matcha-700">{cartSubtotal} ฿</span>
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer CTA */}
            {cart.length > 0 && (
              <div className="p-4 border-t border-coffee-100 bg-white">
               <button
                  type="button"
                  disabled={!isWithinOrderWindow}
                  onClick={submitCustomerOrder}
                  className="w-full bg-matcha-600 hover:bg-matcha-700 disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-bold py-3.5 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.99]"
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>
                    {isWithinOrderWindow
                      ? 'จำลองการโอนเงินสำเร็จ & ส่งออเดอร์'
                      : 'ร้านปิดอยู่ (เปิดรับออเดอร์ 08:30 – 16:30 น.)'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: ADD NEW MENU MODAL (BARISTA)                                 */}
      {/* ===================================================================== */}
      {isAddMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-slide-up">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-coffee-800 text-white flex items-center justify-center">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-stone-900">
                    เพิ่มเมนูใหม่เข้าร้าน
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    เมนูใหม่จะแสดงในหน้าลูกค้าและพร้อมสั่งซื้อทันที
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-white text-stone-700 flex items-center justify-center border border-stone-200 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <form
              onSubmit={handleCreateNewMenu}
              className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1"
            >
              <div>
                <label className="text-xs font-bold text-stone-800 block mb-1.5">
                  ชื่อเมนู <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newMenuName}
                  onChange={(e) => setNewMenuName(e.target.value)}
                  placeholder="เช่น มัทฉะสตรอว์เบอร์รีลาเต้, ช็อกโกแลตเย็น..."
                  className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-coffee-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-800 block mb-1.5">
                    หมวดหมู่ <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={newMenuCategory}
                    onChange={(e) => setNewMenuCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-coffee-500"
                  >
                    <option value="กาแฟ">กาแฟ (ปรับเมล็ดคั่ว/ความหวานได้)</option>
                    <option value="ชาและมัทฉะ">ชาและมัทฉะ (ปรับความหวาน/ท็อปปิ้งได้)</option>
                    <option value="นมและโซดา">นมและโซดา (ปรับความหวาน/ท็อปปิ้งได้)</option>
                    <option value="เบเกอรี่">เบเกอรี่ (ขนม/ของทานเล่น)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-800 block mb-1.5">
                    ราคาเริ่มต้น (บาท) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="999"
                    value={newMenuPrice}
                    onChange={(e) => setNewMenuPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-coffee-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-800 block mb-1.5">
                  เลือกไอคอนเมนู (Emoji)
                </label>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                  {EMOJI_OPTIONS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setNewMenuEmoji(em)}
                      className={`h-10 rounded-xl border text-xl flex items-center justify-center transition-all ${
                        newMenuEmoji === em
                          ? 'border-coffee-800 bg-coffee-100 ring-2 ring-coffee-800 scale-105'
                          : 'border-stone-200 bg-white hover:bg-stone-50'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-800 block mb-1.5">คำอธิบายสั้นๆ</label>
                <textarea
                  rows="2"
                  value={newMenuDesc}
                  onChange={(e) => setNewMenuDesc(e.target.value)}
                  placeholder="ระบุส่วนผสมเด่นหรือรสชาติ เช่น มัทฉะเกียวโตแท้ผสมซอสสตรอว์เบอร์รีโฮมเมด..."
                  className="w-full px-3.5 py-2 border border-stone-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-coffee-500"
                />
              </div>

              {newMenuCategory !== 'เบเกอรี่' ? (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-800 block">
                    วัตถุดิบหลักที่ใช้ในเมนูนี้{' '}
                    <span className="text-stone-400 font-normal">
                      (หากวัตถุดิบที่เลือกหมด เมนูนี้จะปิดขายอัตโนมัติ)
                    </span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {ingredients.map((ing) => (
                      <label
                        key={ing.id}
                        className="flex items-center gap-2 p-2 rounded-xl border border-stone-200 bg-stone-50/60 cursor-pointer hover:bg-stone-100 text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={newMenuIngs.includes(ing.id)}
                          onChange={() =>
                            setNewMenuIngs((prev) =>
                              prev.includes(ing.id)
                                ? prev.filter((id) => id !== ing.id)
                                : [...prev, ing.id]
                            )
                          }
                          className="w-4 h-4 accent-coffee-800 rounded"
                        />
                        <span>
                          {ing.emoji} {ing.name.split(' ')[0]}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-bold text-stone-800 block mb-1.5">
                    จำนวนชิ้นเริ่มต้นหน้าร้าน
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="200"
                    value={newMenuInitialQty}
                    onChange={(e) => setNewMenuInitialQty(e.target.value)}
                    className="w-full px-3.5 py-2 border border-stone-300 rounded-xl text-sm font-semibold"
                  />
                </div>
              )}

              <label className="flex items-center justify-between p-3 rounded-xl border border-amber-200 bg-amber-50/60 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={newMenuPopular}
                    onChange={(e) => setNewMenuPopular(e.target.checked)}
                    className="w-4 h-4 accent-coffee-800 rounded"
                  />
                  <div>
                    <span className="text-xs font-bold text-stone-900 block">
                      ติดป้าย "ขายดี / เมนูแนะนำ"
                    </span>
                    <span className="text-[11px] text-stone-600">
                      แสดงป้ายสีเหลืองโดดเด่นบนการ์ดเมนูฝั่งลูกค้า
                    </span>
                  </div>
                </div>
                <span className="bg-amber-400 text-coffee-900 text-[10px] font-bold px-2 py-0.5 rounded-md">
                  ขายดี
                </span>
              </label>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddMenuOpen(false)}
                  className="flex-1 py-3 px-4 rounded-xl border border-stone-300 text-stone-700 font-semibold text-xs sm:text-sm hover:bg-stone-100"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="flex-2 w-full bg-matcha-600 hover:bg-matcha-700 text-white font-bold py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Check className="w-4 h-4" />
                  <span>บันทึกเมนูใหม่</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// BARISTA KDS KANBAN ORDER CARD SUB-COMPONENT
// ============================================================================
function OrderCard({ order, columnType, onAdvance }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-coffee-200/90 shadow-2xs space-y-3.5 hover:border-coffee-300 transition-colors">
      <div className="flex items-start justify-between gap-2 border-b border-coffee-100 pb-2.5">
        <div className="flex items-start gap-2.5">
          <span className="font-mono font-bold text-sm text-coffee-950 bg-coffee-100 border border-coffee-200/80 px-2.5 py-1 rounded-lg shrink-0">
            #{order.id}
          </span>
          <div>
            <div className="inline-flex items-center gap-1 bg-matcha-50 border border-matcha-200 text-matcha-800 font-bold text-xs px-2 py-0.5 rounded-md">
              <UserCheck className="w-3 h-3 text-matcha-600" />
              <span>ผู้รับ: {order.pickupName || order.customerName}</span>
            </div>
            <div className="text-[11px] text-coffee-500 mt-1">
              {order.customerName} • สั่งเมื่อ {order.createdAt}
            </div>
          </div>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-coffee-50 text-coffee-800 border border-coffee-200/80 shrink-0">
          {order.pickupTime}
        </span>
      </div>

      <div className="space-y-2">
        {order.items.map((it, idx) => {
          const specs = [it.type, it.bean, it.sweet].filter(Boolean).join(' • ');
          return (
            <div
              key={idx}
              className="bg-coffee-50/90 p-3 rounded-xl border border-coffee-200/70 space-y-1"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-sm text-coffee-950">
                  {it.qty}x {it.name}
                </span>
              </div>
              {specs && <div className="text-xs font-medium text-coffee-700">{specs}</div>}
              {it.toppings && it.toppings.length > 0 && (
                <div className="text-xs text-matcha-700 font-medium">
                  + {it.toppings.join(', ')}
                </div>
              )}
              {it.note && (
                <div className="text-xs bg-coffee-200/70 text-coffee-950 font-semibold px-2 py-0.5 rounded-md inline-block mt-0.5">
                  หมายเหตุ: {it.note}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-0.5">
        {columnType === 'new' && (
          <button
            type="button"
            onClick={() => onAdvance(order.id, 'preparing')}
            className="w-full py-2.5 px-3 bg-coffee-700 hover:bg-coffee-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>รับออเดอร์ & พิมพ์สติกเกอร์</span>
          </button>
        )}
        {columnType === 'preparing' && (
          <button
            type="button"
            onClick={() => onAdvance(order.id, 'ready')}
            className="w-full py-2.5 px-3 bg-coffee-900 hover:bg-coffee-950 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all"
          >
            <Check className="w-4 h-4" />
            <span>ชงเสร็จแล้ว (เรียกคิวรับ)</span>
          </button>
        )}
        {columnType === 'ready' && (
          <button
            type="button"
            onClick={() => onAdvance(order.id, 'completed')}
            className="w-full py-2.5 px-3 bg-matcha-600 hover:bg-matcha-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all"
          >
            <PackageCheck className="w-4 h-4" />
            <span>ลูกค้ามารับแล้ว (ปิดงาน)</span>
          </button>
        )}
      </div>
    </div>
  );
}
