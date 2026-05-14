// Library Management System JavaScript

// Data Storage
let books = JSON.parse(localStorage.getItem('libraryBooks')) || [];
let members = JSON.parse(localStorage.getItem('libraryMembers')) || [];
let transactions = JSON.parse(localStorage.getItem('libraryTransactions')) || [];

// Initialize with sample data if empty
if (books.length === 0) {
    books = [
        {
            id: 1,
            title: "The Great Gatsby",
            author: "F. Scott Fitzgerald",
            isbn: "978-0743273565",
            category: "fiction",
            copies: 5,
            available: 5,
            description: "A classic American novel set in the Jazz Age."
        },
        {
            id: 2,
            title: "To Kill a Mockingbird",
            author: "Harper Lee",
            isbn: "978-0061120084",
            category: "fiction",
            copies: 3,
            available: 3,
            description: "A novel about racial injustice in the American South."
        },
        {
            id: 3,
            title: "A Brief History of Time",
            author: "Stephen Hawking",
            isbn: "978-0553380163",
            category: "science",
            copies: 4,
            available: 4,
            description: "A landmark volume in science writing about the universe."
        },
        {
            id: 4,
            title: "Clean Code",
            author: "Robert C. Martin",
            isbn: "978-0132350884",
            category: "technology",
            copies: 2,
            available: 2,
            description: "A handbook of agile software craftsmanship."
        },
        {
            id: 5,
            title: "Sapiens",
            author: "Yuval Noah Harari",
            isbn: "978-0062316097",
            category: "history",
            copies: 3,
            available: 3,
            description: "A brief history of humankind."
        }
    ];
    saveData();
}

if (members.length === 0) {
    members = [
        {
            id: 1,
            name: "John Doe",
            email: "john@example.com",
            phone: "555-0101",
            address: "123 Main St",
            booksBorrowed: 0
        },
        {
            id: 2,
            name: "Jane Smith",
            email: "jane@example.com",
            phone: "555-0102",
            address: "456 Oak Ave",
            booksBorrowed: 0
        }
    ];
    saveData();
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('libraryBooks', JSON.stringify(books));
    localStorage.setItem('libraryMembers', JSON.stringify(members));
    localStorage.setItem('libraryTransactions', JSON.stringify(transactions));
}

// Navigation
const navButtons = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section');
const pageTitle = document.querySelector('.page-title');
const menuToggle = document.getElementById('menu-toggle');
const sidebar = document.querySelector('.sidebar');

navButtons.forEach(button => {
    button.addEventListener('click', () => {
        const sectionId = button.dataset.section;
        
        navButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        sections.forEach(section => {
            section.classList.remove('active');
            if (section.id === sectionId) {
                section.classList.add('active');
            }
        });

        // Update page title
        const sectionNames = {
            'dashboard': 'Dashboard',
            'books': 'Book Catalog',
            'add-book': 'Add New Book',
            'members': 'Library Members',
            'transactions': 'Transactions'
        };
        pageTitle.textContent = sectionNames[sectionId] || 'Dashboard';

        // Refresh data when switching sections
        if (sectionId === 'dashboard') {
            updateDashboard();
        } else if (sectionId === 'books') {
            renderBooks();
        } else if (sectionId === 'members') {
            renderMembers();
        } else if (sectionId === 'transactions') {
            updateTransactionSelects();
            renderTransactions();
        }

        // Close sidebar on mobile after navigation
        if (window.innerWidth <= 1024) {
            sidebar.classList.remove('open');
        }
    });
});

// Mobile sidebar toggle
menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
});

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 1024 && 
        !sidebar.contains(e.target) && 
        !menuToggle.contains(e.target)) {
        sidebar.classList.remove('open');
    }
});

