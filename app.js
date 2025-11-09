let productDB = {
    'cow_milk': { name: 'Fresh Cow Milk', price: 60.00, unit: 'Litre', type: 'milk', imageUrl: 'https://placehold.co/400x300/EFF6FF/1E40AF?text=Cow+Milk' },
    'buffalo_milk': { name: 'Rich Buffalo Milk', price: 70.00, unit: 'Litre', type: 'milk', imageUrl: 'https://placehold.co/400x300/F0F9FF/0C4A6E?text=Buffalo+Milk' },
    'curd': { name: 'Thick Curd', price: 50.00, unit: '500g', type: 'other', imageUrl: 'https://placehold.co/400x300/F5F5F5/7C2D12?text=Curd' },
    'ghee': { name: 'Pure Ghee', price: 350.00, unit: '500g', type: 'other', imageUrl: 'https://placehold.co/400x300/FEFCE8/B45309?text=Ghee' },
    'butter': { name: 'Salted Butter', price: 55.00, unit: '100g', type: 'other', imageUrl: 'https://placehold.co/400x300/FFFBEB/D97706?text=Butter' },
    'paneer': { name: 'Fresh Paneer', price: 80.00, unit: '200g', type: 'other', imageUrl: 'https://placehold.co/400x300/F9FAFB/1F2937?text=Paneer' },
};

let cart = {
    subscription: null, 
    oneTime: [] 
};
let isLoggedIn = false;
let isAdmin = false;

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('hidden');
    });
    document.getElementById(`page-${pageId}`).classList.remove('hidden');
    
    if (pageId === 'checkout') {
        renderCartPage();
    }
}

function toggleLoginModal(show) {
    const modal = document.getElementById('login-modal');
    if (show) {
        modal.classList.remove('hidden');
    } else {
        modal.classList.add('hidden');
    }
}

function loginAs(role) {
    isLoggedIn = true;
    isAdmin = (role === 'admin');
    updateNav();
    toggleLoginModal(false);
    if (isAdmin) {
        showPage('admin');
    } else {
        showPage('products');
    }
}

function logout() {
    isLoggedIn = false;
    isAdmin = false;
    updateNav();
    showPage('home');
}

function updateNav() {
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const adminLink = document.getElementById('admin-link');

    if (isLoggedIn) {
        loginBtn.classList.add('hidden');
        logoutBtn.classList.remove('hidden');
        if (isAdmin) {
            adminLink.classList.remove('hidden');
        } else {
            adminLink.classList.add('hidden');
        }
    } else {
        loginBtn.classList.remove('hidden');
        logoutBtn.classList.add('hidden');
        adminLink.classList.add('hidden');
    }
}

function addSubscription(productId) {
    if (!productDB[productId]) {
        showNotification('Sorry, this product is no longer available.', 'error');
        return;
    }
    const product = productDB[productId];
    if (cart.subscription && cart.subscription.id !== productId) {
        showNotification(`Replaced ${productDB[cart.subscription.id].name} with ${product.name}.`, 'info');
    } else {
        showNotification(`${product.name} added to subscription!`, 'success');
    }
    cart.subscription = { id: productId, qty: 1 };
    updateCartBadge();
    showPage('checkout');
}

function addOneTime(productId) {
    if (!productDB[productId]) {
        showNotification('Sorry, this product is no longer available.', 'error');
        return;
    }
    const product = productDB[productId];
    const existingItem = cart.oneTime.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.oneTime.push({ id: productId, qty: 1 });
    }
    showNotification(`${product.name} added to cart!`, 'success');
    updateCartBadge();
}

function updateCartQty(type, index, qty) {
    const newQty = parseFloat(qty); 
    if (isNaN(newQty) || newQty <= 0) return; 
    
    if (type === 'sub') {
        if (cart.subscription) {
            cart.subscription.qty = newQty;
        }
    } else {
        if (cart.oneTime[index]) {
            cart.oneTime[index].qty = Math.round(newQty);
        }
    }
    renderCartPage();
    calculateFare();
}

function removeCartItem(type, index) {
    if (type === 'sub') {
        cart.subscription = null;
    } else {
        cart.oneTime.splice(index, 1);
    }
    renderCartPage();
    updateCartBadge();
}

