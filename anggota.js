document.addEventListener('DOMContentLoaded', function() {
    // Common UI Elements
    const currentAdminSpan = document.getElementById('currentAdmin');
    const logoutBtn = document.getElementById('logoutBtn');
    const profileImg = document.querySelector('.profile-img');
    const dropdownContent = document.querySelector('.dropdown-content');
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    const appSidebar = document.querySelector('.app-sidebar');

    // Set current admin name
    setCurrentAdmin();

    // Setup common event listeners
    setupCommonEventListeners();

    // Page-specific functionality
    if (document.querySelector('.anggota-grid')) {
        // Data Anggota Page
        initializeDataAnggotaPage();
    } else if (document.getElementById('memberForm')) {
        // Form Anggota Page
        initializeFormAnggotaPage();
    } else if (document.querySelector('.detail-grid-layout')) {
        // Detail Anggota Page
        initializeDetailAnggotaPage();
    }

    // Common Functions ==============================================

    function setCurrentAdmin() {
        const currentAdmin = localStorage.getItem('currentAdmin') || 'Admin';
        if (currentAdminSpan) currentAdminSpan.textContent = currentAdmin;
    }

    function setupCommonEventListeners() {
        // Logout button
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }

        // Profile dropdown
        if (profileImg) {
            profileImg.addEventListener('click', toggleDropdown);
        }

        // Close dropdown when clicking outside
        window.addEventListener('click', closeDropdownOutside);

        // Sidebar toggle
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', toggleSidebar);
        }
    }

    function toggleDropdown() {
        dropdownContent.style.display = dropdownContent.style.display === 'block' ? 'none' : 'block';
    }

    function closeDropdownOutside(e) {
        if (!e.target.matches('.profile-img')) {
            dropdownContent.style.display = 'none';
        }
    }

    function toggleSidebar() {
        appSidebar.classList.toggle('collapsed');
        document.querySelector('.app-main').classList.toggle('expanded');
    }

    function handleLogout(e) {
        e.preventDefault();
        logout();
    }

    // Data Anggota Page Functions ===================================

    function initializeDataAnggotaPage() {
        const memberGrid = document.querySelector('.anggota-grid');
        const searchInput = document.getElementById('searchInput');
        const roleFilter = document.getElementById('roleFilter');

        // Initialize members data if none exists
        if (!localStorage.getItem('members')) {
            initializeDefaultMembers();
        }

        // Display all members initially
        displayAllMembers();

        // Setup event listeners
        if (searchInput) {
            searchInput.addEventListener('input', handleSearch);
        }

        if (roleFilter) {
            roleFilter.addEventListener('change', handleFilterChange);
        }

        function handleSearch() {
            const searchTerm = searchInput.value.toLowerCase();
            const members = getMembers();
            const role = roleFilter.value;
            
            const filteredMembers = members.filter(member =>
                (member.name.toLowerCase().includes(searchTerm) || 
                (member.memberId.toLowerCase().includes(searchTerm)) &&
                (role === '' || member.role === role)
            ));
            
            displayMembers(filteredMembers);
        }

        function handleFilterChange() {
            handleSearch();
        }

        function displayAllMembers() {
            const members = getMembers();
            displayMembers(members);
        }

        function displayMembers(members) {
            if (!memberGrid) return;

            if (members.length === 0) {
                showEmptyState();
            } else {
                renderMemberCards(members);
            }
        }

        function showEmptyState() {
            const role = roleFilter ? roleFilter.value : '';
            const searchTerm = searchInput ? searchInput.value : '';
            
            let message = 'Tidak ada anggota ditemukan';
            let subMessage = 'Tambahkan anggota baru';

            if (role && !searchTerm) {
                subMessage = `Coba filter berbeda atau ${subMessage}`;
            } else if (searchTerm) {
                subMessage = `Coba pencarian berbeda atau ${subMessage}`;
            }

            memberGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <h3>${message}</h3>
                    <p>${subMessage}</p>
                </div>
            `;
        }

        function renderMemberCards(members) {
            memberGrid.innerHTML = '';
            
            members.forEach(member => {
                const memberCard = document.createElement('div');
                memberCard.className = 'member-card';
                memberCard.innerHTML = `
                    <img src="${member.photo || getDefaultPhotoUrl()}" 
                         alt="Foto ${member.name}" 
                         class="member-photo"
                         onerror="this.src='${getDefaultPhotoUrl()}'">
                    <div class="member-info">
                        <h3 class="member-name">${member.name}</h3>
                        <p class="member-role">
                            <span class="status-badge ${getStatusClass(member.role)}">
                                ${member.role}
                            </span>
                        </p>
                        <p class="member-id">${member.memberId}</p>
                    </div>
                `;
                
                memberCard.addEventListener('click', () => {
                    window.location.href = `detail-anggota.html?id=${member.id}`;
                });
                
                memberGrid.appendChild(memberCard);
            });
        }
    }

    // Form Anggota Page Functions ===================================

    function initializeFormAnggotaPage() {
        const memberForm = document.getElementById('memberForm');
        const photoUpload = document.getElementById('photoUpload');
        const memberPhoto = document.getElementById('memberPhoto');

        // Check if we're editing an existing member
        const memberId = new URLSearchParams(window.location.search).get('id');
        const isEditMode = !!memberId;

        if (isEditMode) {
            // Load member data for editing
            loadMemberData(memberId);
            // Update form title
            document.querySelector('h1').textContent = 'Edit Anggota';
        }

        // Setup event listeners
        photoUpload.addEventListener('change', handlePhotoUpload);
        memberForm.addEventListener('submit', handleFormSubmit);

        function handlePhotoUpload(e) {
            const file = e.target.files[0];
            if (!file) return;

            // Validate file type
            if (!file.type.match('image.*')) {
                showNotification('Hanya file gambar yang diperbolehkan (JPEG, PNG)', 'error');
                return;
            }

            // Validate file size (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                showNotification('Ukuran gambar maksimal 2MB', 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = function(event) {
                memberPhoto.src = event.target.result;
                memberPhoto.dataset.uploadedPhoto = event.target.result;
            };
            reader.onerror = function() {
                showNotification('Gagal membaca file gambar', 'error');
            };
            reader.readAsDataURL(file);
        }

        function handleFormSubmit(e) {
            e.preventDefault();
            
            // Get form values
            const name = document.getElementById('memberName').value.trim();
            const memberIdValue = document.getElementById('memberId').value.trim();
            const email = document.getElementById('memberEmail').value.trim();
            const role = document.getElementById('memberRole').value;
            const department = document.getElementById('memberDepartment').value.trim();
            const phone = document.getElementById('memberPhone').value.trim();
            const address = document.getElementById('memberAddress').value.trim();
            
            // Basic validation
            if (!name || !memberIdValue || !email || !role || !department) {
                showNotification('Harap isi semua field yang wajib diisi', 'error');
                return;
            }

            // Get or generate ID
            const id = isEditMode ? memberId : generateId();
            
            // Determine which photo to use
            let photo;
            if (memberPhoto.dataset.uploadedPhoto) {
                photo = memberPhoto.dataset.uploadedPhoto;
            } else if (isEditMode) {
                const members = getMembers();
                const existingMember = members.find(m => m.id === memberId);
                photo = existingMember?.photo || getDefaultPhotoUrl();
            } else {
                photo = getDefaultPhotoUrl();
            }

            // Create member object
            const member = {
                id,
                name,
                memberId: memberIdValue,
                email,
                role,
                department,
                phone: phone || null,
                address: address || null,
                photo,
                joinDate: isEditMode ? 
                    (getMembers().find(m => m.id === memberId)?.joinDate || new Date().toISOString()) : 
                    new Date().toISOString()
            };

            // Save member data
            saveMember(member, isEditMode);
        }

        function loadMemberData(memberId) {
            const members = getMembers();
            const member = members.find(m => m.id === memberId);
            
            if (member) {
                // Populate form fields
                document.getElementById('memberName').value = member.name;
                document.getElementById('memberId').value = member.memberId;
                document.getElementById('memberEmail').value = member.email;
                document.getElementById('memberRole').value = member.role;
                document.getElementById('memberDepartment').value = member.department;
                document.getElementById('memberPhone').value = member.phone || '';
                document.getElementById('memberAddress').value = member.address || '';
                
                // Set photo
                memberPhoto.src = member.photo || getDefaultPhotoUrl();
            } else {
                // Member not found, redirect to list
                window.location.href = 'data-anggota.html';
            }
        }
    }

    // Detail Anggota Page Functions =================================

    function initializeDetailAnggotaPage() {
        const memberId = new URLSearchParams(window.location.search).get('id');
        const deleteBtn = document.querySelector('.btn-danger');

        if (memberId) {
            loadMemberDetails(memberId);

            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => handleDeleteMember(memberId));
            }
        } else {
            window.location.href = 'data-anggota.html';
        }

        function loadMemberDetails(memberId) {
            const members = getMembers();
            const member = members.find(m => m.id === memberId);
            const photoElement = document.querySelector('.image-preview img');
            const infoContainer = document.querySelector('.col-70');
            
            if (member && infoContainer) {
                // Set photo
                if (photoElement) {
                    photoElement.src = member.photo || getDefaultPhotoUrl();
                    photoElement.onerror = function() {
                        this.src = getDefaultPhotoUrl();
                    };
                }
                
                // Populate member info
                infoContainer.innerHTML = `
                    <div class="info-grid">
                        <div class="info-row">
                            <span class="info-label">Nama Lengkap</span>
                            <span class="info-value">${member.name}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Role</span>
                            <span class="info-value"><span class="status-badge ${getStatusClass(member.role)}">${member.role}</span></span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">NIM/NIP</span>
                            <span class="info-value">${member.memberId}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Email</span>
                            <span class="info-value">${member.email}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Jurusan/Departemen</span>
                            <span class="info-value">${member.department}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">No. Telepon</span>
                            <span class="info-value">${member.phone || '-'}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Alamat</span>
                            <span class="info-value">${member.address || '-'}</span>
                        </div>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="window.location.href='data-anggota.html'">
                            <i class="fas fa-arrow-left"></i> Kembali
                        </button>
                        <button type="button" class="btn btn-primary" onclick="window.location.href='form-anggota.html?id=${member.id}'">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button type="button" class="btn btn-danger" id="deleteMemberBtn">
                            <i class="fas fa-trash"></i> Hapus
                        </button>
                    </div>
                `;

                // Re-attach delete event listener
                document.getElementById('deleteMemberBtn').addEventListener('click', () => handleDeleteMember(memberId));
            } else {
                window.location.href = 'data-anggota.html';
            }
        }

        function handleDeleteMember(memberId) {
            if (confirm('Apakah Anda yakin ingin menghapus anggota ini?')) {
                const members = getMembers();
                const updatedMembers = members.filter(m => m.id !== memberId);
                localStorage.setItem('members', JSON.stringify(updatedMembers));
                showNotification('Anggota berhasil dihapus!', 'success');
                setTimeout(() => {
                    window.location.href = 'data-anggota.html';
                }, 1500);
            }
        }
    }

    // Shared Member Functions =======================================

    function initializeDefaultMembers() {
        const defaultMembers = [
            createMember(
                'Rani Putri',
                '2102112345',
                'rani.putri@polinef.ac.id',
                'Mahasiswa',
                'Teknik Informatika',
                '081234567890',
                'Jl. Pendidikan No. 123, Kota'
            ),
            createMember(
                'Budi Santoso',
                '1980112345',
                'budi.santoso@polinef.ac.id',
                'Dosen',
                'Teknik Informatika',
                '082134567890',
                'Jl. Akademik No. 45, Kota'
            )
        ];
        localStorage.setItem('members', JSON.stringify(defaultMembers));
    }

    function createMember(name, memberId, email, role, department, phone, address) {
        return {
            id: generateId(),
            name,
            memberId,
            email,
            role,
            department,
            phone,
            address,
            photo: getDefaultPhotoUrl(),
            joinDate: new Date().toISOString()
        };
    }

    function getMembers() {
        return JSON.parse(localStorage.getItem('members')) || [];
    }

    function saveMember(member, isEditMode = false) {
        let members = getMembers();
        
        if (isEditMode) {
            // Update existing member
            const index = members.findIndex(m => m.id === member.id);
            if (index !== -1) {
                members[index] = member;
            }
        } else {
            // Add new member
            members.push(member);
        }

        localStorage.setItem('members', JSON.stringify(members));
        showNotification(`Anggota ${isEditMode ? 'diperbarui' : 'ditambahkan'} berhasil!`, 'success');
        
        // Redirect after delay
        setTimeout(() => {
            window.location.href = 'data-anggota.html';
        }, 1500);
    }

    // Utility Functions =============================================

    function generateId() {
        return 'member-' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    }

    function getDefaultPhotoUrl() {
        return 'images/default-user.jpg';
    }

    function getStatusClass(role) {
        const statusMap = {
            'Mahasiswa': 'status-active',
            'Dosen': 'status-returned',
            'Staff': 'status-overdue'
        };
        return statusMap[role] || 'status-overdue';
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
            setTimeout(() => notification.remove(), 500);
        }, 3000);
    }

    function logout() {
        localStorage.removeItem('currentAdmin');
        localStorage.removeItem('isLoggedIn');
        window.location.href = 'login.html';
    }
});