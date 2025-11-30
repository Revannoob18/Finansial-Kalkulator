// DOM Elements
const sidebar = document.getElementById('sidebar');
const hamburger = document.getElementById('hamburger');
const sidebarClose = document.getElementById('sidebar-close');
const darkModeToggle = document.getElementById('dark-mode-toggle');
const pageTitle = document.getElementById('page-title');
const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');
const toast = document.getElementById('toast');

// Savings Calculator Elements
const savingsForm = document.getElementById('savings-form');
const interestType = document.getElementById('interest-type');
const compoundFrequencyGroup = document.getElementById('compound-frequency-group');
const savingsResults = document.getElementById('savings-results');
const finalBalanceEl = document.getElementById('final-balance');
const totalInterestEl = document.getElementById('total-interest');
const savingsChartCanvas = document.getElementById('savings-chart');
const savingsTableBody = document.querySelector('#savings-table tbody');
const resetSavings = document.getElementById('reset-savings');
const saveSavings = document.getElementById('save-savings');
const downloadSavingsPdf = document.getElementById('download-savings-pdf');

// Credit Calculator Elements
const creditForm = document.getElementById('credit-form');
const creditResults = document.getElementById('credit-results');
const monthlyPaymentEl = document.getElementById('monthly-payment');
const totalInterestCreditEl = document.getElementById('total-interest-credit');
const totalPaymentEl = document.getElementById('total-payment');
const creditChartCanvas = document.getElementById('credit-chart');
const creditTableBody = document.querySelector('#credit-table tbody');
const resetCredit = document.getElementById('reset-credit');
const saveCredit = document.getElementById('save-credit');
const downloadCreditPdf = document.getElementById('download-credit-pdf');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    setupNavigation();
    setupDarkMode();
    setupSavingsCalculator();
    setupCreditCalculator();
    setupMobileMenu();
});

// Navigation
function setupNavigation() {
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.getAttribute('data-page');
            showPage(page);
            updateActiveNav(item);
            closeSidebar();
        });
    });
}

function showPage(pageId) {
    pages.forEach(page => page.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    pageTitle.textContent = getPageTitle(pageId);
}

function getPageTitle(pageId) {
    const titles = {
        home: 'Beranda',
        savings: 'Kalkulator Tabungan',
        credit: 'Kalkulator Kredit',
        faq: 'FAQ',
        about: 'Tentang'
    };
    return titles[pageId] || 'Dashboard Finansial';
}

function updateActiveNav(activeItem) {
    navItems.forEach(item => item.classList.remove('active'));
    activeItem.classList.add('active');
}

// Dark Mode
function setupDarkMode() {
    darkModeToggle.addEventListener('click', toggleDarkMode);
}

function toggleDarkMode() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateDarkModeIcon(newTheme);
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateDarkModeIcon(savedTheme);
}

