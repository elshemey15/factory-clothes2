
import React, { useState, useCallback, useEffect } from 'react';
import { Home, Package, Warehouse, BarChart3, LogIn, User, LogOut, ArrowRightLeft, Menu, X, Shirt, Scissors, FileText, ShoppingCart, Sun, Moon, Users, Receipt } from 'lucide-react';
import type { Product, RawMaterial, StockMovement, Employee, Expense, SalesOrder } from './types';
import { initialProducts, initialRawMaterials, initialStockMovements, initialEmployees, initialExpenses, initialSalesOrders } from './lib/data';
import Dashboard from './components/Dashboard';
import ProductsPage from './components/Products';
import RawMaterialsPage from './components/RawMaterials';
import StockMovementsPage from './components/StockMovements';
import ReportsPage from './components/Reports';
import LoginPage from './components/Login';
import EmployeesPage from './components/Employees';
import ExpensesPage from './components/Expenses';
import SalesOrdersPage from './components/SalesOrders';


type Page = 'dashboard' | 'products' | 'raw-materials' | 'stock-movements' | 'reports' | 'employees' | 'expenses' | 'sales-orders';

const App: React.FC = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [currentPage, setCurrentPage] = useState<Page>('dashboard');
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>(initialRawMaterials);
    const [stockMovements, setStockMovements] = useState<StockMovement[]>(initialStockMovements);
    const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
    const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
    const [salesOrders, setSalesOrders] = useState<SalesOrder[]>(initialSalesOrders);
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [theme, setTheme] = useState<'light' | 'dark'>('light');

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
        const userPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

        if (savedTheme) {
            setTheme(savedTheme);
        } else if (userPrefersDark) {
            setTheme('dark');
        }
    }, []);

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
    };

    const handleLogin = (success: boolean) => {
        if (success) {
            setIsLoggedIn(true);
        }
    };

    const handleLogout = () => {
        setIsLoggedIn(false);
        setCurrentPage('dashboard');
    };

    // Product Functions
    const addProduct = (product: Product) => {
        setProducts(prev => [...prev, product]);
    };
    const updateProduct = (updatedProduct: Product) => {
        setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    };
    const deleteProduct = (productId: number) => {
        setProducts(prev => prev.filter(p => p.id !== productId));
    };

    // Raw Material Functions
    const addRawMaterial = (material: RawMaterial) => {
        setRawMaterials(prev => [...prev, material]);
    };
    const updateRawMaterial = (updatedMaterial: RawMaterial) => {
        setRawMaterials(prev => prev.map(m => m.id === updatedMaterial.id ? updatedMaterial : m));
    };
    const deleteRawMaterial = (materialId: number) => {
        setRawMaterials(prev => prev.filter(m => m.id !== materialId));
    };
    
    // Stock Movement Functions
    const addStockMovement = (movement: Omit<StockMovement, 'id' | 'date' | 'productName'>) => {
        const product = products.find(p => p.id === movement.productId);
        if (!product) return;
        const newMovement: StockMovement = {
            ...movement,
            id: Date.now(),
            date: new Date().toISOString(),
            productName: product.name,
        };
        setStockMovements(prev => [newMovement, ...prev]);
        const updatedProduct = { ...product };
        if (movement.type === 'in') {
            updatedProduct.quantityMade += movement.quantity;
        } else {
            updatedProduct.quantitySold += movement.quantity;
        }
        updateProduct(updatedProduct);
    };

    // Employee Functions
    const addEmployee = (employee: Employee) => {
        setEmployees(prev => [...prev, employee]);
    };
    const updateEmployee = (updatedEmployee: Employee) => {
        setEmployees(prev => prev.map(e => e.id === updatedEmployee.id ? updatedEmployee : e));
    };
    const deleteEmployee = (employeeId: number) => {
        setEmployees(prev => prev.filter(e => e.id !== employeeId));
    };

    // Expense Functions
    const addExpense = (expense: Expense) => {
        setExpenses(prev => [expense, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };
    const updateExpense = (updatedExpense: Expense) => {
        setExpenses(prev => prev.map(e => e.id === updatedExpense.id ? updatedExpense : e).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };
    const deleteExpense = (expenseId: number) => {
        setExpenses(prev => prev.filter(e => e.id !== expenseId));
    };

    // Sales Order Functions
    const addSalesOrder = (order: Omit<SalesOrder, 'id' | 'orderNumber' | 'date'>) => {
        const newOrder: SalesOrder = {
            ...order,
            id: Date.now(),
            orderNumber: `SO-${String(Date.now()).slice(-4)}`,
            date: new Date().toISOString(),
        };

        setSalesOrders(prev => [newOrder, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));

        // Update product quantities
        newOrder.items.forEach(item => {
            const product = products.find(p => p.id === item.productId);
            if (product) {
                const updatedProduct = {
                    ...product,
                    quantitySold: product.quantitySold + item.quantity,
                };
                updateProduct(updatedProduct);
            }
        });
    };


    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <Dashboard products={products} rawMaterials={rawMaterials} stockMovements={stockMovements} expenses={expenses} />;
            case 'products':
                return <ProductsPage products={products} addProduct={addProduct} updateProduct={updateProduct} deleteProduct={deleteProduct} />;
            case 'raw-materials':
                return <RawMaterialsPage rawMaterials={rawMaterials} addRawMaterial={addRawMaterial} updateRawMaterial={updateRawMaterial} deleteRawMaterial={deleteRawMaterial} />;
            case 'stock-movements':
                return <StockMovementsPage stockMovements={stockMovements} products={products} addStockMovement={addStockMovement} />;
            case 'sales-orders':
                return <SalesOrdersPage salesOrders={salesOrders} products={products} addSalesOrder={addSalesOrder} />;
            case 'employees':
                return <EmployeesPage employees={employees} addEmployee={addEmployee} updateEmployee={updateEmployee} deleteEmployee={deleteEmployee} />;
            case 'expenses':
                return <ExpensesPage expenses={expenses} addExpense={addExpense} updateExpense={updateExpense} deleteExpense={deleteExpense} />;
            case 'reports':
                return <ReportsPage products={products} rawMaterials={rawMaterials} stockMovements={stockMovements} expenses={expenses} />;
            default:
                return <Dashboard products={products} rawMaterials={rawMaterials} stockMovements={stockMovements} expenses={expenses} />;
        }
    };
    
    const NavLink = ({ page, icon, label }: { page: Page; icon: React.ReactNode; label: string; }) => (
        <button
            onClick={() => {
                setCurrentPage(page);
                if (isSidebarOpen) setSidebarOpen(false);
            }}
            className={`flex items-center w-full px-4 py-3 text-right text-base rounded-lg transition-colors duration-200 ${
                currentPage === page
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
            }`}
        >
            {icon}
            <span className="mr-4">{label}</span>
        </button>
    );

    if (!isLoggedIn) {
        return <LoginPage onLogin={handleLogin} />;
    }

    return (
        <div className="bg-gray-50 dark:bg-gray-900">
            <aside className={`fixed top-0 right-0 z-40 w-64 h-screen transition-transform ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} lg:translate-x-0 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700`}>
                <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">المخازن</h1>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">
                        <X size={24} />
                    </button>
                </div>
                <div className="p-4 space-y-2">
                    <NavLink page="dashboard" icon={<Home size={20} />} label="لوحة التحكم" />
                    <NavLink page="products" icon={<Shirt size={20} />} label="المنتجات" />
                    <NavLink page="raw-materials" icon={<Scissors size={20} />} label="الخامات" />
                    <NavLink page="stock-movements" icon={<ArrowRightLeft size={20} />} label="حركة المخزن" />
                    <NavLink page="sales-orders" icon={<ShoppingCart size={20} />} label="طلبات البيع" />
                    <NavLink page="employees" icon={<Users size={20} />} label="الموظفين" />
                    <NavLink page="expenses" icon={<Receipt size={20} />} label="المصروفات" />
                    <NavLink page="reports" icon={<FileText size={20} />} label="التقارير" />
                </div>
                <div className="absolute bottom-0 w-full p-4 border-t dark:border-gray-700">
                     <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-3 text-right text-base rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors duration-200"
                    >
                        <LogOut size={20} />
                        <span className="mr-4">تسجيل الخروج</span>
                    </button>
                </div>
            </aside>

            <div className="lg:pr-64 flex flex-col min-h-screen">
                <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b dark:border-gray-700 p-4 flex items-center justify-between">
                     <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="lg:hidden text-gray-600 dark:text-gray-300">
                        <Menu size={24} />
                    </button>
                    <div className="text-lg font-semibold text-gray-800 dark:text-white capitalize">
                        {
                            {
                                'dashboard': 'لوحة التحكم',
                                'products': 'المنتجات',
                                'raw-materials': 'الخامات',
                                'stock-movements': 'حركة المخزن',
                                'sales-orders': 'طلبات البيع',
                                'employees': 'الموظفين',
                                'expenses': 'المصروفات',
                                'reports': 'التقارير'
                            }[currentPage]
                        }
                    </div>
                    <div className="flex items-center">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 transition-colors"
                            aria-label="تبديل المظهر"
                        >
                            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                        </button>
                    </div>
                </header>
                <main className="p-4 md:p-6 flex-grow">
                    {renderPage()}
                </main>
                <footer className="p-4 text-center text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
                    تم التطوير من قبل abdallah elshemey
                </footer>
            </div>
        </div>
    );
};

export default App;