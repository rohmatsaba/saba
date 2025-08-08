document.addEventListener('DOMContentLoaded', () => {
    // Inisialisasi admin jika belum ada
    if (!localStorage.getItem('admins')) {
        const defaultAdmins = [
            {
                id: 'admin-1',
                name: 'Administrator',
                username: 'admin',
                email: 'admin@polinef.ac.id',
                password: 'admin123',
                photo: 'images/default-user.jpg',
                lastLogin: new Date().toISOString()
            },
            {
                id: 'admin-2',
                name: 'Syavina',
                username: 'syavina',
                email: 'syavina@polinef.ac.id',
                password: 'syavina123',
                photo: 'images/default-user.jpg',
                lastLogin: null
            }
        ];
        localStorage.setItem('admins', JSON.stringify(defaultAdmins));
    }

    const path = window.location.pathname;

    // ==========================
    // PAGE: data-admin.html
    // ==========================
    if (path.includes('data-admin.html')) {
        const searchInput = document.getElementById('searchAdmin');
        const tableBody = document.getElementById('adminTableBody');

        renderAdminTable();

        searchInput?.addEventListener('input', () => {
            renderAdminTable(searchInput.value);
        });

        function renderAdminTable(keyword = '') {
            const admins = getAdmins().filter(admin =>
                admin.name.toLowerCase().includes(keyword.toLowerCase()) ||
                admin.username.toLowerCase().includes(keyword.toLowerCase())
            );

            if (admins.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Tidak ada data admin.</td></tr>';
                return;
            }

            tableBody.innerHTML = admins.map((admin, i) => `
                <tr>
                    <td>${i + 1}</td>
                    <td><img src="${admin.photo}" alt="Foto" style="width: 40px; border-radius: 50%;"></td>
                    <td>${admin.name}</td>
                    <td>${admin.username}</td>
                    <td><span class="status-badge status-active">Aktif</span></td>
                    <td>${admin.lastLogin ? new Date(admin.lastLogin).toLocaleString('id-ID') : 'Belum login'}</td>
                    <td>
                        <a href="detail-admin.html?id=${admin.id}" class="btn btn-sm btn-info">Detail</a>
                        <button onclick="deleteAdmin('${admin.id}')" class="btn btn-sm btn-danger">Hapus</button>
                    </td>
                </tr>
            `).join('');
        }
    }

    // ==========================
    // PAGE: form-admin.html
    // ==========================
    if (path.includes('form-admin.html')) {
        const form = document.getElementById('adminForm');
        form?.addEventListener('submit', function (e) {
            e.preventDefault();

            const name = document.getElementById('name').value.trim();
            const username = document.getElementById('username').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const photo = document.getElementById('photoPreview').src;

            if (password !== confirmPassword) {
                alert('Konfirmasi password tidak cocok!');
                return;
            }

            const admins = getAdmins();
            if (admins.find(a => a.username === username)) {
                alert('Username sudah digunakan!');
                return;
            }

            const newAdmin = {
                id: 'admin-' + Date.now(),
                name,
                username,
                email,
                password,
                photo: photo.includes('default-user.jpg') ? 'images/default-user.jpg' : photo,
                lastLogin: null
            };

            admins.push(newAdmin);
            localStorage.setItem('admins', JSON.stringify(admins));
            alert('Admin berhasil ditambahkan.');
            window.location.href = 'data-admin.html';
        });
    }

    // ==========================
    // PAGE: edit-admin.html
    // ==========================
    if (path.includes('edit-admin.html')) {
        const id = new URLSearchParams(location.search).get('id');
        const form = document.getElementById('adminForm');
        const admins = getAdmins();
        const admin = admins.find(a => a.id === id);

        if (!admin) {
            alert('Admin tidak ditemukan!');
            location.href = 'data-admin.html';
            return;
        }

        document.getElementById('name').value = admin.name;
        document.getElementById('username').value = admin.username;
        document.getElementById('previewImage').src = admin.photo;
        document.getElementById('adminId').value = admin.id;

        form?.addEventListener('submit', function (e) {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const photo = document.getElementById('previewImage').src;

            if (password && password !== confirmPassword) {
                alert('Konfirmasi password tidak cocok!');
                return;
            }

            admin.name = name;
            admin.username = username;
            admin.photo = photo.includes('default-user.jpg') ? 'images/default-user.jpg' : photo;
            if (password) admin.password = password;

            localStorage.setItem('admins', JSON.stringify(admins));
            alert('Perubahan berhasil disimpan!');
            window.location.href = 'data-admin.html';
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            window.location.href = 'data-admin.html';
        });

        document.getElementById('profileImage')?.addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (!file || !file.type.startsWith('image/')) return;
            const reader = new FileReader();
            reader.onload = function (event) {
                document.getElementById('previewImage').src = event.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // Delete handler (shared)
    window.deleteAdmin = function (id) {
        if (!confirm('Yakin ingin menghapus admin ini?')) return;
        let admins = getAdmins().filter(a => a.id !== id);
        localStorage.setItem('admins', JSON.stringify(admins));
        alert('Admin berhasil dihapus.');
        window.location.reload();
    };

    // Helper
    function getAdmins() {
        return JSON.parse(localStorage.getItem('admins')) || [];
    }
});
