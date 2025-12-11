// --- Global Variables and DOM Selectors ---
const form = document.getElementById('employee-form');
const employeeList = document.getElementById('employee-list');
const submitBtn = document.getElementById('submit-btn');
const searchInput = document.getElementById('search-input');
const exportBtn = document.getElementById('export-csv-btn');
const unitFilter = document.getElementById('unit-filter'); 

// --- Login/Setup Selectors ---
const setupContainer = document.getElementById('setup-container'); 
const setupForm = document.getElementById('setup-form');           
const loginContainer = document.getElementById('login-container');
const appContainer = document.getElementById('app-container');
const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');
const setupMessage = document.getElementById('setup-message');     
const logoutBtn = document.getElementById('logout-btn');

// --- LOCAL STORAGE KEYS ---
const ADMIN_KEY = 'adminCredentials'; 
const LOGGED_IN_KEY = 'isLoggedIn'; 

let employees = loadEmployees(); 
let currentFilteredData = employees; // Store the currently displayed data

// =========================================================
// A. LOCAL STORAGE & DATA PERSISTENCE
// =========================================================

function loadEmployees() {
    const employeesJSON = localStorage.getItem('employees');
    return employeesJSON ? JSON.parse(employeesJSON) : [];
}

function saveEmployees() {
    localStorage.setItem('employees', JSON.stringify(employees));
}

// =========================================================
// B. ADMIN SETUP & LOGIN
// =========================================================

function checkLoginState() {
    const isLoggedIn = localStorage.getItem(LOGGED_IN_KEY) === 'true';
    const credentialsExist = localStorage.getItem(ADMIN_KEY);

    if (!credentialsExist) {
        setupContainer.classList.remove('hidden');
        loginContainer.classList.add('hidden');
        appContainer.classList.add('hidden');
        return;
    }

    setupContainer.classList.add('hidden');
    if (isLoggedIn) {
        loginContainer.classList.add('hidden');
        appContainer.classList.remove('hidden');
        applyFilters(); 
    } else {
        loginContainer.classList.remove('hidden');
        appContainer.classList.add('hidden');
    }
}

function handleSetup(e) {
    e.preventDefault();
    
    const usernameInput = document.getElementById('setup-username').value.trim();
    const passwordInput = document.getElementById('setup-password').value.trim();

    if (usernameInput.length < 3 || passwordInput.length < 4) {
        setupMessage.textContent = 'Username must be at least 3 characters and Password at least 4.';
        return;
    }

    const credentials = { 
        username: usernameInput, 
        password: passwordInput 
    };

    localStorage.setItem(ADMIN_KEY, JSON.stringify(credentials));
    setupMessage.textContent = 'Account created successfully! Please log in.';
    setupMessage.style.color = 'green';
    
    setTimeout(checkLoginState, 1500);
}

function handleLogin(e) {
    e.preventDefault();
    
    const usernameInput = document.getElementById('username').value.trim();
    const passwordInput = document.getElementById('password').value.trim();
    
    const credentials = JSON.parse(localStorage.getItem(ADMIN_KEY));

    if (credentials && usernameInput === credentials.username && passwordInput === credentials.password) {
        localStorage.setItem(LOGGED_IN_KEY, 'true');
        loginMessage.textContent = '';
        checkLoginState();
    } else {
        loginMessage.textContent = 'Invalid username or password.';
        document.getElementById('password').value = ''; 
    }
}

function handleLogout() {
    localStorage.removeItem(LOGGED_IN_KEY); 
    checkLoginState(); 
}

setupForm.addEventListener('submit', handleSetup); 
loginForm.addEventListener('submit', handleLogin);
logoutBtn.addEventListener('click', handleLogout);


// =========================================================
// C. CRUD OPERATIONS
// =========================================================

function renderEmployees(filteredData) {
    employeeList.innerHTML = ''; 
    currentFilteredData = filteredData; 

    if (filteredData.length === 0) {
        const row = employeeList.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 8;
        cell.textContent = "No employees found matching the current filter criteria.";
        cell.style.textAlign = 'center';
        return;
    }

    filteredData.forEach(emp => {
        const row = employeeList.insertRow();
        row.insertCell().textContent = emp.staffId; 
        row.insertCell().textContent = emp.name;
        row.insertCell().textContent = emp.unit;        
        row.insertCell().textContent = emp.position;
        
        row.insertCell().textContent = emp.joinDate; 
        row.insertCell().textContent = emp.phone;    
        row.insertCell().textContent = emp.email;    
        
        const actionsCell = row.insertCell();

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        editButton.className = 'action-btn edit-btn';
        editButton.onclick = () => editEmployee(emp.id); 
        actionsCell.appendChild(editButton);

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.className = 'action-btn delete-btn';
        deleteButton.onclick = () => deleteEmployee(emp.id);
        actionsCell.appendChild(deleteButton);
    });
}