// Dashboard
function updateDashboard() {
    const totalBooks = books.reduce((sum, book) => sum + book.copies, 0);
    const availableBooks = books.reduce((sum, book) => sum + book.available, 0);
    const borrowedBooks = totalBooks - availableBooks;
    
    document.getElementById('total-books').textContent = totalBooks;
    document.getElementById('available-books').textContent = availableBooks;
    document.getElementById('borrowed-books').textContent = borrowedBooks;
    document.getElementById('total-members').textContent = members.length;
    
    renderRecentActivity();
}

function renderRecentActivity() {
    const recentActivityList = document.getElementById('recent-activity-list');
    const recentTransactions = transactions.slice(-5).reverse();
    
    if (recentTransactions.length === 0) {
        recentActivityList.innerHTML = '<p class="empty-state">No recent activity</p>';
        return;
    }
    
    recentActivityList.innerHTML = recentTransactions.map(transaction => {
        const member = members.find(m => m.id === transaction.memberId);
        const book = books.find(b => b.id === transaction.bookId);
        const memberName = member ? member.name : 'Unknown';
        const bookTitle = book ? book.title : 'Unknown';
        const type = transaction.type === 'borrow' ? 'borrowed' : 'returned';
        
        return `
            <div class="activity-item">
                <p><strong>${memberName}</strong> ${type} <strong>${bookTitle}</strong></p>
                <p class="timestamp">${new Date(transaction.date).toLocaleString()}</p>
            </div>
        `;
    }).join('');
}