function updateDarkModeIcon(theme) {
    const icon = darkModeToggle.querySelector('i');
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// Mobile Menu
function setupMobileMenu() {
    hamburger.addEventListener('click', toggleSidebar);
    sidebarClose.addEventListener('click', closeSidebar);
}

function toggleSidebar() {
    sidebar.classList.toggle('show');
}

function closeSidebar() {
    sidebar.classList.remove('show');
}

// Savings Calculator
function setupSavingsCalculator() {
    interestType.addEventListener('change', toggleCompoundFrequency);
    savingsForm.addEventListener('submit', calculateSavings);
    resetSavings.addEventListener('click', resetSavingsForm);
    saveSavings.addEventListener('click', saveSavingsResult);
    downloadSavingsPdf.addEventListener('click', downloadSavingsPDF);
}

function toggleCompoundFrequency() {
    compoundFrequencyGroup.style.display = interestType.value === 'compound' ? 'block' : 'none';
}

function calculateSavings(e) {
    e.preventDefault();

    const btn = document.getElementById('calculate-savings-btn');
    const loading = document.getElementById('savings-loading');
    btn.disabled = true;
    loading.style.display = 'inline-block';

    // Simulate processing time for better UX
    setTimeout(() => {
        const initialDeposit = parseFloat(document.getElementById('initial-deposit').value);
        const monthlyDeposit = parseFloat(document.getElementById('monthly-deposit').value);
        const timePeriod = parseFloat(document.getElementById('time-period').value);
        const timeUnit = document.getElementById('time-unit').value;
        const interestRate = parseFloat(document.getElementById('interest-rate').value) / 100;
        const interestTypeValue = interestType.value;
        const compoundFrequency = document.getElementById('compound-frequency').value;

        const months = timeUnit === 'years' ? timePeriod * 12 : timePeriod;

        let balance = initialDeposit;
        let totalInterest = 0;
        const data = [{ month: 0, balance: initialDeposit, deposit: 0, interest: 0, finalBalance: initialDeposit }];

        for (let month = 1; month <= months; month++) {
            let interest = 0;
            if (interestTypeValue === 'flat') {
                interest = balance * interestRate / 12;
            } else if (interestTypeValue === 'floating') {
                interest = balance * interestRate / 12;
            } else if (interestTypeValue === 'compound') {
                const periodsPerYear = compoundFrequency === 'daily' ? 365 : compoundFrequency === 'monthly' ? 12 : 1;
                const periodsPerMonth = periodsPerYear / 12;
                interest = balance * (Math.pow(1 + interestRate / periodsPerYear, periodsPerMonth) - 1);
            }

            balance += interest + monthlyDeposit;
            totalInterest += interest;

            data.push({
                month,
                balance: data[month-1].finalBalance,
                deposit: monthlyDeposit,
                interest,
                finalBalance: balance
            });
        }

        displaySavingsResults(balance, totalInterest, data);
        btn.disabled = false;
        loading.style.display = 'none';
    }, 500); // 500ms delay for smooth UX
}

function displaySavingsResults(finalBalance, totalInterest, data) {
    const finalBalanceEl = document.getElementById('final-balance');
    const totalInterestEl = document.getElementById('total-interest');

    animateNumber(finalBalanceEl, 0, finalBalance, 1000);
    animateNumber(totalInterestEl, 0, totalInterest, 1000);

    // Chart
    const ctx = savingsChartCanvas.getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => `Bulan ${d.month}`),
            datasets: [{
                label: 'Saldo',
                data: data.map(d => d.finalBalance),
                borderColor: 'rgba(0, 123, 255, 1)',
                backgroundColor: 'rgba(0, 123, 255, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: value => `Rp ${value.toLocaleString('id-ID')}`
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });

    // Table
    savingsTableBody.innerHTML = '';
    data.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.month}</td>
            <td>Rp ${row.balance.toLocaleString('id-ID')}</td>
            <td>Rp ${row.deposit.toLocaleString('id-ID')}</td>
            <td>Rp ${row.interest.toLocaleString('id-ID')}</td>
            <td>Rp ${row.finalBalance.toLocaleString('id-ID')}</td>
        `;
        savingsTableBody.appendChild(tr);
    });

    savingsResults.style.display = 'block';
    showToast('Perhitungan tabungan selesai!');
}

function resetSavingsForm() {
    savingsForm.reset();
    savingsResults.style.display = 'none';
}

function saveSavingsResult() {
    const result = {
        type: 'savings',
        finalBalance: finalBalanceEl.textContent,
        totalInterest: totalInterestEl.textContent,
        date: new Date().toISOString()
    };
    saveToLocalStorage(result);
    showToast('Hasil disimpan!');
}

function downloadSavingsPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text('Hasil Simulasi Tabungan', 20, 20);
    doc.text(`Total Saldo Akhir: ${finalBalanceEl.textContent}`, 20, 40);
    doc.text(`Total Bunga: ${totalInterestEl.textContent}`, 20, 50);

    doc.save('simulasi-tabungan.pdf');
    showToast('PDF berhasil didownload!');
}

// Credit Calculator
function setupCreditCalculator() {
    creditForm.addEventListener('submit', calculateCredit);
    resetCredit.addEventListener('click', resetCreditForm);
    saveCredit.addEventListener('click', saveCreditResult);
    downloadCreditPdf.addEventListener('click', downloadCreditPDF);
}

function calculateCredit(e) {
    e.preventDefault();

    const btn = document.getElementById('calculate-credit-btn');
    const loading = document.getElementById('credit-loading');
    btn.disabled = true;
    loading.style.display = 'inline-block';

    setTimeout(() => {
        const loanAmount = parseFloat(document.getElementById('loan-amount').value);
        const interestRate = parseFloat(document.getElementById('interest-rate-credit').value) / 100 / 12; // Monthly
        const tenor = parseFloat(document.getElementById('tenor').value);
        const tenorUnit = document.getElementById('tenor-unit').value;
        const calculationType = document.getElementById('calculation-type').value;
        const downPayment = parseFloat(document.getElementById('down-payment').value) || 0;
        const additionalFees = parseFloat(document.getElementById('additional-fees').value) || 0;

        const months = tenorUnit === 'years' ? tenor * 12 : tenor;
        const principal = loanAmount - downPayment;

        let monthlyPayment, totalInterest, totalPayment;

        if (calculationType === 'annuity') {
            // Anuitas formula
            monthlyPayment = principal * (interestRate * Math.pow(1 + interestRate, months)) / (Math.pow(1 + interestRate, months) - 1);
            totalPayment = monthlyPayment * months + additionalFees;
            totalInterest = totalPayment - principal - additionalFees;
        } else if (calculationType === 'flat') {
            // Flat interest
            totalInterest = principal * (interestRate * 12) * (tenorUnit === 'years' ? tenor : tenor / 12);
            monthlyPayment = (principal + totalInterest) / months;
            totalPayment = monthlyPayment * months + additionalFees;
        } else {
            // Effective (similar to annuity but different calculation)
            monthlyPayment = principal * (interestRate * Math.pow(1 + interestRate, months)) / (Math.pow(1 + interestRate, months) - 1);
            totalPayment = monthlyPayment * months + additionalFees;
            totalInterest = totalPayment - principal - additionalFees;
        }

        const amortization = calculateAmortization(principal, interestRate, months, monthlyPayment);

        displayCreditResults(monthlyPayment, totalInterest, totalPayment, amortization);
        btn.disabled = false;
        loading.style.display = 'none';
    }, 500);
}

function calculateAmortization(principal, monthlyRate, months, monthlyPayment) {
    const amortization = [];
    let remainingBalance = principal;

    for (let month = 1; month <= months; month++) {
        const interest = remainingBalance * monthlyRate;
        const principalPayment = monthlyPayment - interest;
        remainingBalance -= principalPayment;

        amortization.push({
            month,
            principal: principalPayment,
            interest,
            payment: monthlyPayment,
            remainingBalance: Math.max(0, remainingBalance)
        });
    }

    return amortization;
}

function displayCreditResults(monthlyPayment, totalInterest, totalPayment, amortization) {
    const monthlyPaymentEl = document.getElementById('monthly-payment');
    const totalInterestCreditEl = document.getElementById('total-interest-credit');
    const totalPaymentEl = document.getElementById('total-payment');

    animateNumber(monthlyPaymentEl, 0, monthlyPayment, 1000);
    animateNumber(totalInterestCreditEl, 0, totalInterest, 1000);
    animateNumber(totalPaymentEl, 0, totalPayment, 1000);

    // Chart
    const ctx = creditChartCanvas.getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: amortization.map(d => `Bulan ${d.month}`),
            datasets: [
                {
                    label: 'Pokok',
                    data: amortization.map(d => d.principal),
                    backgroundColor: 'rgba(0, 123, 255, 0.8)',
                    borderRadius: 4
                },
                {
                    label: 'Bunga',
                    data: amortization.map(d => d.interest),
                    backgroundColor: 'rgba(255, 99, 132, 0.8)',
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: value => `Rp ${value.toLocaleString('id-ID')}`
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });

    // Table
    creditTableBody.innerHTML = '';
    amortization.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.month}</td>
            <td>Rp ${row.principal.toLocaleString('id-ID')}</td>
            <td>Rp ${row.interest.toLocaleString('id-ID')}</td>
            <td>Rp ${row.payment.toLocaleString('id-ID')}</td>
            <td>Rp ${row.remainingBalance.toLocaleString('id-ID')}</td>
        `;
        creditTableBody.appendChild(tr);
    });

    creditResults.style.display = 'block';
    showToast('Perhitungan kredit selesai!');
}

