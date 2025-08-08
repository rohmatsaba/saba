// buku.js - Book management functions
document.addEventListener('DOMContentLoaded', function() {
    // Initialize books array if none exists
    if (!localStorage.getItem('books')) {
        const defaultBooks = [
            {
                id: generateId(),
                title: 'Pemrograman Web Modern',
                author: 'John Doe',
                publisher: 'Penerbit Informatika',
                year: '2023',
                category: 'Pemrograman',
                isbn: '978-623-123-456-7',
                pages: '350',
                stock: '5',
                cover: 'images/default-book.jpg'
            },
            {
                id: generateId(),
                title: 'Struktur Data dan Algoritma',
                author: 'Jane Smith',
                publisher: 'Penerbit Komputasi',
                year: '2022',
                category: 'Ilmu Komputer',
                isbn: '978-623-456-789-0',
                pages: '420',
                stock: '3',
                cover: 'images/default-book.jpg'
            }
        ];
        localStorage.setItem('books', JSON.stringify(defaultBooks));
    }

    // Handle book form submission
    const bookForm = document.getElementById('bookForm');
    if (bookForm) {
        // Load book data if in edit mode
        const bookId = new URLSearchParams(window.location.search).get('id');
        if (bookId) {
            const books = JSON.parse(localStorage.getItem('books'));
            const bookToEdit = books.find(book => book.id === bookId);
            
            if (bookToEdit) {
                // Populate form with book data
                document.getElementById('bookTitle').value = bookToEdit.title;
                document.getElementById('bookAuthor').value = bookToEdit.author;
                document.getElementById('bookPublisher').value = bookToEdit.publisher;
                document.getElementById('bookYear').value = bookToEdit.year;
                document.getElementById('bookCategory').value = bookToEdit.category;
                document.getElementById('bookIsbn').value = bookToEdit.isbn || '';
                document.getElementById('bookPages').value = bookToEdit.pages || '';
                document.getElementById('bookStock').value = bookToEdit.stock;
                document.getElementById('coverImage').src = bookToEdit.cover;
                
                // Change form title
                document.querySelector('h1').textContent = 'Edit Buku';
            }
        }

        // Handle cover upload
        const coverUpload = document.getElementById('coverUpload');
        coverUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    document.getElementById('coverImage').src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });

        // Handle form submission
        bookForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const books = JSON.parse(localStorage.getItem('books'));
            const bookId = new URLSearchParams(window.location.search).get('id');
            
            const newBook = {
                id: bookId || generateId(),
                title: document.getElementById('bookTitle').value,
                author: document.getElementById('bookAuthor').value,
                publisher: document.getElementById('bookPublisher').value,
                year: document.getElementById('bookYear').value,
                category: document.getElementById('bookCategory').value,
                isbn: document.getElementById('bookIsbn').value,
                pages: document.getElementById('bookPages').value,
                stock: document.getElementById('bookStock').value,
                cover: document.getElementById('coverImage').src
            };

            if (bookId) {
                // Update existing book
                const index = books.findIndex(book => book.id === bookId);
                if (index !== -1) {
                    books[index] = newBook;
                }
            } else {
                // Add new book
                books.push(newBook);
            }

            localStorage.setItem('books', JSON.stringify(books));
            showNotification('Buku berhasil disimpan!', 'success');
            setTimeout(() => {
                window.location.href = 'data-buku.html';
            }, 1500);
        });
    }

    // Display books in data-buku.html
    const bookGrid = document.querySelector('.book-grid');
    if (bookGrid) {
        const books = JSON.parse(localStorage.getItem('books'));
        
        if (books.length === 0) {
            bookGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-book-open"></i>
                    <h3>Tidak ada buku tersedia</h3>
                    <p>Tambahkan buku baru untuk memulai</p>
                </div>
            `;
        } else {
            bookGrid.innerHTML = '';
            books.forEach(book => {
                const bookCard = document.createElement('div');
                bookCard.className = 'book-card';
                bookCard.innerHTML = `
                    <img src="${book.cover}" alt="Book Cover" class="book-cover">
                    <div class="book-info">
                        <h3 class="book-title">${book.title}</h3>
                        <p class="book-author">${book.author}</p>
                    </div>
                `;
                bookCard.addEventListener('click', () => {
                    window.location.href = `detail-buku.html?id=${book.id}`;
                });
                bookGrid.appendChild(bookCard);
            });
        }
    }

    // Display book details in detail-buku.html
    const bookId = new URLSearchParams(window.location.search).get('id');
    if (bookId) {
        const books = JSON.parse(localStorage.getItem('books'));
        const book = books.find(b => b.id === bookId);
        
        if (book) {
            document.querySelector('.image-preview img').src = book.cover;
            document.querySelector('.col-70').innerHTML = `
                <div class="info-grid">
                    <div class="info-row">
                        <span class="info-label">Judul Buku</span>
                        <span class="info-value">${book.title}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Penulis</span>
                        <span class="info-value">${book.author}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Penerbit</span>
                        <span class="info-value">${book.publisher}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Tahun Terbit</span>
                        <span class="info-value">${book.year}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Kategori</span>
                        <span class="info-value">${book.category}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">ISBN</span>
                        <span class="info-value">${book.isbn || '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Jumlah Halaman</span>
                        <span class="info-value">${book.pages || '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Stok Tersedia</span>
                        <span class="info-value">${book.stock}</span>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="window.location.href='data-buku.html'">
                        <i class="fas fa-arrow-left"></i> Kembali
                    </button>
                    <button type="button" class="btn btn-primary" onclick="window.location.href='form-buku.html?id=${book.id}'">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button type="button" class="btn btn-danger" id="deleteBookBtn">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                </div>
            `;

            // Handle delete button
            document.getElementById('deleteBookBtn').addEventListener('click', function() {
                if (confirm('Apakah Anda yakin ingin menghapus buku ini?')) {
                    const updatedBooks = books.filter(b => b.id !== bookId);
                    localStorage.setItem('books', JSON.stringify(updatedBooks));
                    showNotification('Buku berhasil dihapus!', 'success');
                    setTimeout(() => {
                        window.location.href = 'data-buku.html';
                    }, 1500);
                }
            });
        } else {
            window.location.href = 'data-buku.html';
        }
    }
});

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        ${message}
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}