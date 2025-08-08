document.addEventListener('DOMContentLoaded', function() {
    // Initialize default data
    initializeDefaultData();

    // Main functionality
    if (document.querySelector('.data-table')) {
        initializeDataPeminjamPage();
    } else if (document.getElementById('borrowForm')) {
        initializeFormPeminjamPage();
    } else if (document.querySelector('.detail-grid-layout')) {
        initializeDetailPeminjamanPage();
    }

    // Helper functions
    function formatDate(dateString) {
        if (!dateString) return '-';
        const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
        return new Date(dateString).toLocaleDateString('id-ID', options);
    }

    function getStatusClass(loan) {
        if (loan.status === 'returned') return 'status-returned';
        if (isOverdue(loan)) return 'status-overdue';
        return 'status-active';
    }

    function getStatusText(loan) {
        if (loan.status === 'returned') return 'Dikembalikan';
        if (isOverdue(loan)) return 'Terlambat';
        return 'Aktif';
    }

    function isOverdue(loan) {
        if (loan.status === 'returned') return false;
        const today = new Date();
        const returnDate = new Date(loan.returnDate);
        return returnDate < today;
    }

    function calculateFine(loan) {
        // If fine was already paid and recorded
        if (loan.finePaid) {
            return {
                amount: loan.finePaid,
                text: `Rp ${loan.finePaid.toLocaleString('id-ID')}`,
                status: 'paid'
            };
        }

        // For returned books that were late
        if (loan.status === 'returned' && loan.returnedDate) {
            const returnDate = new Date(loan.returnDate);
            const returnedDate = new Date(loan.returnedDate);
            if (returnedDate > returnDate) {
                const diffDays = Math.ceil((returnedDate - returnDate) / (1000 * 60 * 60 * 24));
                const settings = JSON.parse(localStorage.getItem('librarySettings')) || {};
                const finePerDay = settings.finePerDay || 5000;
                const amount = diffDays * finePerDay;
                return {
                    amount,
                    text: `Rp ${amount.toLocaleString('id-ID')}`,
                    status: 'unpaid'
                };
            }
            return {
                amount: 0,
                text: 'Rp 0',
                status: 'none'
            };
        }

        // For active overdue loans
        if (isOverdue(loan)) {
            const returnDate = new Date(loan.returnDate);
            const today = new Date();
            const diffDays = Math.ceil((today - returnDate) / (1000 * 60 * 60 * 24));
            const settings = JSON.parse(localStorage.getItem('librarySettings')) || {};
            const finePerDay = settings.finePerDay || 5000;
            const amount = diffDays * finePerDay;
            return {
                amount,
                text: `Rp ${amount.toLocaleString('id-ID')}`,
                status: 'unpaid'
            };
        }

        return {
            amount: 0,
            text: 'Rp 0',
            status: 'none'
        };
    }

    function initializeDefaultData() {
        if (!localStorage.getItem('members')) {
            localStorage.setItem('members', JSON.stringify([
                {
                    id: '1',
                    name: 'Rani Putri',
                    memberId: '2102112345',
                    role: 'Mahasiswa',
                    department: 'Teknik Informatika',
                    photo: 'images/default-user.jpg'
                },
                {
                    id: '2',
                    name: 'Budi Santoso',
                    memberId: '1980112345',
                    role: 'Dosen',
                    department: 'Teknik Informatika',
                    photo: 'images/default-user.jpg'
                }
            ]));
        }

        if (!localStorage.getItem('books')) {
            localStorage.setItem('books', JSON.stringify([
                {
                    id: '1',
                    title: 'Pemrograman Web Modern',
                    author: 'John Doe',
                    code: 'BUKU001',
                    stock: 5
                },
                {
                    id: '2',
                    title: 'Struktur Data',
                    author: 'Jane Smith',
                    code: 'BUKU002',
                    stock: 3
                }
            ]));
        }

        if (!localStorage.getItem('loans')) {
            localStorage.setItem('loans', JSON.stringify([
                {
                    id: 'loan1',
                    memberId: '1',
                    bookId: '1',
                    borrowDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    returnDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    returnedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    status: 'returned',
                    finePaid: 15000
                },
                {
                    id: 'loan2',
                    memberId: '2',
                    bookId: '2',
                    borrowDate: new Date().toISOString().split('T')[0],
                    returnDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    status: 'active'
                }
            ]));
        }

        if (!localStorage.getItem('librarySettings')) {
            localStorage.setItem('librarySettings', JSON.stringify({
                finePerDay: 5000,
                studentLoanPeriod: 7,
                lecturerLoanPeriod: 14
            }));
        }
    }

    function initializeDataPeminjamPage() {
        const loansTable = document.querySelector('.data-table tbody');
        const searchInput = document.querySelector('.search-bar input');

        function displayLoans(loans = []) {
            loansTable.innerHTML = '';

            if (loans.length === 0) {
                loans = JSON.parse(localStorage.getItem('loans')) || [];
            }

            if (loans.length === 0) {
                loansTable.innerHTML = `
                    <tr>
                        <td colspan="6" class="empty-table">
                            <i class="fas fa-clipboard-list"></i>
                            <p>Tidak ada data peminjaman</p>
                        </td>
                    </tr>
                `;
                return;
            }

            loans.forEach(loan => {
                const member = getMemberById(loan.memberId);
                const book = getBookById(loan.bookId);

                if (!member || !book) return;

                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${member.name}</td>
                    <td>${book.title}</td>
                    <td>${formatDate(loan.borrowDate)}</td>
                    <td>${formatDate(loan.returnDate)}</td>
                    <td><span class="status-badge ${getStatusClass(loan)}">${getStatusText(loan)}</span></td>
                    <td class="table-actions">
                        <button class="btn btn-primary" onclick="window.location.href='detail-peminjaman.html?id=${loan.id}'">
                            <i class="fas fa-eye"></i> Detail
                        </button>
                    </td>
                `;
                loansTable.appendChild(row);
            });
        }

        if (searchInput) {
            searchInput.addEventListener('input', function() {
                const term = this.value.toLowerCase();
                const loans = JSON.parse(localStorage.getItem('loans')) || [];
                const filteredLoans = loans.filter(loan => {
                    const member = getMemberById(loan.memberId);
                    const book = getBookById(loan.bookId);
                    return member?.name.toLowerCase().includes(term) || 
                           book?.title.toLowerCase().includes(term);
                });
                displayLoans(filteredLoans);
            });
        }

        displayLoans();
    }

    function initializeFormPeminjamPage() {
        const form = document.getElementById('borrowForm');
        const memberSelect = document.getElementById('memberSelect');
        const bookSelect = document.getElementById('bookSelect');
        const borrowDate = document.getElementById('borrowDate');
        const returnDate = document.getElementById('returnDate');

        // Set default dates
        const today = new Date().toISOString().split('T')[0];
        borrowDate.value = today;
        
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        returnDate.value = nextWeek.toISOString().split('T')[0];

        // Populate dropdowns
        const members = JSON.parse(localStorage.getItem('members')) || [];
        const books = JSON.parse(localStorage.getItem('books')).filter(b => b.stock > 0) || [];

        members.forEach(member => {
            const option = document.createElement('option');
            option.value = member.id;
            option.textContent = `${member.name} (${member.role})`;
            memberSelect.appendChild(option);
        });

        books.forEach(book => {
            const option = document.createElement('option');
            option.value = book.id;
            option.textContent = `${book.title} - ${book.author} (Tersedia: ${book.stock})`;
            bookSelect.appendChild(option);
        });

        // Handle role-based return date
        memberSelect.addEventListener('change', function() {
            const member = getMemberById(this.value);
            if (!member) return;

            const settings = JSON.parse(localStorage.getItem('librarySettings')) || {};
            const loanPeriod = member.role === 'Dosen' ? settings.lecturerLoanPeriod : settings.studentLoanPeriod;
            
            const newReturnDate = new Date(borrowDate.value);
            newReturnDate.setDate(newReturnDate.getDate() + loanPeriod);
            returnDate.value = newReturnDate.toISOString().split('T')[0];
        });

        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const bookId = bookSelect.value;
            const book = getBookById(bookId);
            
            if (book.stock <= 0) {
                showNotification('Buku tidak tersedia!', 'error');
                return;
            }

            const loan = {
                id: 'loan-' + Date.now(),
                memberId: memberSelect.value,
                bookId: bookId,
                borrowDate: borrowDate.value,
                returnDate: returnDate.value,
                status: 'active',
                notes: document.getElementById('notes').value
            };

            // Update book stock
            book.stock -= 1;
            updateBook(book);

            const loans = JSON.parse(localStorage.getItem('loans')) || [];
            loans.push(loan);
            localStorage.setItem('loans', JSON.stringify(loans));
            
            showNotification('Peminjaman berhasil disimpan!', 'success');
            setTimeout(() => window.location.href = 'data-peminjam.html', 1500);
        });
    }

    function initializeDetailPeminjamanPage() {
        const loanId = new URLSearchParams(window.location.search).get('id');
        if (!loanId) {
            window.location.href = 'data-peminjam.html';
            return;
        }

        const loan = getLoanById(loanId);
        if (!loan) {
            window.location.href = 'data-peminjam.html';
            return;
        }

        const member = getMemberById(loan.memberId);
        const book = getBookById(loan.bookId);
        const fineInfo = calculateFine(loan);

        // Display loan details
        document.querySelector('.image-preview img').src = member.photo || 'images/default-user.jpg';
        
        const content = `
            <div class="detail-section">
                <h3>Detail Peminjam</h3>
                <div class="info-grid">
                    <div class="info-row">
                        <span class="info-label">Nama Anggota</span>
                        <span class="info-value">${member.name}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">${member.role === 'Dosen' ? 'NIP' : 'NIM'}</span>
                        <span class="info-value">${member.memberId}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Jurusan</span>
                        <span class="info-value">${member.department}</span>
                    </div>
                </div>
            </div>

            <div class="detail-section">
                <h3>Detail Buku</h3>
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
                        <span class="info-label">Kode Buku</span>
                        <span class="info-value">${book.code || '-'}</span>
                    </div>
                </div>
            </div>

            <div class="detail-section">
                <h3>Detail Peminjaman</h3>
                <div class="info-grid">
                    <div class="info-row">
                        <span class="info-label">Tanggal Pinjam</span>
                        <span class="info-value">${formatDate(loan.borrowDate)}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Tanggal Kembali</span>
                        <span class="info-value">${formatDate(loan.returnDate)}</span>
                    </div>
                    ${loan.returnedDate ? `
                    <div class="info-row">
                        <span class="info-label">Tanggal Dikembalikan</span>
                        <span class="info-value">${formatDate(loan.returnedDate)}</span>
                    </div>
                    ` : ''}
                    <div class="info-row">
                        <span class="info-label">Status</span>
                        <span class="info-value"><span class="status-badge ${getStatusClass(loan)}">${getStatusText(loan)}</span></span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Denda</span>
                        <span class="info-value ${fineInfo.status === 'paid' ? 'fine-paid' : fineInfo.status === 'unpaid' ? 'fine-unpaid' : ''}">
                            ${fineInfo.text}
                            ${fineInfo.status === 'paid' ? '(sudah dibayar)' : fineInfo.status === 'unpaid' ? '(belum dibayar)' : ''}
                        </span>
                    </div>
                </div>
            </div>

            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="window.location.href='data-peminjam.html'">
                    <i class="fas fa-arrow-left"></i> Kembali
                </button>
                ${loan.status === 'active' ? `
                <button type="button" class="btn btn-primary" id="extendBtn">
                    <i class="fas fa-calendar-plus"></i> Perpanjang
                </button>
                <button type="button" class="btn btn-danger" id="completeBtn">
                    <i class="fas fa-check-circle"></i> Selesai
                </button>
                ` : ''}
            </div>
        `;

        document.querySelector('.col-70').innerHTML = content;

        // Handle extend button
        if (loan.status === 'active') {
            document.getElementById('extendBtn').addEventListener('click', function() {
                const settings = JSON.parse(localStorage.getItem('librarySettings')) || {};
                const member = getMemberById(loan.memberId);
                const loanPeriod = member.role === 'Dosen' ? settings.lecturerLoanPeriod : settings.studentLoanPeriod;
                
                const newReturnDate = new Date(loan.returnDate);
                newReturnDate.setDate(newReturnDate.getDate() + loanPeriod);
                loan.returnDate = newReturnDate.toISOString().split('T')[0];
                
                updateLoan(loan);
                showNotification('Peminjaman diperpanjang!', 'success');
                setTimeout(() => location.reload(), 1000);
            });

            document.getElementById('completeBtn').addEventListener('click', function() {
                const fineInfo = calculateFine(loan);
                let fineAmount = 0;
                
                if (fineInfo.status === 'unpaid') {
                    const payFine = confirm(`Ada denda ${fineInfo.text}. Apakah akan dibayar sekarang?`);
                    if (payFine) {
                        fineAmount = fineInfo.amount;
                    }
                }
                
                // Update book stock
                const book = getBookById(loan.bookId);
                book.stock += 1;
                updateBook(book);
                
                loan.status = 'returned';
                loan.returnedDate = new Date().toISOString().split('T')[0];
                if (fineAmount > 0) {
                    loan.finePaid = fineAmount;
                }
                
                updateLoan(loan);
                showNotification(`Peminjaman selesai${fineAmount > 0 ? ' dengan denda Rp ' + fineAmount.toLocaleString('id-ID') : ''}!`, 'success');
                setTimeout(() => window.location.href = 'data-peminjam.html', 1500);
            });
        }
    }

    // Data access functions
    function getMemberById(id) {
        const members = JSON.parse(localStorage.getItem('members')) || [];
        return members.find(m => m.id === id);
    }

    function getBookById(id) {
        const books = JSON.parse(localStorage.getItem('books')) || [];
        return books.find(b => b.id === id);
    }

    function updateBook(updatedBook) {
        const books = JSON.parse(localStorage.getItem('books')) || [];
        const index = books.findIndex(b => b.id === updatedBook.id);
        if (index !== -1) {
            books[index] = updatedBook;
            localStorage.setItem('books', JSON.stringify(books));
        }
    }

    function getLoanById(id) {
        const loans = JSON.parse(localStorage.getItem('loans')) || [];
        return loans.find(l => l.id === id);
    }

    function updateLoan(updatedLoan) {
        const loans = JSON.parse(localStorage.getItem('loans')) || [];
        const index = loans.findIndex(l => l.id === updatedLoan.id);
        if (index !== -1) {
            loans[index] = updatedLoan;
            localStorage.setItem('loans', JSON.stringify(loans));
        }
    }

    function showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            ${message}
        `;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
});
function logAktivitas(keterangan) {
    const aktivitas = JSON.parse(localStorage.getItem('aktivitas') || '[]');
    const newLog = {
        waktu: new Date().toISOString(),
        keterangan
    };
    aktivitas.unshift(newLog); // Tambah ke awal
    localStorage.setItem('aktivitas', JSON.stringify(aktivitas.slice(0, 50))); // simpan maksimal 50 aktivitas terakhir
}