function updateCartBadge() {
    const subCount = cart.subscription ? 1 : 0;
    const oneTimeCount = cart.oneTime.length;
    const totalCount = subCount + oneTimeCount;
    
    const badge = document.getElementById('cart-badge');
    if (totalCount > 0) {
        badge.textContent = totalCount;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

function renderCartPage() {
    const emptyCartMsg = document.getElementById('empty-cart-message');
    const cartContent = document.getElementById('cart-content');
    
    if (cart.subscription && !productDB[cart.subscription.id]) {
        cart.subscription = null;
    }
    cart.oneTime = cart.oneTime.filter(item => productDB[item.id]);
    
    const hasSub = cart.subscription;
    const hasOneTime = cart.oneTime.length > 0;

    if (!hasSub && !hasOneTime) {
        emptyCartMsg.classList.remove('hidden');
        cartContent.classList.add('hidden');
        updateCartBadge();
        return;
    }

    emptyCartMsg.classList.add('hidden');
    cartContent.classList.remove('hidden');

    const subContainer = document.getElementById('subscription-cart-item');
    const dateSelection = document.getElementById('date-selection');
    if (hasSub) {
        const product = productDB[cart.subscription.id];
        document.getElementById('sub-item-name').textContent = product.name;
        document.getElementById('sub-item-price').textContent = `₹${product.price.toFixed(2)} / day`;
        document.getElementById('sub-item-qty').value = cart.subscription.qty;
        subContainer.classList.remove('hidden');
        dateSelection.classList.remove('hidden');
    } else {
        subContainer.classList.add('hidden');
        dateSelection.classList.add('hidden');
    }

    const oneTimeList = document.getElementById('onetime-items-list');
    oneTimeList.innerHTML = '';
    if (!hasOneTime) {
        oneTimeList.innerHTML = '<p class="text-gray-500">No one-time items in your cart.</p>';
    } else {
        cart.oneTime.forEach((item, index) => {
            const product = productDB[item.id];
            oneTimeList.innerHTML += `
                <div class="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                        <h4 class="text-lg font-semibold">${product.name} <span class="text-sm text-gray-400">(${product.unit})</span></h4>
                        <span class="text-gray-500">₹${product.price.toFixed(2)} / unit</span>
                    </div>
                    <div class="flex items-center space-x-2">
                        <input type="number" value="${item.qty}" min="1" class="w-16 text-center border rounded-md py-1" onchange="updateCartQty('oneTime', ${index}, this.value)">
                        <button onclick="removeCartItem('oneTime', ${index})" class="text-red-500 hover:text-red-700">
                            <ion-icon name="trash-outline" class="text-xl"></ion-icon>
                        </button>
                    </div>
                </div>
            `;
        });
    }
    
    document.getElementById('payment-success').classList.add('hidden');
    
    document.getElementById('user-details-form').classList.remove('hidden'); 
    document.getElementById('payment-success').classList.add('hidden'); 
    
    document.getElementById('user-name').value = '';
    document.getElementById('user-mobile').value = '';
    document.getElementById('payment-email').value = '';
    document.getElementById('user-house-no').value = '';
    
    const locationInput = document.getElementById('user-location-link');
    locationInput.value = '';
    locationInput.readOnly = true; 
    locationInput.classList.add('bg-gray-50'); 
    locationInput.classList.remove('border-red-500'); 

    document.getElementById('location-status').textContent = "Click 'Get' to add your current location.";
    document.getElementById('location-status').classList.remove('text-red-500', 'text-green-600');


    calculateFare();
}

function calculateFare() {
    let totalDays = 0;
    let subscriptionTotal = 0;
    let oneTimeTotal = 0;
    let grandTotal = 0;
    let isDateValid = true;
    
    const startDateEl = document.getElementById('start-date');
    const endDateEl = document.getElementById('end-date');
    const dateError = document.getElementById('date-error');

    if (cart.subscription) {
        if (!productDB[cart.subscription.id]) {
            cart.subscription = null;
            renderCartPage();
            return;
        }
        const product = productDB[cart.subscription.id];
        const startDate = new Date(startDateEl.value);
        const endDate = new Date(endDateEl.value);

        if (startDateEl.value && endDateEl.value) {
            if (endDate <= startDate) {
                dateError.textContent = "End date must be after start date.";
                dateError.classList.remove('hidden');
                totalDays = 0;
                isDateValid = false;
            } else {
                const diffTime = Math.abs(endDate - startDate);
                totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; 
                
                if (totalDays < 15) {
                    dateError.textContent = "Subscription must be for a minimum of 15 days.";
                    dateError.classList.remove('hidden');
                    isDateValid = false;
                } else if (totalDays > 365) {
                    dateError.textContent = "Subscription cannot be for more than 1 year (365 days).";
                    dateError.classList.remove('hidden');
                    isDateValid = false;
                } else {
                    dateError.classList.add('hidden');
                    isDateValid = true;
                }
            }
        }
        
        const daysCounter = document.getElementById('days-counter');
        subscriptionTotal = (isDateValid && totalDays > 0) ? (product.price * cart.subscription.qty * totalDays) : 0;
        
        if (isDateValid && totalDays > 0) {
            daysCounter.textContent = `Total Subscription Days: ${totalDays}`;
            daysCounter.classList.remove('hidden', 'text-red-500');
            daysCounter.classList.add('text-blue-600');
        } else if (!isDateValid && (totalDays > 0 || (startDateEl.value && endDateEl.value))) {
            daysCounter.textContent = `Invalid date range.`;
            daysCounter.classList.remove('hidden', 'text-blue-600');
            daysCounter.classList.add('text-red-500');
        } else {
            daysCounter.classList.add('hidden');
        }
        
        document.getElementById('summary-sub').classList.remove('hidden');
        document.getElementById('summary-days').textContent = (isDateValid && totalDays > 0) ? totalDays : 0;
        document.getElementById('summary-sub-total').textContent = `₹${subscriptionTotal.toFixed(2)}`;
        document.getElementById('summary-sub-desc').textContent = `${product.name} (${cart.subscription.qty}${product.unit[0]} @ ₹${product.price.toFixed(2)})`;
    } else {
         document.getElementById('summary-sub').classList.add('hidden');
         isDateValid = true; 
         dateError.classList.add('hidden');
         document.getElementById('days-counter').classList.add('hidden'); 
    }

    cart.oneTime = cart.oneTime.filter(item => productDB[item.id]); 
    if (cart.oneTime.length > 0) {
        oneTimeTotal = cart.oneTime.reduce((acc, item) => {
            const product = productDB[item.id];
            return acc + (product.price * item.qty);
        }, 0);
        document.getElementById('summary-one-time').classList.remove('hidden');
        document.getElementById('summary-one-time-total').textContent = `₹${oneTimeTotal.toFixed(2)}`;
    } else {
        document.getElementById('summary-one-time').classList.add('hidden');
    }

    grandTotal = subscriptionTotal + oneTimeTotal;
    document.getElementById('summary-grand-total').textContent = `₹${grandTotal.toFixed(2)}`;
    
    const paymentButton = document.getElementById('whatsapp-btn');
    if (paymentButton) {
        if (!isDateValid || grandTotal <= 0) {
            paymentButton.disabled = true;
            paymentButton.classList.add('bg-gray-400', 'cursor-not-allowed');
            paymentButton.classList.remove('bg-green-600', 'hover:bg-green-700');
        } else {
            paymentButton.disabled = false;
            paymentButton.classList.remove('bg-gray-400', 'cursor-not-allowed');
            paymentButton.classList.add('bg-green-600', 'hover:bg-green-700');
        }
    }
}

function getUserLocation() {
    const locationInput = document.getElementById('user-location-link');
    const locationStatus = document.getElementById('location-status');

    if (!navigator.geolocation) {
        locationStatus.textContent = "Geolocation is not supported by your browser.";
        locationStatus.classList.add('text-red-500');
        return;
    }

    locationStatus.textContent = "Requesting location...";
    locationStatus.classList.remove('text-red-500', 'text-green-600');

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const long = position.coords.longitude;
            const mapsLink = `https://maps.google.com/?q=${lat},${long}`;
            
            locationInput.value = mapsLink;
            locationStatus.textContent = "Location captured!";
            locationStatus.classList.remove('text-red-500');
            locationStatus.classList.add('text-green-600');
        },
        (error) => {
            if (error.message.toLowerCase().includes("permissions policy")) {
                locationStatus.textContent = "Auto-location failed. Please enter a location/link manually.";
                locationInput.readOnly = false; 
                locationInput.classList.remove('bg-gray-50'); 
                locationInput.focus();
            } else {
                locationStatus.textContent = "Unable to get location. Please enter manually.";
                locationInput.readOnly = false; 
                locationInput.classList.remove('bg-gray-50'); 
            }
            locationStatus.classList.add('text-red-500');
        }
    );
}

