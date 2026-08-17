// =====================================================
// AURA PREMIUM NUTS
// APP.JS
// =====================================================

const pages =
    document.querySelectorAll(".page");

const navButtons =
    document.querySelectorAll(".nav-item");

const pageTitle =
    document.getElementById("pageTitle");

const menuButton =
    document.getElementById("menuButton");

const sidebar =
    document.getElementById("sidebar");


// =====================================================
// PAGE NAVIGATION
// =====================================================

function openPage(pageId) {

    pages.forEach(page => {
        page.classList.remove(
            "active-page"
        );
    });

    navButtons.forEach(btn => {
        btn.classList.remove(
            "active"
        );
    });

    const targetPage =
        document.getElementById(pageId);

    if (targetPage) {

        targetPage.classList.add(
            "active-page"
        );

    }

    const activeButton =
        document.querySelector(
            `[data-page="${pageId}"]`
        );

    if (activeButton) {

        activeButton.classList.add(
            "active"
        );

        pageTitle.textContent =
            activeButton.textContent.trim();
    }

    if (
        window.innerWidth <= 900
    ) {

        sidebar.classList.remove(
            "open"
        );
    }
}


// =====================================================
// NAV BUTTONS
// =====================================================

navButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            const pageId =
                button.dataset.page;

            openPage(pageId);
        }
    );

});


// =====================================================
// QUICK OPEN BUTTONS
// =====================================================

document
    .querySelectorAll(
        "[data-open-page]"
    )
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                openPage(
                    button.dataset.openPage
                );
            }
        );

    });


// =====================================================
// MOBILE SIDEBAR
// =====================================================

if (menuButton) {

    menuButton.addEventListener(
        "click",
        () => {

            sidebar.classList.toggle(
                "open"
            );
        }
    );
}


// =====================================================
// LIVE CLOCK
// =====================================================

const currentDate =
    document.getElementById(
        "currentDate"
    );

const currentTime =
    document.getElementById(
        "currentTime"
    );

function updateClock() {

    const now =
        new Date();

    const dateString =
        now.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    const timeString =
        now.toLocaleTimeString(
            "en-IN",
            {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            }
        );

    if (currentDate) {

        currentDate.textContent =
            dateString;
    }

    if (currentTime) {

        currentTime.textContent =
            timeString;
    }
}

updateClock();

setInterval(
    updateClock,
    1000
);


// =====================================================
// INVOICE DATE
// =====================================================

const invoiceDate =
    document.getElementById(
        "invoiceDate"
    );

if (invoiceDate) {

    invoiceDate.textContent =
        new Date()
            .toLocaleDateString(
                "en-IN"
            );
}


// =====================================================
// DEFAULT DATE FIELDS
// =====================================================

const today =
    new Date()
        .toISOString()
        .split("T")[0];

[
    "purchaseDate",
    "expenseDate",
    "productPurchaseDate"
].forEach(id => {

    const field =
        document.getElementById(id);

    if (field) {

        field.value =
            today;
    }

});


// =====================================================
// MODAL HELPERS
// =====================================================

function openModal(id) {

    const modal =
        document.getElementById(
            id
        );

    if (modal) {

        modal.classList.add(
            "show"
        );
    }
}

function closeModal(id) {

    const modal =
        document.getElementById(
            id
        );

    if (modal) {

        modal.classList.remove(
            "show"
        );
    }
}


// =====================================================
// MANUAL ITEM MODAL
// =====================================================

const manualItemButton =
    document.getElementById(
        "manualAddItemButton"
    );

const closeManualItemModal =
    document.getElementById(
        "closeManualItemModal"
    );

if (manualItemButton) {

    manualItemButton.addEventListener(
        "click",
        () => {

            openModal(
                "manualItemModal"
            );
        }
    );
}

if (
    closeManualItemModal
) {

    closeManualItemModal
        .addEventListener(
            "click",
            () => {

                closeModal(
                    "manualItemModal"
                );
            }
        );
}


// =====================================================
// CUSTOMER HISTORY MODAL
// =====================================================

const closeCustomerHistory =
    document.getElementById(
        "closeCustomerHistory"
    );

if (
    closeCustomerHistory
) {

    closeCustomerHistory
        .addEventListener(
            "click",
            () => {

                closeModal(
                    "customerHistoryModal"
                );
            }
        );
}


// =====================================================
// STOCK MODAL
// =====================================================

const closeStockModal =
    document.getElementById(
        "closeStockModal"
    );

if (closeStockModal) {

    closeStockModal
        .addEventListener(
            "click",
            () => {

                closeModal(
                    "stockModal"
                );
            }
        );
}


// =====================================================
// CLOSE MODAL OUTSIDE CLICK
// =====================================================

document
    .querySelectorAll(".modal")
    .forEach(modal => {

        modal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    modal
                ) {

                    modal.classList.remove(
                        "show"
                    );
                }
            }
        );

    });


// =====================================================
// TOAST
// =====================================================

const toast =
    document.getElementById(
        "toast"
    );

function showToast(
    message,
    type = "success"
) {

    if (!toast) return;

    toast.textContent =
        message;

    toast.className =
        "toast show " + type;

    setTimeout(
        () => {

            toast.classList.remove(
                "show"
            );

        },
        3000
    );
}

window.showToast =
    showToast;


// =====================================================
// DEMO TOAST
// =====================================================

setTimeout(
    () => {

        showToast(
            "AURA Billing System Ready",
            "success"
        );

    },
    1200
);


// =====================================================
// INVOICE NUMBER
// =====================================================

const invoiceNumber =
    document.getElementById(
        "invoiceNumber"
    );

if (invoiceNumber) {

    invoiceNumber.textContent =
        "AURA-" +
        Date.now()
            .toString()
            .slice(-6);
}


// =====================================================
// REPORT MONTH DEFAULT
// =====================================================

const reportMonth =
    document.getElementById(
        "reportMonth"
    );

if (reportMonth) {

    reportMonth.value =
        new Date()
            .toISOString()
            .slice(0, 7);
}


// =====================================================
// GLOBAL HELPERS
// =====================================================

window.openPage =
    openPage;

window.openModal =
    openModal;

window.closeModal =
    closeModal;