form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const id = document.getElementById('employee-id').value;
    const staffId = document.getElementById('staff-id').value.trim();
    const name = document.getElementById('name').value.trim();
    const unit = document.getElementById('unit').value; 
    const position = document.getElementById('position').value.trim();
    const joinDate = document.getElementById('join-date').value; 
    const phone = document.getElementById('phone').value.trim(); 
    const email = document.getElementById('email').value.trim(); 
    
    const isDuplicate = employees.some(emp => 
        emp.staffId === staffId && emp.id != id
    );

    if (isDuplicate) {
        alert('Error: This Staff ID already exists. Please use a unique ID.');
        return;
    }

    const employeeData = { 
        id: id ? parseInt(id) : null, 
        staffId, 
        name, 
        unit, 
        position, 
        joinDate, 
        phone, 
        email 
    };

    if (id) {
        const index = employees.findIndex(emp => emp.id == id);
        if (index > -1) {
            employees[index] = employeeData;
        }
        submitBtn.textContent = 'Save Changes'; 
        document.getElementById('employee-id').value = ''; 
    } else {
        const newId = employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 1;
        employeeData.id = newId;
        employees.push(employeeData);
    }
    
    saveEmployees();
    applyFilters(); 
    form.reset(); 
});

function editEmployee(id) {
    const employee = employees.find(emp => emp.id === id);
    if (employee) {
        document.getElementById('employee-id').value = employee.id;
        document.getElementById('staff-id').value = employee.staffId;
        document.getElementById('name').value = employee.name;
        document.getElementById('unit').value = employee.unit;       
        document.getElementById('position').value = employee.position;
        
        document.getElementById('join-date').value = employee.joinDate; 
        document.getElementById('phone').value = employee.phone;       
        document.getElementById('email').value = employee.email;       
        
        submitBtn.textContent = 'Save Changes'; 
        window.scrollTo(0, 0); 
    }
}

function deleteEmployee(id) {
    if (confirm('Are you sure you want to delete this employee?')) {
        employees = employees.filter(emp => emp.id !== id);
        saveEmployees();
        applyFilters(); 
    }
}

// =========================================================
// D. SEARCH/FILTER LOGIC
// =========================================================

function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedUnit = unitFilter.value;
    
    let filteredEmployees = employees;

    // 1. Unit Filter
    if (selectedUnit !== 'All Units') {
        filteredEmployees = filteredEmployees.filter(emp => emp.unit === selectedUnit);
    }

    // 2. Text Search Filter
    if (searchTerm) {
        filteredEmployees = filteredEmployees.filter(emp => {
            const staffIdMatch = emp.staffId.toLowerCase().includes(searchTerm);
            const nameMatch = emp.name.toLowerCase().includes(searchTerm);
            const unitMatch = emp.unit.toLowerCase().includes(searchTerm);
            const positionMatch = emp.position.toLowerCase().includes(searchTerm);
            const phoneMatch = emp.phone.toLowerCase().includes(searchTerm); 
            const emailMatch = emp.email.toLowerCase().includes(searchTerm); 
            
            return staffIdMatch || nameMatch || unitMatch || positionMatch || phoneMatch || emailMatch;
        });
    }

    renderEmployees(filteredEmployees);
}

// Event listeners to trigger filtering
searchInput.addEventListener('keyup', applyFilters);
unitFilter.addEventListener('change', applyFilters);


// =========================================================
// E. EXPORT TO CSV (Exports currently filtered view with custom header)
// =========================================================

function getCustomHeader(unit) {
    // Maps the selected unit value to the required custom header string
    if (unit === 'Planning Unit') return 'FEDERAL MEDICAL CENTRE PLANING UNIT STAFF';
    if (unit === 'Fire Service Unit') return 'FEDERAL MEDICAL CENTRE FIRE SERVICE UNIT STAFF';
    if (unit === 'Estate Unit') return 'FEDERAL MEDICAL CENTRE ESTATE UNIT STAFF';
    if (unit === 'Engineering Unit') return 'FEDERAL MEDICAL CENTRE ENGINEERING UNIT STAFF';
    if (unit === 'Electrical Unit') return 'FEDERAL MEDICAL CENTRE ELECTRICAL UNIT STAFF';
    
    // Default for 'All Units'
    return 'FEDERAL MEDICAL CENTRE ALL STAFF DATA';
}


function exportToCSV(data) {
    if (data.length === 0) {
        alert("The current view is empty. Nothing to export.");
        return;
    }
    
    // 1. Get the custom title based on the selected filter
    const selectedUnit = unitFilter.value;
    const customTitle = `"${getCustomHeader(selectedUnit)}"\n\n`; 

    // 2. Define the column headers
    const headers = ['Staff ID', 'Name', 'Unit', 'Position', 'Date Joined', 'Phone', 'Email']; 
    const headerRow = headers.join(',') + '\n';

    // 3. Map the employee data
    const csvRows = data.map(employee => {
        // Use double quotes and escape internal quotes for proper CSV formatting
        const values = [
            `"${employee.staffId.replace(/"/g, '""')}"`, 
            `"${employee.name.replace(/"/g, '""')}"`, 
            `"${employee.unit.replace(/"/g, '""')}"`, 
            `"${employee.position.replace(/"/g, '""')}"`, 
            `"${employee.joinDate}"`, 
            `"${employee.phone}"`,    
            `"${employee.email}"`    
        ];
        return values.join(',');
    }).join('\n');

    // 4. Combine all parts
    const csvContent = customTitle + headerRow + csvRows;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    
    // Use the unit name in the filename
    const unitName = selectedUnit.replace(/\s/g, '_');
    link.setAttribute('download', `employee_data_${unitName}.csv`);

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url); 
}

exportBtn.addEventListener('click', () => {
    exportToCSV(currentFilteredData);
});


// =========================================================
// F. INITIALIZATION
// =========================================================

document.addEventListener('DOMContentLoaded', checkLoginState);