function sendWhatsAppOrder() {
    const name = document.getElementById('user-name').value;
    const mobile = document.getElementById('user-mobile').value;
    const email = document.getElementById('payment-email').value;
    const address = document.getElementById('user-house-no').value;
    const location = document.getElementById('user-location-link').value;

    if (!name || !mobile || !email || !address) {
        showNotification('Please fill in all your details.', 'error');
        return;
    }

    let orderMessage = `*New Order from TheMilkMan Website*\n\n`;
    orderMessage += `*Customer Details:*\n`;
    orderMessage += `Name: ${name}\n`;
    orderMessage += `Mobile: ${mobile}\n`;
    orderMessage += `Email: ${email}\n`;
    orderMessage += `Address: ${address}\n`;
    orderMessage += `Location Link: ${location || 'Not provided'}\n\n`;
    orderMessage += `*Order Summary:*\n`;

    let grandTotal = 0;

    if (cart.subscription) {
        const product = productDB[cart.subscription.id];
        const startDate = document.getElementById('start-date').value;
        const endDate = document.getElementById('end-date').value;
        const totalDays = parseInt(document.getElementById('summary-days').textContent) || 0;
        const subTotal = product.price * cart.subscription.qty * totalDays;
        grandTotal += subTotal;

        orderMessage += `*Subscription:* ${product.name}\n`;
        orderMessage += `  Quantity: ${cart.subscription.qty} ${product.unit}(s) / day\n`;
        orderMessage += `  Duration: ${startDate} to ${endDate} (${totalDays} days)\n`;
        orderMessage += `  Subtotal: ₹${subTotal.toFixed(2)}\n\n`;
    }

    if (cart.oneTime.length > 0) {
        let oneTimeTotal = 0;
        orderMessage += `*One-Time Items:*\n`;
        cart.oneTime.forEach(item => {
            const product = productDB[item.id];
            const itemTotal = product.price * item.qty;
            oneTimeTotal += itemTotal;
            orderMessage += `  - ${product.name} (${product.unit}): ${item.qty} x ₹${product.price.toFixed(2)} = ₹${itemTotal.toFixed(2)}\n`;
        });
        grandTotal += oneTimeTotal;
        orderMessage += `  One-Time Total: ₹${oneTimeTotal.toFixed(2)}\n\n`;
    }

    orderMessage += `*Grand Total: ₹${grandTotal.toFixed(2)}*\n\n`;
    orderMessage += `Thank you!`;

    const whatsappNumber = "918095689500";
    const encodedMessage = encodeURIComponent(orderMessage);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
    
    cart = { subscription: null, oneTime: [] };
    updateCartBadge();
    
    showNotification('Order sent! Redirecting to home...', 'success');
    
    setTimeout(() => {
        showPage('home');
    }, 2000); 
}

