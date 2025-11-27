document.addEventListener('DOMContentLoaded', () => {

            // --- STATE MANAGEMENT ---
            // This is your "mock" database. In a real app, this data
            // would come from your PostgreSQL database via a backend API.

            let state = {
                tables: [
                    { id: 1, number: 1, status: 'available', orderId: null },
                    { id: 2, number: 2, status: 'available', orderId: null },
                    { id: 3, number: 3, status: 'occupied', orderId: 101 },
                    { id: 4, number: 4, status: 'available', orderId: null },
                    { id: 5, number: 5, status: 'available', orderId: null },
                    { id: 6, number: 6, status: 'dirty', orderId: 102 },
                    { id: 7, number: 7, status: 'available', orderId: null },
                    { id: 8, number: 8, status: 'occupied', orderId: 103 },
                ],
                menu: [
                    { id: 1, name: 'Classic Burger', price: 12.99, category: 'Mains' },
                    { id: 2, name: 'Caesar Salad', price: 9.99, category: 'Appetizers' },
                    { id: 3, name: 'Margherita Pizza', price: 14.99, category: 'Mains' },
                    { id: 4, name: 'French Fries', price: 4.99, category: 'Appetizers' },
                    { id: 5, name: 'Soft Drink', price: 2.99, category: 'Drinks' },
                    { id: 6, name: 'Chocolate Lava Cake', price: 7.99, category: 'Desserts' },
                    { id: 7, name: 'Grilled Salmon', price: 18.99, category: 'Mains' },
                    { id: 8, name: 'Chicken Wings', price: 11.99, category: 'Appetizers' },
                    { id: 9, name: 'Iced Tea', price: 3.49, category: 'Drinks' },
                    { id: 10, name: 'Apple Pie', price: 6.99, category: 'Desserts' },
                    { id: 11, name: 'Steak Frites', price: 24.99, category: 'Mains' },
                    { id: 12, name: 'Mineral Water', price: 1.99, category: 'Drinks' },
                ],
                orders: [
                    { 
                        id: 101, 
                        tableId: 3, 
                        status: 'delivered', // 'pending', 'delivered', 'paid'
                        items: [
                            { itemId: 1, quantity: 1 },
                            { itemId: 4, quantity: 1 },
                            { itemId: 5, quantity: 1 }
                        ],
                        total: 20.97
                    },
                    { 
                        id: 102, 
                        tableId: 6, 
                        status: 'paid',
                        items: [
                            { itemId: 2, quantity: 1 }
                        ],
                        total: 9.99
                    },
                    { 
                        id: 103, 
                        tableId: 8, 
                        status: 'pending',
                        items: [
                            { itemId: 3, quantity: 2 },
                            { itemId: 5, quantity: 2 }
                        ],
                        total: 35.96
                    },
                ],
                currentOrderCreation: {
                    tableId: null,
                    items: [], // { itemId, quantity, name, price }
                    total: 0
                }
            };

            // --- ELEMENT SELECTORS ---
            const views = document.querySelectorAll('.view');
            const navLinks = document.querySelectorAll('.nav-link');
            const tableGrid = document.getElementById('table-grid');
            const tableModal = document.getElementById('table-modal');
            const tableModalTitle = document.getElementById('table-modal-title');
            const tableModalContent = document.getElementById('table-modal-content');
            const closeModalBtn = document.getElementById('close-modal-btn');
            
            const orderTableSelect = document.getElementById('order-table-select');
            const orderMenuList = document.getElementById('order-menu-list');
            const currentOrderItems = document.getElementById('current-order-items');
            const currentOrderTotal = document.getElementById('current-order-total');
            const placeOrderBtn = document.getElementById('place-order-btn');

            const kitchenOrdersGrid = document.getElementById('kitchen-orders-grid');
            const menuManagementList = document.getElementById('menu-management-list');
            const orderMenuNav = document.getElementById('order-menu-nav');
            const menuManageNav = document.getElementById('menu-manage-nav');
            
            const messageModal = document.getElementById('message-modal');
            const messageText = document.getElementById('message-text');

            // New selectors for Add Item Modal
            const addNewItemBtn = document.getElementById('add-new-item-btn');
            const addItemModal = document.getElementById('add-item-modal');
            const addItemForm = document.getElementById('add-item-form');
            const cancelAddItemBtn = document.getElementById('cancel-add-item-btn');

            // New selectors for Edit Item Modal
            const editItemModal = document.getElementById('edit-item-modal');
            const editItemForm = document.getElementById('edit-item-form');
            const cancelEditItemBtn = document.getElementById('cancel-edit-item-btn');
            
            // New selectors for Delete Confirm Modal
            const deleteConfirmModal = document.getElementById('delete-confirm-modal');
            const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
            const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
            let itemToDeleteId = null; // Store the ID of the item to be deleted

            // --- API FUNCTIONS (MOCKED) ---
            // These functions simulate fetching data from your backend.
            // A real function would look like:
            // async function getTables() {
            //   const response = await fetch('/api/tables');
            //   return await response.json();
            // }

            const api = {
                getTables: () => Promise.resolve(state.tables),
                getMenu: () => Promise.resolve(state.menu),
                getOrders: () => Promise.resolve(state.orders),
                
                placeOrder: (newOrder) => {
                    // 1. Create new order
                    const orderId = Math.floor(Math.random() * 10000) + 1000;
                    const order = {
                        id: orderId,
                        tableId: newOrder.tableId,
                        status: 'pending',
                        items: newOrder.items.map(item => ({ itemId: item.itemId, quantity: item.quantity })),
                        total: newOrder.total
                    };
                    state.orders.push(order);
                    
                    // 2. Update table status
                    const table = state.tables.find(t => t.id === newOrder.tableId);
                    if (table) {
                        table.status = 'occupied';
                        table.orderId = orderId;
                    }
                    console.log('Order Placed:', order);
                    console.log('State Updated:', state);
                    return Promise.resolve(order);
                },

                updateOrderStatus: (orderId, newStatus) => {
                    const order = state.orders.find(o => o.id === orderId);
                    if (order) {
                        order.status = newStatus;
                        
                        // If paid, clear the table
                        if (newStatus === 'paid') {
                            const table = state.tables.find(t => t.id === order.tableId);
                            if (table) {
                                table.status = 'dirty'; // Needs cleaning
                                table.orderId = order.id; // Keep orderId to show last bill
                            }
                        }
                    }
                    return Promise.resolve(order);
                },
                
                cleanTable: (tableId) => {
                    const table = state.tables.find(t => t.id === tableId);
                    if (table && table.status === 'dirty') {
                        table.status = 'available';
                        table.orderId = null;
                    }
                    return Promise.resolve(table);
                },

                // New API function
                addMenuItem: (itemData) => {
                    const newItem = {
                        id: Math.floor(Math.random() * 10000) + 100, // new random ID
                        name: itemData.name,
                        price: parseFloat(itemData.price),
                        category: itemData.category
                    };
                    state.menu.push(newItem);
                    console.log('Added new item:', newItem);
                    console.log('New menu state:', state.menu);
                    return Promise.resolve(newItem);
                },

                editMenuItem: (itemId, itemData) => {
                    const itemIndex = state.menu.findIndex(item => item.id === itemId);
                    if (itemIndex > -1) {
                        state.menu[itemIndex] = { ...state.menu[itemIndex], ...itemData };
                        console.log('Edited item:', state.menu[itemIndex]);
                        return Promise.resolve(state.menu[itemIndex]);
                    }
                    return Promise.reject(new Error('Item not found'));
                },
                
                deleteMenuItem: (itemId) => {
                    state.menu = state.menu.filter(item => item.id !== itemId);
                    console.log('Deleted item with id:', itemId);
                    return Promise.resolve({ success: true });
                }
            };

            // --- RENDER FUNCTIONS ---
            
            // Render Table Dashboard
            const renderDashboard = async () => {
                const tables = await api.getTables();
                tableGrid.innerHTML = ''; // Clear existing
                tables.forEach(table => {
                    let bgColor = 'bg-green-500';
                    let statusText = 'Available';
                    if (table.status === 'occupied') {
                        bgColor = 'bg-red-500';
                        statusText = 'Occupied';
                    } else if (table.status === 'dirty') {
                        bgColor = 'bg-yellow-500';
                        statusText = 'Needs Cleaning';
                    }
                    
                    const tableCard = `
                        <div class="table-card p-6 ${bgColor} text-white rounded-lg shadow-md cursor-pointer hover:opacity-90 transition-opacity" data-table-id="${table.id}">
                            <h4 class="text-2xl font-bold">Table ${table.number}</h4>
                            <p class="text-lg">${statusText}</p>
                        </div>
                    `;
                    tableGrid.innerHTML += tableCard;
                });
            };

            // Helper function to render the order menu list
            const renderOrderMenuList = async (filterCategory = 'All') => {
                const menu = await api.getMenu();
                orderMenuList.innerHTML = '';
                
                const categories = menu.reduce((acc, item) => {
                    (acc[item.category] = acc[item.category] || []).push(item);
                    return acc;
                }, {});

                const categoryOrder = ['Appetizers', 'Mains', 'Drinks', 'Desserts'];

                const renderCategory = (categoryName) => {
                    if (categories[categoryName]) {
                        orderMenuList.innerHTML += `<h4 class="text-md font-semibold text-gray-800 mt-4 mb-2 border-b pb-1">${categoryName}</h4>`;
                        categories[categoryName].forEach(item => {
                            const menuItem = `
                                <div class="flex justify-between items-center p-3 bg-white rounded shadow-sm">
                                    <div>
                                        <strong class="text-gray-900">${item.name}</strong>
                                        <p class="text-sm text-gray-600">$${item.price.toFixed(2)}</p>
                                    </div>
                                    <button class="add-to-order-btn bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600" data-item-id="${item.id}">Add</button>
                                </div>
                            `;
                            orderMenuList.innerHTML += menuItem;
                        });
                    }
                };

                if (filterCategory === 'All') {
                    categoryOrder.forEach(renderCategory);
                } else {
                    renderCategory(filterCategory);
                }
            };

            // Render New Order Page
            const renderOrderPage = async () => {
                // 1. Populate table select
                const tables = await api.getTables();
                const availableTables = tables.filter(t => t.status === 'available');
                orderTableSelect.innerHTML = '<option value="">Select an available table</option>';
                availableTables.forEach(table => {
                    orderTableSelect.innerHTML += `<option value="${table.id}">Table ${table.number}</option>`;
                });

                // 2. Populate menu list (delegated to helper)
                renderOrderMenuList('All'); // Show 'All' by default
                
                // Reset active link
                document.querySelectorAll('#order-menu-nav .order-nav-link').forEach(navLink => {
                    navLink.classList.remove('active', 'text-blue-600', 'font-semibold', 'border-b-2', 'border-blue-600');
                    navLink.classList.add('text-gray-500', 'hover:text-gray-900');
                });
                document.querySelector('#order-menu-nav .order-nav-link[data-category="All"]').classList.add('active', 'text-blue-600', 'font-semibold', 'border-b-2', 'border-blue-600');
            };

            // Render Kitchen Display
            const renderKitchenDisplay = async () => {
                const orders = await api.getOrders();
                const pendingOrders = orders.filter(o => o.status === 'pending');
                kitchenOrdersGrid.innerHTML = '';
                
                if (pendingOrders.length === 0) {
                    kitchenOrdersGrid.innerHTML = '<p class="text-gray-500 col-span-full">No active orders.</p>';
                    return;
                }

                pendingOrders.forEach(order => {
                    const table = state.tables.find(t => t.id === order.tableId);
                    let itemsHtml = '<ul class="list-disc list-inside space-y-1">';
                    
                    order.items.forEach(item => {
                        const menuItem = state.menu.find(m => m.id === item.itemId);
                        itemsHtml += `<li>${item.quantity} x ${menuItem.name}</li>`;
                    });
                    itemsHtml += '</ul>';

                    const orderCard = `
                        <div class="bg-white p-6 rounded-lg shadow-lg">
                            <h4 class="text-xl font-bold mb-2">Table ${table.number}</h4>
                            <div class="text-gray-700 mb-4">${itemsHtml}</div>
                            <button class="complete-order-btn w-full bg-green-500 text-white p-2 rounded-lg font-semibold hover:bg-green-600" data-order-id="${order.id}">
                                Mark as Delivered
                            </button>
                        </div>
                    `;
                    kitchenOrdersGrid.innerHTML += orderCard;
                });
            };

            // Helper function to render the menu management list
            const renderMenuManagementList = async (filterCategory = 'All') => {
                const menu = await api.getMenu();
                menuManagementList.innerHTML = '';
                
                // Group menu items by category
                const categories = menu.reduce((acc, item) => {
                    (acc[item.category] = acc[item.category] || []).push(item);
                    return acc;
                }, {});

                // Define the order of categories
                const categoryOrder = ['Appetizers', 'Mains', 'Drinks', 'Desserts'];

                const renderCategory = (categoryName) => {
                    if (categories[categoryName]) {
                        menuManagementList.innerHTML += `<h4 class="text-lg font-semibold text-gray-800 mt-6 mb-3 border-b pb-2">${categoryName}</h4>`;
                        categories[categoryName].forEach(item => {
                            const menuItem = `
                                <div class="flex justify-between items-center p-4 bg-gray-50 rounded-lg shadow-sm">
                                    <div>
                                        <strong class="text-lg text-gray-900">${item.name}</strong>
                                        <p class="text-sm text-gray-600">$${item.price.toFixed(2)}</p>
                                    </div>
                                    <div>
                                        <button class="edit-item-btn bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 mr-2" data-item-id="${item.id}">Edit</button>
                                        <button class="delete-item-btn bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600" data-item-id="${item.id}">Delete</button>
                                    </div>
                                </div>
                            `;
                            menuManagementList.innerHTML += menuItem;
                        });
                    }
                };

                if (filterCategory === 'All') {
                    categoryOrder.forEach(renderCategory);
                } else {
                    renderCategory(filterCategory);
                }
            };
            
            // Render Menu Management Page
            const renderMenuManagement = async () => {
                // Populate menu list (delegated to helper)
                renderMenuManagementList('All'); // Show 'All' by default

                // Reset active link
                document.querySelectorAll('#menu-manage-nav .menu-nav-link').forEach(navLink => {
                    navLink.classList.remove('active', 'text-blue-600', 'font-semibold', 'border-b-2', 'border-blue-600');
                    navLink.classList.add('text-gray-500', 'hover:text-gray-900');
                });
                document.querySelector('#menu-manage-nav .menu-nav-link[data-category="All"]').classList.add('active', 'text-blue-600', 'font-semibold', 'border-b-2', 'border-blue-600');
            };

            // Update the "Current Order" cart in the New Order page
            const updateCurrentOrderDisplay = () => {
                const { items, total } = state.currentOrderCreation;
                currentOrderItems.innerHTML = '';

                if (items.length === 0) {
                    currentOrderItems.innerHTML = '<p class="text-gray-500">No items added yet.</p>';
                } else {
                    items.forEach(item => {
                        currentOrderItems.innerHTML += `
                            <div class="flex justify-between items-center">
                                <span>${item.quantity} x ${item.name}</span>
                                <span>$${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        `;
                    });
                }
                currentOrderTotal.textContent = total.toFixed(2);
            };

            // --- MODAL LOGIC ---

            // Open the Table Modal
            const openTableModal = async (tableId) => {
                const table = state.tables.find(t => t.id === tableId);
                if (!table) return;

                tableModalTitle.textContent = `Table ${table.number}`;
                tableModalContent.innerHTML = ''; // Clear previous content

                if (table.status === 'available') {
                    tableModalContent.innerHTML = `
                        <p class="text-lg">This table is available.</p>
                        <button class="modal-action-btn w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700" data-action="new-order" data-table-id="${table.id}">
                            Create New Order
                        </button>
                    `;
                } else if (table.status === 'occupied') {
                    const order = state.orders.find(o => o.id === table.orderId);
                    let itemsHtml = '<p>No order found.</p>';
                    
                    if (order) {
                        itemsHtml = '<ul class="list-disc list-inside space-y-1 mb-4">';
                        order.items.forEach(item => {
                            const menuItem = state.menu.find(m => m.id === item.itemId);
                            itemsHtml += `<li>${item.quantity} x ${menuItem.name}</li>`;
                        });
                        itemsHtml += '</ul>';
                        itemsHtml += `<strong class="text-xl">Total: $${order.total.toFixed(2)}</strong>`;
                    }
                    
                    tableModalContent.innerHTML = `
                        <h4 class="text-lg font-semibold">Current Bill (Order #${order.id})</h4>
                        ${itemsHtml}
                        <button class="modal-action-btn w-full bg-green-500 text-white p-3 rounded-lg font-semibold hover:bg-green-600 mt-4" data-action="pay-bill" data-order-id="${order.id}">
                            Mark as Paid
                        </button>
                    `;
                } else if (table.status === 'dirty') {
                    const order = state.orders.find(o => o.id === table.orderId);
                    tableModalContent.innerHTML = `
                        <p class="text-lg">This table needs to be cleaned.</p>
                        <p class="text-sm text-gray-600">Last Order: #${order.id} ($${order.total.toFixed(2)})</p>
                        <button class="modal-action-btn w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 mt-4" data-action="clean-table" data-table-id="${table.id}">
                            Mark as Cleaned
                        </button>
                    `;
                }
                
                tableModal.classList.remove('hidden');
            };

            // Close the Table Modal
            const closeTableModal = () => {
                tableModal.classList.add('hidden');
            };
            
            // Show a temporary message
            const showMessage = (message, type = 'success') => {
                messageText.textContent = message;
                messageModal.classList.remove('bg-red-500', 'bg-green-500');
                messageModal.classList.add(type === 'success' ? 'bg-green-500' : 'bg-red-500');
                
                messageModal.classList.remove('translate-x-full');
                
                setTimeout(() => {
                    messageModal.classList.add('translate-x-full');
                }, 3000);
            };

            // --- EVENT HANDLERS ---

            // Navigation
            navLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    const viewId = link.getAttribute('data-view');
                    
                    // Set active link
                    navLinks.forEach(nav => nav.classList.remove('active', 'bg-blue-50', 'text-blue-600', 'font-semibold'));
                    link.classList.add('active', 'bg-blue-50', 'text-blue-600', 'font-semibold');
                    
                    // Show active view
                    views.forEach(view => view.classList.remove('active'));
                    document.getElementById(`${viewId}-view`).classList.add('active');
                    
                    // Refresh data for the view
                    switch (viewId) {
                        case 'dashboard':
                            renderDashboard();
                            break;
                        case 'orders':
                            renderOrderPage();
                            break;
                        case 'kitchen':
                            renderKitchenDisplay();
                            break;
                        case 'menu':
                            renderMenuManagement();
                            break;
                    }
                });
            });

            // Table card clicks
            tableGrid.addEventListener('click', (e) => {
                const card = e.target.closest('.table-card');
                if (card) {
                    const tableId = parseInt(card.getAttribute('data-table-id'));
                    openTableModal(tableId);
                }
            });

            // Modal close button
            closeModalBtn.addEventListener('click', closeTableModal);
            
            // Modal backdrop click
            tableModal.addEventListener('click', (e) => {
                if (e.target === tableModal) {
                    closeTableModal();
                }
            });

            // Modal action buttons
            tableModalContent.addEventListener('click', async (e) => {
                const button = e.target.closest('.modal-action-btn');
                if (!button) return;

                const action = button.getAttribute('data-action');
                
                if (action === 'new-order') {
                    const tableId = parseInt(button.getAttribute('data-table-id'));
                    // Switch to order tab and pre-select table
                    document.querySelector('.nav-link[data-view="orders"]').click();
                    orderTableSelect.value = tableId;
                    
                } else if (action === 'pay-bill') {
                    const orderId = parseInt(button.getAttribute('data-order-id'));
                    await api.updateOrderStatus(orderId, 'paid');
                    showMessage('Bill paid successfully.');
                    renderDashboard(); // Refresh dashboard
                    
                } else if (action === 'clean-table') {
                    const tableId = parseInt(button.getAttribute('data-table-id'));
                    await api.cleanTable(tableId);
                    showMessage('Table marked as clean.');
                    renderDashboard(); // Refresh dashboard
                }
                
                closeTableModal();
            });
            
            // Order Page - Menu Category Navigation
            orderMenuNav.addEventListener('click', (e) => {
                e.preventDefault();
                const link = e.target.closest('.order-nav-link');
                if (!link) return;

                const category = link.getAttribute('data-category');

                // Update active state
                document.querySelectorAll('#order-menu-nav .order-nav-link').forEach(navLink => {
                    navLink.classList.remove('active', 'text-blue-600', 'font-semibold', 'border-b-2', 'border-blue-600');
                    navLink.classList.add('text-gray-500', 'hover:text-gray-900');
                });
                link.classList.add('active', 'text-blue-600', 'font-semibold', 'border-b-2', 'border-blue-600');
                link.classList.remove('text-gray-500', 'hover:text-gray-900');

                // Re-render the menu list with the filter
                renderOrderMenuList(category);
            });

            // Menu Management Page - Menu Category Navigation
            menuManageNav.addEventListener('click', (e) => {
                e.preventDefault();
                const link = e.target.closest('.menu-nav-link');
                if (!link) return;

                const category = link.getAttribute('data-category');

                // Update active state
                document.querySelectorAll('#menu-manage-nav .menu-nav-link').forEach(navLink => {
                    navLink.classList.remove('active', 'text-blue-600', 'font-semibold', 'border-b-2', 'border-blue-600');
                    navLink.classList.add('text-gray-500', 'hover:text-gray-900');
                });
                link.classList.add('active', 'text-blue-600', 'font-semibold', 'border-b-2', 'border-blue-600');
                link.classList.remove('text-gray-500', 'hover:text-gray-900');

                // Re-render the menu list with the filter
                renderMenuManagementList(category);
            });

            // Add item to current order
            orderMenuList.addEventListener('click', (e) => {
                const button = e.target.closest('.add-to-order-btn');
                if (!button) return;
                
                const itemId = parseInt(button.getAttribute('data-item-id'));
                const menuItem = state.menu.find(m => m.id === itemId);
                
                // Find if item already in cart
                let existingItem = state.currentOrderCreation.items.find(item => item.itemId === itemId);
                
                if (existingItem) {
                    existingItem.quantity++;
                } else {
                    state.currentOrderCreation.items.push({
                        itemId: menuItem.id,
                        name: menuItem.name,
                        price: menuItem.price,
                        quantity: 1
                    });
                }
                
                // Recalculate total
                state.currentOrderCreation.total = state.currentOrderCreation.items.reduce((total, item) => {
                    return total + (item.price * item.quantity);
                }, 0);
                
                updateCurrentOrderDisplay();
            });
            
            // Place New Order
            placeOrderBtn.addEventListener('click', async () => {
                const tableId = parseInt(orderTableSelect.value);
                if (!tableId) {
                    showMessage('Please select a table.', 'error');
                    return;
                }
                if (state.currentOrderCreation.items.length === 0) {
                    showMessage('Please add items to the order.', 'error');
                    return;
                }
                
                state.currentOrderCreation.tableId = tableId;
                
                // This is where you would send the data to the backend API
                // POST /api/orders
                await api.placeOrder(state.currentOrderCreation);
                
                showMessage('Order placed successfully!');
                
                // Reset order creation state
                state.currentOrderCreation = { tableId: null, items: [], total: 0 };
                updateCurrentOrderDisplay();
                
                // Switch to dashboard and refresh
                document.querySelector('.nav-link[data-view="dashboard"]').click();
            });
            
            // Kitchen Display: Complete Order
            kitchenOrdersGrid.addEventListener('click', async (e) => {
                const button = e.target.closest('.complete-order-btn');
                if (!button) return;
                
                const orderId = parseInt(button.getAttribute('data-order-id'));
                
                // This is where you update the order status
                // PUT /api/orders/{orderId}
                await api.updateOrderStatus(orderId, 'delivered');
                
                showMessage('Order marked as delivered.');
                renderKitchenDisplay(); // Refresh kitchen
            });

            // --- Menu Management Page ---
            
            // Open "Add New Item" Modal
            addNewItemBtn.addEventListener('click', () => {
                addItemForm.reset(); // Clear the form
                addItemModal.classList.remove('hidden');
            });

            // Close "Add New Item" Modal
            const closeAddItemModal = () => {
                addItemModal.classList.add('hidden');
            };
            
            cancelAddItemBtn.addEventListener('click', closeAddItemModal);
            addItemModal.addEventListener('click', (e) => {
                if (e.target === addItemModal) {
                    closeAddItemModal();
                }
            });

            // Handle "Add New Item" Form Submission
            addItemForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const formData = new FormData(addItemForm);
                const newItemData = {
                    name: formData.get('name'),
                    price: formData.get('price'),
                    category: formData.get('category')
                };
                
                // This is where you would send to the backend
                // POST /api/menu
                await api.addMenuItem(newItemData);
                
                showMessage('New item added successfully!');
                closeAddItemModal();
                
                // Refresh both the menu management list and the order page list
                renderMenuManagement(); // This will re-call renderMenuManagementList
                renderOrderPage();      // This will re-call renderOrderMenuList
            });

            // --- Edit Item Modal Logic ---
            const openEditItemModal = (itemId) => {
                const item = state.menu.find(i => i.id === itemId);
                if (item) {
                    document.getElementById('edit-item-id').value = item.id;
                    document.getElementById('edit-item-name').value = item.name;
                    document.getElementById('edit-item-price').value = item.price;
                    document.getElementById('edit-item-category').value = item.category;
                    editItemModal.classList.remove('hidden');
                }
            };

            const closeEditItemModal = () => {
                editItemModal.classList.add('hidden');
            };

            cancelEditItemBtn.addEventListener('click', closeEditItemModal);
            editItemModal.addEventListener('click', (e) => {
                if (e.target === editItemModal) closeEditItemModal();
            });
            
            editItemForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(editItemForm);
                const itemId = parseInt(formData.get('id'));
                const itemData = {
                    name: formData.get('name'),
                    price: parseFloat(formData.get('price')),
                    category: formData.get('category')
                };

                // This is where you would send to the backend
                // PUT /api/menu/{itemId}
                await api.editMenuItem(itemId, itemData);
                
                showMessage('Item updated successfully!');
                closeEditItemModal();
                
                // Refresh both menu lists
                renderMenuManagement();
                renderOrderPage();
            });
            
            // --- Delete Item Modal Logic ---
            const openDeleteConfirmModal = (itemId) => {
                itemToDeleteId = itemId;
                deleteConfirmModal.classList.remove('hidden');
            };

            const closeDeleteConfirmModal = () => {
                itemToDeleteId = null;
                deleteConfirmModal.classList.add('hidden');
            };

            cancelDeleteBtn.addEventListener('click', closeDeleteConfirmModal);
            deleteConfirmModal.addEventListener('click', (e) => {
                if (e.target === deleteConfirmModal) closeDeleteConfirmModal();
            });

            confirmDeleteBtn.addEventListener('click', async () => {
                if (itemToDeleteId) {
                    // This is where you would send to the backend
                    // DELETE /api/menu/{itemToDeleteId}
                    await api.deleteMenuItem(itemToDeleteId);
                    
                    showMessage('Item deleted successfully.');
                    closeDeleteConfirmModal();
                    
                    // Refresh both menu lists
                    renderMenuManagement();
                    renderOrderPage();
                }
            });

            // Event listener for Edit/Delete buttons on Menu Management list
            menuManagementList.addEventListener('click', (e) => {
                const editButton = e.target.closest('.edit-item-btn');
                const deleteButton = e.target.closest('.delete-item-btn');

                if (editButton) {
                    const itemId = parseInt(editButton.getAttribute('data-item-id'));
                    openEditItemModal(itemId);
                }

                if (deleteButton) {
                    const itemId = parseInt(deleteButton.getAttribute('data-item-id'));
                    openDeleteConfirmModal(itemId);
                }
            });


            // --- INITIALIZATION ---
            const initializeApp = () => {
                // Activate feather icons
                feather.replace();
                
                // Load initial view
                renderDashboard();
                
                // Set active nav
                navLinks[0].classList.add('active', 'bg-blue-50', 'text-blue-600', 'font-semibold');
            };

            initializeApp();
        });














