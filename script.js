document.addEventListener('DOMContentLoaded', () => {
    const listElement = document.getElementById('meeting-list');
    const totalMeetings = 8;
    
    // Daftar 6 Materi yang Kini Menjadi Tugas Wajib di Setiap Pertemuan (Sub-Materi)
    const subMateriTasks = [
        "Algoritma dan Pemrograman",
        "Sistem Operasi",
        "Pengantar Sistem Informasi",
        "Matematika Dasar",
        "Pendidikan Kewarganegaraan",
        "Pengetahuan Agama Islam" 
        // "Tugas Diskusi" telah dihilangkan
    ];
    
    // Penambahan Tugas Spesifik di Pertemuan 3, 5, dan 6
    const getAdditionalTask = (meetingNumber) => {
        if (meetingNumber === 3) {
            return "Tugas Tambahan (Sesi 3)";
        } else if (meetingNumber === 5) {
            return "Tugas Tambahan (Sesi 5)";
        } else if (meetingNumber === 6) {
            return "Tugas Tambahan (Sesi 7)";
        }
        return null; // Tidak ada tugas tambahan
    };

    // Fungsi untuk membuat daftar sub-materi (termasuk 6 wajib + 1 tambahan jika ada)
    const createSubMateriList = (meetingNumber) => {
        // Ambil status 6 tugas wajib dari Local Storage
        let initialStatuses = JSON.parse(localStorage.getItem(`meeting_${meetingNumber}_sub_materi_status`)) || new Array(subMateriTasks.length).fill('false');
        
        let tasksHtml = '';
        
        // 1. Tambahkan 6 Tugas Wajib
        subMateriTasks.forEach((task, index) => {
            const isDone = initialStatuses[index] === 'true';
            const doneClass = isDone ? 'task-done' : '';
            const checkedAttr = isDone ? 'checked' : '';

            tasksHtml += `
                <li class="${doneClass}">
                    <label>
                        <input type="checkbox" class="sub-materi-checkbox" data-meeting-number="${meetingNumber}" data-task-index="${index}" ${checkedAttr}>
                        ${task}
                    </label>
                </li>
            `;
        });
        
        // 2. Tambahkan Tugas Spesifik Sesi 3, 5, atau 7 (jika ada)
        const additionalTask = getAdditionalTask(meetingNumber);
        if (additionalTask) {
            // Tugas Tambahan selalu berada di INDEX TERAKHIR array status di Local Storage (Index 6)
            const additionalIndex = subMateriTasks.length; 
            
            // Kita perlu memeriksa status tugas tambahan ini. Jika initialStatuses lebih pendek, anggap false.
            const additionalStatus = initialStatuses[additionalIndex] === 'true' && initialStatuses.length > additionalIndex;
            const doneClass = additionalStatus ? 'task-done additional-task' : 'additional-task';
            const checkedAttr = additionalStatus ? 'checked' : '';
            
            tasksHtml += `
                <li class="${doneClass}">
                    <label>
                        <input type="checkbox" class="sub-materi-checkbox" data-meeting-number="${meetingNumber}" data-task-index="${additionalIndex}" ${checkedAttr}>
                        **${additionalTask}**
                    </label>
                </li>
            `;
        }
        
        return `<ul class="sub-materi-list" data-meeting-number="${meetingNumber}">${tasksHtml}</ul>`;
    };

    // --- Inisialisasi Daftar Pertemuan ---
    for (let i = 1; i <= totalMeetings; i++) {
        const listItem = document.createElement('li');
        listItem.id = `meeting-${i}`;
        
        listItem.innerHTML = `
            <div class="meeting-header">
                <div class="meeting-info">
                    <strong>Pertemuan Ke-${i}</strong>
                    <span class="current-materi">${getAdditionalTask(i) ? 'Diskusi + Tugas' : 'Diskusi'}</span>
                </div>
                <span class="status-icon" data-meeting-number="${i}">❌</span>
            </div>
            ${createSubMateriList(i)}
        `;
        listElement.appendChild(listItem);
    }
    
    // --- FUNGSI UTAMA ---
    
    // 1. Muat status dari Local Storage
    const loadStatus = () => {
        for (let i = 1; i <= totalMeetings; i++) {
            const isDone = localStorage.getItem(`meeting_${i}_done`) === 'true';
            const listItem = document.getElementById(`meeting-${i}`);
            const iconElement = listItem.querySelector('.status-icon');

            // Update Status Selesai/Belum (Header)
            if (isDone) {
                listItem.classList.add('meeting-done');
                iconElement.textContent = '✅';
            } else {
                listItem.classList.remove('meeting-done');
                iconElement.textContent = '❌';
            }
        }
    };

    // 2. Event Listener untuk Mengubah Status Selesai (Header) dan Ekspansi
    listElement.addEventListener('click', (event) => {
        const iconElement = event.target.closest('.status-icon');
        const meetingHeader = event.target.closest('.meeting-header');

        // Klik pada Ikon Status di Header
        if (iconElement) {
            const meetingNumber = iconElement.dataset.meetingNumber;
            const listItem = document.getElementById(`meeting-${meetingNumber}`);
            
            const isDone = listItem.classList.toggle('meeting-done');
            
            if (isDone) {
                iconElement.textContent = '✅';
                localStorage.setItem(`meeting_${meetingNumber}_done`, 'true');
            } else {
                iconElement.textContent = '❌';
                localStorage.setItem(`meeting_${meetingNumber}_done`, 'false');
            }
        }
        
        // Klik pada Header (untuk expand/collapse sub-materi)
        if (meetingHeader) {
            const listItem = meetingHeader.closest('li');
            listItem.classList.toggle('meeting-expanded');
        }
    });

    // 3. Event Listener untuk Mengubah Status Sub-Materi (Checkbox)
    listElement.addEventListener('change', (event) => {
        const checkboxElement = event.target.closest('.sub-materi-checkbox');
        
        if (checkboxElement) {
            const meetingNumber = checkboxElement.dataset.meetingNumber;
            const taskIndex = parseInt(checkboxElement.dataset.taskIndex);
            const isChecked = checkboxElement.checked;
            const listItem = checkboxElement.closest('li');
            
            listItem.classList.toggle('task-done', isChecked);
            
            // Tentukan ukuran array status yang benar (6 atau 7)
            const requiredSize = subMateriTasks.length + (getAdditionalTask(parseInt(meetingNumber)) ? 1 : 0);
            
            // Ambil dan Perbarui Array Status
            let subMateriStatuses = JSON.parse(localStorage.getItem(`meeting_${meetingNumber}_sub_materi_status`)) || new Array(requiredSize).fill('false');
            
            // Pastikan array memiliki ukuran yang benar sebelum memperbarui
            if (subMateriStatuses.length < requiredSize) {
                 subMateriStatuses.length = requiredSize;
                 subMateriStatuses.fill('false', subMateriStatuses.length);
            }

            subMateriStatuses[taskIndex] = isChecked ? 'true' : 'false';
            
            // Simpan kembali ke Local Storage
            localStorage.setItem(`meeting_${meetingNumber}_sub_materi_status`, JSON.stringify(subMateriStatuses));
        }
    });

    // Muat status saat halaman pertama kali dimuat
    loadStatus();
});