function renderProductPage() {
    const milkList = document.getElementById('milk-products-list');
    const otherList = document.getElementById('other-products-list');
    
    milkList.innerHTML = '';
    otherList.innerHTML = '';
    
    for (const productId in productDB) {
        const product = productDB[productId];
        
        if (product.type === 'milk') {
            milkList.innerHTML += `
                <div class="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl">
                    <img src="${product.imageUrl || 'https://placehold.co/400x300/EFF6FF/1E40AF?text=No+Image'}" alt="${product.name}" class="w-full h-48 object-cover">
                    <div class="p-6">
                        <h3 class="text-2xl font-semibold mb-2">${product.name}</h3>
                        <div class="flex justify-between items-center mb-4">
                            <span class="text-2xl font-bold text-blue-600">₹${product.price.toFixed(2)} <span class="text-sm font-normal text-gray-500">/ ${product.unit}</span></span>
                        </div>
                        <button onclick="addSubscription('${productId}')" class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all">
                            Add to Subscription
                        </button>
                    </div>
                </div>
            `;
        } else {
            otherList.innerHTML += `
                <div class="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl">
                    <img src="${product.imageUrl || 'https://placehold.co/400x300/F5F5F5/7C2D12?text=No+Image'}" alt="${product.name}" class="w-full h-48 object-cover">
                    <div class="p-6">
                        <h3 class="text-xl font-semibold mb-2">${product.name}</h3>
                        <div class="flex justify-between items-center mb-4">
                            <span class="text-xl font-bold text-blue-600">₹${product.price.toFixed(2)} <span class="text-sm font-normal text-gray-500">/ ${product.unit}</span></span>
                        </div>
                        <button onclick="addOneTime('${productId}')" class="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition-all">
                            Add to Cart
                        </button>
                    </div>
                </div>
            `;
        }
    }
}