// Books
function renderBooks() {
    const booksGrid = document.getElementById('books-grid');
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const categoryFilter = document.getElementById('category-filter').value;
    const statusFilter = document.getElementById('status-filter').value;
    
    let filteredBooks = books.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(searchTerm) ||
                             book.author.toLowerCase().includes(searchTerm) ||
                             book.isbn.toLowerCase().includes(searchTerm);
        const matchesCategory = categoryFilter === 'all' || book.category === categoryFilter;
        const matchesStatus = statusFilter === 'all' ||
                            (statusFilter === 'available' && book.available > 0) ||
                            (statusFilter === 'borrowed' && book.available < book.copies);
        
        return matchesSearch && matchesCategory && matchesStatus;
    });
    
    if (filteredBooks.length === 0) {
        booksGrid.innerHTML = '<div class="empty-state"><h3>No books found</h3><p>Try adjusting your search or filters</p></div>';
        return;
    }
    
    booksGrid.innerHTML = filteredBooks.map(book => {
        const statusClass = book.available > 0 ? 'available' : 'borrowed';
        const statusText = book.available > 0 ? 'Available' : 'Borrowed';
        
        return `
            <div class="book-card">
                <h4>${book.title}</h4>
                <p class="author">by ${book.author}</p>
                <p class="isbn">ISBN: ${book.isbn}</p>
                <span class="category">${book.category}</span>
                <span class="status ${statusClass}">${statusText}</span>
                <p class="copies">${book.available} / ${book.copies} copies available</p>
                <p class="description">${book.description || 'No description available'}</p>
                <div class="actions">
                    <button class="btn btn-secondary" onclick="editBook(${book.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteBook(${book.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Search and Filter
document.getElementById('search-input').addEventListener('input', renderBooks);
document.getElementById('category-filter').addEventListener('change', renderBooks);
document.getElementById('status-filter').addEventListener('change', renderBooks);

// Add Book
document.getElementById('add-book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newBook = {
        id: Date.now(),
        title: document.getElementById('book-title').value,
        author: document.getElementById('book-author').value,
        isbn: document.getElementById('book-isbn').value,
        category: document.getElementById('book-category').value,
        copies: parseInt(document.getElementById('book-copies').value),
        available: parseInt(document.getElementById('book-copies').value),
        description: document.getElementById('book-description').value
    };
    
    books.push(newBook);
    saveData();
    
    // Reset form
    e.target.reset();
    
    // Show success message
    alert('Book added successfully!');
    
    // Navigate to books section
    document.querySelector('[data-section="books"]').click();
});

// Edit Book
function editBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    document.getElementById('edit-book-id').value = book.id;
    document.getElementById('edit-book-title').value = book.title;
    document.getElementById('edit-book-author').value = book.author;
    document.getElementById('edit-book-isbn').value = book.isbn;
    document.getElementById('edit-book-category').value = book.category;
    document.getElementById('edit-book-copies').value = book.copies;
    document.getElementById('edit-book-description').value = book.description || '';
    
    document.getElementById('edit-book-modal').classList.add('show');
}

document.getElementById('edit-book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const bookId = parseInt(document.getElementById('edit-book-id').value);
    const bookIndex = books.findIndex(b => b.id === bookId);
    
    if (bookIndex === -1) return;
    
    const oldCopies = books[bookIndex].copies;
    const newCopies = parseInt(document.getElementById('edit-book-copies').value);
    const borrowed = oldCopies - books[bookIndex].available;
    
    books[bookIndex] = {
        ...books[bookIndex],
        title: document.getElementById('edit-book-title').value,
        author: document.getElementById('edit-book-author').value,
        isbn: document.getElementById('edit-book-isbn').value,
        category: document.getElementById('edit-book-category').value,
        copies: newCopies,
        available: newCopies - borrowed,
        description: document.getElementById('edit-book-description').value
    };
    
    saveData();
    
    document.getElementById('edit-book-modal').classList.remove('show');
    renderBooks();
    alert('Book updated successfully!');
});

// Delete Book
function deleteBook(bookId) {
    if (!confirm('Are you sure you want to delete this book?')) return;
    
    const book = books.find(b => b.id === bookId);
    if (book && book.available < book.copies) {
        alert('Cannot delete a book that has been borrowed.');
        return;
    }
    
    books = books.filter(b => b.id !== bookId);
    saveData();
    renderBooks();
    alert('Book deleted successfully!');
}

// Members
function renderMembers() {
    const membersGrid = document.getElementById('members-grid');
    
    if (members.length === 0) {
        membersGrid.innerHTML = '<div class="empty-state"><h3>No members found</h3><p>Add members to get started</p></div>';
        return;
    }
    
    membersGrid.innerHTML = members.map(member => `
        <div class="member-card">
            <h4>${member.name}</h4>
            <p class="email">${member.email}</p>
            <p class="phone">${member.phone || 'No phone'}</p>
            <p class="address">${member.address || 'No address'}</p>
            <p class="member-id">ID: ${member.id}</p>
            <p class="books-borrowed">Books Borrowed: ${member.booksBorrowed}</p>
            <div class="actions">
                <button class="btn btn-danger" onclick="deleteMember(${member.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Add Member Modal
document.getElementById('add-member-btn').addEventListener('click', () => {
    document.getElementById('member-modal').classList.add('show');
});

document.getElementById('add-member-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newMember = {
        id: Date.now(),
        name: document.getElementById('member-name').value,
        email: document.getElementById('member-email').value,
        phone: document.getElementById('member-phone').value,
        address: document.getElementById('member-address').value,
        booksBorrowed: 0
    };
    
    members.push(newMember);
    saveData();
    
    e.target.reset();
    document.getElementById('member-modal').classList.remove('show');
    
    renderMembers();
    alert('Member added successfully!');
});

