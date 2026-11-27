/**
 * KosCare Vanilla JS Utilities
 */

function togglePasswordVisibility(fieldId) {
    var field = document.getElementById(fieldId);
    if (!field) return;
    if (field.type === 'password') {
        field.type = 'text';
    } else {
        field.type = 'password';
    }
}

function previewImage(input, targetContainerId) {
    var container = document.getElementById(targetContainerId);
    if (!container) return;
    container.innerHTML = '';
    
    if (input.files && input.files[0]) {
        var reader = new FileReader();
        reader.onload = function(e) {
            var img = document.createElement('img');
            img.src = e.target.result;
            img.style.maxWidth = '180px';
            img.style.maxHeight = '140px';
            img.style.borderRadius = '8px';
            img.style.border = '1px solid #cbd5e1';
            img.style.marginTop = '8px';
            container.appendChild(img);
        };
        reader.readAsDataURL(input.files[0]);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    var toggleBtn = document.getElementById('sidebarToggle');
    var sidebar = document.getElementById('appSidebar');
    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
        });
    }
});