function renderAdminPanel() {
    const list = document.getElementById('admin-product-list');
    list.innerHTML = '';
    
    if (Object.keys(productDB).length === 0) {
        list.innerHTML = '<p class="text-gray-500">No products in the database. Add one using the form!</p>';
        return;
    }
    
    for (const productId in productDB) {
        const product = productDB[productId];
        list.innerHTML += `
            <div class="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div class="flex items-center space-x-4">
                    <img src="${product.imageUrl || 'https://placehold.co/60x60/GRAY/WHITE?text=N/A'}" alt="${product.name}" class="w-12 h-12 object-cover rounded-md bg-gray-200">
                    <div>
                        <h4 class="text-lg font-semibold">${product.name}</h4>
                        <p class="text-sm text-gray-600">₹${product.price.toFixed(2)} / ${product.unit} (${product.type})</p>
                    </div>
                </div>
                <div class="flex space-x-2">
                    <button onclick="editProduct('${productId}')" class="text-blue-600 hover:text-blue-800 p-2">
                        <ion-icon name="pencil-outline" class="text-xl"></ion-icon>
                    </button>
                    <button onclick="deleteProduct('${productId}')" class="text-red-500 hover:text-red-700 p-2">
                        <ion-icon name="trash-outline" class="text-xl"></ion-icon>
                    </button>
                </div>
            </div>
        `;
    }
}

function saveProduct(event) {
    event.preventDefault();
    
    const id = document.getElementById('admin-product-id').value;
    const name = document.getElementById('admin-product-name').value;
    const price = parseFloat(document.getElementById('admin-product-price').value);
    const unit = document.getElementById('admin-product-unit').value;
    const imageUrl = document.getElementById('admin-product-image').value || `https://placehold.co/400x300/GRAY/WHITE?text=${name.replace(' ', '+')}`;
    const type = document.querySelector('input[name="admin-product-type"]:checked').value;
    
    if (id) {
        productDB[id] = { ...productDB[id], name, price, unit, imageUrl, type };
        showNotification('Product updated successfully!', 'success');
    } else {
        const newId = name.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now();
        if (productDB[newId]) {
            showNotification('A product with this name already exists.', 'error');
            return;
        }
        productDB[newId] = { name, price, unit, imageUrl, type };
        showNotification('Product added successfully!', 'success');
    }
    
    renderAdminPanel();
    renderProductPage();
    clearAdminForm();
}

function editProduct(productId) {
    if (!productDB[productId]) return;
    const product = productDB[productId];
    
    document.getElementById('admin-product-id').value = productId;
    document.getElementById('admin-product-name').value = product.name;
    document.getElementById('admin-product-price').value = product.price;
    document.getElementById('admin-product-unit').value = product.unit;
    document.getElementById('admin-product-image').value = product.imageUrl;
    
    if (product.type === 'milk') {
        document.getElementById('admin-product-type-milk').checked = true;
    } else {
        document.getElementById('admin-product-type-other').checked = true;
    }
    
    document.getElementById('admin-form-title').textContent = 'Edit Product';
    document.getElementById('admin-save-btn').textContent = 'Update Product';
    
    document.getElementById('admin-product-form').scrollIntoView({ behavior: 'smooth' });
}

function deleteProduct(productId) {
    if (productDB[productId]) {
        delete productDB[productId];
        
        if (cart.subscription && cart.subscription.id === productId) {
            cart.subscription = null;
        }
        cart.oneTime = cart.oneTime.filter(item => item.id !== productId);
        
        showNotification('Product deleted successfully.', 'info');
        
        renderAdminPanel();
        renderProductPage();
        updateCartBadge();
        
        if (document.getElementById('admin-product-id').value === productId) {
            clearAdminForm();
        }
    }
}

function clearAdminForm() {
    document.getElementById('admin-product-id').value = '';
    document.getElementById('admin-product-form').reset();
    document.getElementById('admin-product-type-milk').checked = true;
    document.getElementById('admin-form-title').textContent = 'Add New Product';
    document.getElementById('admin-save-btn').textContent = 'Save New Product';
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    const messageEl = document.getElementById('notification-message');
    
    messageEl.textContent = message;
    notification.classList.remove('bg-green-500', 'bg-blue-500', 'bg-red-500');
    
    if (type === 'success') {
        notification.classList.add('bg-green-500');
    } else if (type === 'info') {
        notification.classList.add('bg-blue-500');
    } else {
        notification.classList.add('bg-red-500');
    }

    notification.classList.remove('hidden');
    notification.classList.remove('translate-x-full');
    
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            notification.classList.add('hidden');
        }, 300);
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('start-date').setAttribute('min', today);
    document.getElementById('end-date').setAttribute('min', today);
    
    document.getElementById('start-date').value = today;
    
    renderProductPage();
    renderAdminPanel();
});