// Delete Member
function deleteMember(memberId) {
    const member = members.find(m => m.id === memberId);
    if (!member) return;
    
    if (member.booksBorrowed > 0) {
        alert('Cannot delete a member who has borrowed books.');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this member?')) return;
    
    members = members.filter(m => m.id !== memberId);
    saveData();
    renderMembers();
    alert('Member deleted successfully!');
}

// Transactions
function updateTransactionSelects() {
    const memberSelect = document.getElementById('transaction-member');
    const bookSelect = document.getElementById('transaction-book');
    
    memberSelect.innerHTML = '<option value="">Select Member</option>' +
        members.map(member => `<option value="${member.id}">${member.name}</option>`).join('');
    
    bookSelect.innerHTML = '<option value="">Select Book</option>' +
        books.filter(book => book.available > 0).map(book => 
            `<option value="${book.id}">${book.title} (${book.available} available)</option>`
        ).join('');
}

function renderTransactions() {
    const transactionsHistory = document.getElementById('transactions-history');
    
    if (transactions.length === 0) {
        transactionsHistory.innerHTML = '<div class="empty-state"><h3>No transactions</h3><p>Borrow or return books to see transaction history</p></div>';
        return;
    }
    
    transactionsHistory.innerHTML = transactions.slice().reverse().map(transaction => {
        const member = members.find(m => m.id === transaction.memberId);
        const book = books.find(b => b.id === transaction.bookId);
        const memberName = member ? member.name : 'Unknown';
        const bookTitle = book ? book.title : 'Unknown';
        const typeClass = transaction.type;
        const typeText = transaction.type === 'borrow' ? 'Borrowed' : 'Returned';
        
        return `
            <div class="transaction-item ${typeClass}">
                <h4>${typeText}: ${bookTitle}</h4>
                <p>Member: ${memberName}</p>
                <p class="timestamp">${new Date(transaction.date).toLocaleString()}</p>
            </div>
        `;
    }).join('');
}

// Borrow Book
document.getElementById('borrow-btn').addEventListener('click', () => {
    const memberId = parseInt(document.getElementById('transaction-member').value);
    const bookId = parseInt(document.getElementById('transaction-book').value);
    
    if (!memberId || !bookId) {
        alert('Please select both a member and a book.');
        return;
    }
    
    const member = members.find(m => m.id === memberId);
    const book = books.find(b => b.id === bookId);
    
    if (!member || !book) {
        alert('Invalid member or book.');
        return;
    }
    
    if (book.available <= 0) {
        alert('This book is not available.');
        return;
    }
    
    // Update book availability
    book.available--;
    
    // Update member's borrowed count
    member.booksBorrowed++;
    
    // Add transaction
    transactions.push({
        id: Date.now(),
        memberId: memberId,
        bookId: bookId,
        type: 'borrow',
        date: new Date().toISOString()
    });
    
    saveData();
    updateTransactionSelects();
    renderTransactions();
    alert(`"${book.title}" has been borrowed by ${member.name}`);
});

// Return Book
document.getElementById('return-btn').addEventListener('click', () => {
    const memberId = parseInt(document.getElementById('transaction-member').value);
    
    if (!memberId) {
        alert('Please select a member.');
        return;
    }
    
    const member = members.find(m => m.id === memberId);
    
    if (!member || member.booksBorrowed === 0) {
        alert('This member has no borrowed books.');
        return;
    }
    
    // Find the most recent borrow transaction for this member
    const borrowTransaction = transactions.slice().reverse().find(t => 
        t.memberId === memberId && t.type === 'borrow'
    );
    
    if (!borrowTransaction) {
        alert('No borrow transaction found for this member.');
        return;
    }
    
    const book = books.find(b => b.id === borrowTransaction.bookId);
    
    if (!book) {
        alert('Book not found.');
        return;
    }
    
    // Update book availability
    book.available++;
    
    // Update member's borrowed count
    member.booksBorrowed--;
    
    // Add return transaction
    transactions.push({
        id: Date.now(),
        memberId: memberId,
        bookId: borrowTransaction.bookId,
        type: 'return',
        date: new Date().toISOString()
    });
    
    saveData();
    updateTransactionSelects();
    renderTransactions();
    alert(`"${book.title}" has been returned by ${member.name}`);
});

// Modal Close Buttons
document.querySelectorAll('.close, .close-modal').forEach(closeBtn => {
    closeBtn.addEventListener('click', () => {
        closeBtn.closest('.modal').classList.remove('show');
    });
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

// Initialize
updateDashboard();
renderBooks();
renderMembers();
updateTransactionSelects();
renderTransactions();