function resetCreditForm() {
    creditForm.reset();
    creditResults.style.display = 'none';
}

function saveCreditResult() {
    const result = {
        type: 'credit',
        monthlyPayment: monthlyPaymentEl.textContent,
        totalInterest: totalInterestCreditEl.textContent,
        totalPayment: totalPaymentEl.textContent,
        date: new Date().toISOString()
    };
    saveToLocalStorage(result);
    showToast('Hasil disimpan!');
}

function downloadCreditPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text('Hasil Simulasi Kredit', 20, 20);
    doc.text(`Angsuran per Bulan: ${monthlyPaymentEl.textContent}`, 20, 40);
    doc.text(`Total Bunga: ${totalInterestCreditEl.textContent}`, 20, 50);
    doc.text(`Total Pembayaran: ${totalPaymentEl.textContent}`, 20, 60);

    doc.save('simulasi-kredit.pdf');
    showToast('PDF berhasil didownload!');
}

// Utility Functions
function saveToLocalStorage(result) {
    const results = JSON.parse(localStorage.getItem('financialResults') || '[]');
    results.push(result);
    localStorage.setItem('financialResults', JSON.stringify(results));
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Animate number counter
function animateNumber(element, start, end, duration) {
    const startTime = performance.now();
    const endTime = startTime + duration;

    function update(currentTime) {
        if (currentTime < endTime) {
            const progress = (currentTime - startTime) / duration;
            const easedProgress = easeOutQuart(progress);
            const currentValue = start + (end - start) * easedProgress;
            element.textContent = `Rp ${Math.floor(currentValue).toLocaleString('id-ID')}`;
            requestAnimationFrame(update);
        } else {
            element.textContent = `Rp ${end.toLocaleString('id-ID')}`;
        }
    }

    requestAnimationFrame(update);
}

function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
}
