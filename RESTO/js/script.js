// const MONGODB_CONFIG = {
//     API_URL: 'https://your-mongodb-api-endpoint.com/api', 
//     COLLECTION: 'bookings',
//     DATABASE: 'restaurant'
// };

let bookings = [];

document.addEventListener('DOMContentLoaded', function() {
    loadBookings();
    setupEventListeners();
});


function setupEventListeners() {
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmit);
    }
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

async function handleBookingSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const bookingData = {
        name: formData.get('name'),
        email: formData.get('email'),
        date: formData.get('date'),
        time: formData.get('time'),
        guests: parseInt(formData.get('guests')),
        specialRequests: formData.get('specialRequests'),
        status: 'confirmed',
        createdAt: new Date().toISOString()
    };

    try {
        const booking = await createBooking(bookingData);
        showSuccess('Booking confirmed successfully!');
        e.target.reset();
        loadBookings();
    } catch (error) {
        showError('Failed to create booking. Please try again.');
    }
}

async function createBooking(bookingData) {
        return new Promise((resolve) => {
        setTimeout(() => {
            const newBooking = {
                ...bookingData,
                _id: Date.now().toString()
            };
            const existing = JSON.parse(localStorage.getItem('bookings') || '[]');
            existing.push(newBooking);
            localStorage.setItem('bookings', JSON.stringify(existing));
            resolve(newBooking);
        }, 1000);
    });
}

async function getBookings() {
    return new Promise((resolve) => {
        setTimeout(() => {
            const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
            resolve(bookings);
        }, 500);
    });
}

async function cancelBooking(bookingId) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
            const filtered = bookings.filter(b => b._id !== bookingId);
            localStorage.setItem('bookings', JSON.stringify(filtered));
            resolve(true);
        }, 500);
    });
}

async function loadBookings() {
    try {
        bookings = await getBookings();
        renderBookings();
        renderAdminBookings();
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

function renderBookings() {
    const container = document.querySelector('#my-bookings .grid');
    if (!container) return;

    container.innerHTML = '';

    if (bookings.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-calendar-times text-4xl text-gray-400 mb-4"></i>
                <p class="text-gray-400">No bookings yet. Make your first reservation!</p>
            </div>
        `;
        return;
    }

    bookings.forEach(booking => {
        const card = document.createElement('div');
        card.className = 'glass p-6 card-hover-effect';  
        card.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-xl font-semibold text-white">${booking.name}</h3>
                    <p class="text-gray-300">${booking.email}</p>
                </div>
                <span class="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                    ${booking.status}
                </span>
            </div>
            <div class="space-y-2 mb-4">
                <div class="flex items-center text-gray-300">
                    <i class="fas fa-calendar mr-2"></i>
                    ${new Date(booking.date).toLocaleDateString()}
                </div>
                <div class="flex items-center text-gray-300">
                    <i class="fas fa-clock mr-2"></i>
                    ${booking.time}
                </div>
                <div class="flex items-center text-gray-300">
                    <i class="fas fa-users mr-2"></i>
                    ${booking.guests} guests
                </div>
            </div>
            ${booking.specialRequests ? `
                <div class="mb-4">
                    <p class="text-gray-400 text-sm">${booking.specialRequests}</p>
                </div>
            ` : ''}
            <button onclick="handleCancelBooking('${booking._id}')" class="btn-danger w-full py-2 rounded-lg">
                Cancel Booking
            </button>
        `;
        container.appendChild(card);
    });
}

function renderAdminBookings() {
    const tbody = document.querySelector('#admin tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    bookings.forEach(booking => {
        const row = document.createElement('tr');
        row.className = 'border-b border-white/10 hover:bg-white/5';
        row.innerHTML = `
            <td class="py-3 px-4">${booking.name}</td>
            <td class="py-3 px-4">${new Date(booking.date).toLocaleDateString()} at ${booking.time}</td>
            <td class="py-3 px-4">${booking.guests}</td>
            <td class="py-3 px-4">
                <span class="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                    ${booking.status}
                </span>
            </td>
            <td class="py-3 px-4">
                <button onclick="handleAdminCancel('${booking._id}')" class="btn-danger px-3 py-1 rounded text-sm">
                    Cancel
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function handleCancelBooking(bookingId) {
    if (confirm('Are you sure you want to cancel this booking?')) {
        try {
            await cancelBooking(bookingId);
            showSuccess('Booking cancelled successfully');
            loadBookings();
        } catch (error) {
            showError('Failed to cancel booking');
        }
    }
}

async function handleAdminCancel(bookingId) {
    if (confirm('Cancel this booking as admin?')) {
        try {
            await cancelBooking(bookingId);
            showSuccess('Booking cancelled by admin');
            loadBookings();
        } catch (error) {
            showError('Failed to cancel booking');
        }
    }
}

function showSuccess(message) {
    const popup = document.createElement('div');
    popup.className = 'fixed top-20 right-6 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg success-popup';
    popup.innerHTML = `
        <div class="flex items-center space-x-2">
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        </div>
    `;
    document.body.appendChild(popup);
    
    setTimeout(() => {
        popup.remove();
    }, 3000);
}

function showError(message) {
    const popup = document.createElement('div');
    popup.className = 'fixed top-20 right-6 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg success-popup';
    popup.innerHTML = `
        <div class="flex items-center space-x-2">
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        </div>
    `;
    document.body.appendChild(popup);
    
    setTimeout(() => {
        popup.remove();
    }, 3000);
}

function initDemoData() {
    if (!localStorage.getItem('bookings')) {
        const demoBookings = [
            {
                _id: '1',
                name: 'John Doe',
                email: 'john@example.com',
                date: '2024-01-15',
                time: '19:00',
                guests: 4,
                specialRequests: 'Window seat preferred',
                status: 'confirmed',
                createdAt: new Date().toISOString()
            },
            {
                _id: '2',
                name: 'Jane Smith',
                email: 'jane@example.com',
                date: '2024-01-16',
                time: '20:00',
                guests: 2,
                specialRequests: '',
                status: 'confirmed',
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem('bookings', JSON.stringify(demoBookings));
    }
}

initDemoData();
