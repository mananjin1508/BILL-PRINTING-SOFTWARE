// =====================================================
// AURA PREMIUM NUTS
// STOCK.JS
// =====================================================

import {

    getProductById,
    updateProduct,
    savePurchase,
    listenPurchases,
    saveStockHistory,
    setProductStock

} from "./firebase.js";


// =====================================================
// DOM
// =====================================================

const purchaseDate =
    document.getElementById(
        "purchaseDate"
    );

const purchaseSupplier =
    document.getElementById(
        "purchaseSupplier"
    );

const supplierInvoice =
    document.getElementById(
        "supplierInvoice"
    );

const purchaseProduct =
    document.getElementById(
        "purchaseProduct"
    );

const purchaseQuantity =
    document.getElementById(
        "purchaseQuantity"
    );

const purchaseRate =
    document.getElementById(
        "purchaseRate"
    );

const purchaseTransport =
    document.getElementById(
        "purchaseTransport"
    );

const purchasePacking =
    document.getElementById(
        "purchasePacking"
    );

const purchaseGST =
    document.getElementById(
        "purchaseGST"
    );

const purchaseOther =
    document.getElementById(
        "purchaseOther"
    );

const purchaseTotal =
    document.getElementById(
        "purchaseTotal"
    );

const savePurchaseButton =
    document.getElementById(
        "savePurchaseButton"
    );

const purchaseHistoryBody =
    document.getElementById(
        "purchaseHistoryBody"
    );


// STOCK MODAL

const stockModal =
    document.getElementById(
        "stockModal"
    );

const stockModalTitle =
    document.getElementById(
        "stockModalTitle"
    );

const stockProductId =
    document.getElementById(
        "stockProductId"
    );

const stockAction =
    document.getElementById(
        "stockAction"
    );

const stockQuantity =
    document.getElementById(
        "stockQuantity"
    );

const stockReason =
    document.getElementById(
        "stockReason"
    );

const stockNote =
    document.getElementById(
        "stockNote"
    );

const saveStockAdjustment =
    document.getElementById(
        "saveStockAdjustment"
    );


// =====================================================
// PURCHASE TOTAL
// =====================================================

function calculatePurchaseTotal() {

    const quantity =
        Number(
            purchaseQuantity?.value ||
            0
        );

    const rate =
        Number(
            purchaseRate?.value ||
            0
        );

    const transport =
        Number(
            purchaseTransport?.value ||
            0
        );

    const packing =
        Number(
            purchasePacking?.value ||
            0
        );

    const gst =
        Number(
            purchaseGST?.value ||
            0
        );

    const other =
        Number(
            purchaseOther?.value ||
            0
        );


    const base =
        quantity *
        rate;


    const total =
        base +
        transport +
        packing +
        gst +
        other;


    if (
        purchaseTotal
    ) {

        purchaseTotal.textContent =
            "₹" +
            formatMoney(
                total
            );

    }


    return {

        quantity,
        rate,
        base,
        transport,
        packing,
        gst,
        other,
        total

    };

}


// =====================================================
// PURCHASE INPUT EVENTS
// =====================================================

[
    purchaseQuantity,
    purchaseRate,
    purchaseTransport,
    purchasePacking,
    purchaseGST,
    purchaseOther
]
.forEach(
    field => {

        if (
            field
        ) {

            field.addEventListener(
                "input",
                calculatePurchaseTotal
            );

        }

    }
);


// =====================================================
// AUTO LOAD PRODUCT PURCHASE RATE
// =====================================================

if (
    purchaseProduct
) {

    purchaseProduct
        .addEventListener(
            "change",
            async () => {

                const productId =
                    purchaseProduct.value;


                if (
                    !productId
                ) {

                    return;

                }


                try {

                    const product =
                        await getProductById(
                            productId
                        );


                    if (
                        !product
                    ) {

                        return;

                    }


                    purchaseRate.value =
                        Number(
                            product.purchasePrice ||
                            0
                        );


                    calculatePurchaseTotal();


                } catch (error) {

                    console.error(
                        "Load product rate error:",
                        error
                    );

                }

            }
        );

}


// =====================================================
// SAVE PURCHASE
// =====================================================

if (
    savePurchaseButton
) {

    savePurchaseButton
        .addEventListener(
            "click",
            async () => {

                const productId =
                    purchaseProduct.value;


                const supplier =
                    purchaseSupplier
                        .value
                        .trim();


                const date =
                    purchaseDate.value;


                const totals =
                    calculatePurchaseTotal();


                if (
                    !date
                ) {

                    window.showToast(
                        "Select purchase date.",
                        "error"
                    );

                    return;

                }


                if (
                    !supplier
                ) {

                    window.showToast(
                        "Enter supplier name.",
                        "error"
                    );

                    return;

                }


                if (
                    !productId
                ) {

                    window.showToast(
                        "Select product.",
                        "error"
                    );

                    return;

                }


                if (
                    totals.quantity <= 0
                ) {

                    window.showToast(
                        "Enter valid weight or quantity.",
                        "error"
                    );

                    return;

                }


                if (
                    totals.rate < 0
                ) {

                    window.showToast(
                        "Enter valid purchase rate.",
                        "error"
                    );

                    return;

                }


                try {

                    savePurchaseButton.disabled =
                        true;

                    savePurchaseButton.textContent =
                        "Saving...";


                    const product =
                        await getProductById(
                            productId
                        );


                    if (
                        !product
                    ) {

                        throw new Error(
                            "Product not found."
                        );

                    }


                    const oldStock =
                        Number(
                            product.stock ||
                            0
                        );


                    const newStock =
                        oldStock +
                        totals.quantity;


                    const purchaseData = {

                        productId:
                            product.id,

                        productName:
                            product.name,

                        barcode:
                            product.barcode ||
                            "",

                        supplier:
                            supplier,

                        supplierInvoice:
                            supplierInvoice
                                .value
                                .trim(),

                        date:
                            date,

                        quantity:
                            totals.quantity,

                        unit:
                            product.unit ||
                            "",

                        rate:
                            totals.rate,

                        baseAmount:
                            totals.base,

                        transportCharge:
                            totals.transport,

                        packingCharge:
                            totals.packing,

                        gstAmount:
                            totals.gst,

                        otherCharge:
                            totals.other,

                        total:
                            totals.total,

                        stockBefore:
                            oldStock,

                        stockAfter:
                            newStock,

                        createdAt:
                            Date.now()

                    };


                    const purchaseId =
                        await savePurchase(
                            purchaseData
                        );


                    await setProductStock(
                        productId,
                        newStock
                    );


                    await updateProduct(
                        productId,
                        {

                            purchasePrice:
                                totals.rate,

                            supplier:
                                supplier,

                            lastPurchaseDate:
                                date,

                            updatedAt:
                                Date.now()

                        }
                    );


                    await saveStockHistory({

                        productId:
                            product.id,

                        productName:
                            product.name,

                        barcode:
                            product.barcode ||
                            "",

                        type:
                            "add",

                        reason:
                            "purchase",

                        quantity:
                            totals.quantity,

                        unit:
                            product.unit ||
                            "",

                        stockBefore:
                            oldStock,

                        stockAfter:
                            newStock,

                        purchaseId:
                            purchaseId,

                        supplier:
                            supplier,

                        date:
                            date,

                        note:
                            "Purchase Entry",

                        createdAt:
                            Date.now()

                    });


                    window.showToast(
                        "Purchase saved and stock updated.",
                        "success"
                    );


                    resetPurchaseForm();


                } catch (error) {

                    console.error(
                        "Purchase save error:",
                        error
                    );


                    window.showToast(
                        "Purchase could not be saved.",
                        "error"
                    );


                } finally {

                    savePurchaseButton.disabled =
                        false;

                    savePurchaseButton.textContent =
                        "Save Purchase & Add Stock";

                }

            }
        );

}


// =====================================================
// RESET PURCHASE FORM
// =====================================================

function resetPurchaseForm() {

    purchaseSupplier.value =
        "";

    supplierInvoice.value =
        "";

    purchaseProduct.value =
        "";

    purchaseQuantity.value =
        "";

    purchaseRate.value =
        "";

    purchaseTransport.value =
        "0";

    purchasePacking.value =
        "0";

    purchaseGST.value =
        "0";

    purchaseOther.value =
        "0";

    purchaseDate.value =
        new Date()
            .toISOString()
            .split("T")[0];


    calculatePurchaseTotal();

}


// =====================================================
// PURCHASE HISTORY
// =====================================================

listenPurchases(
    purchases => {

        const sorted =
            purchases.sort(
                (
                    a,
                    b
                ) => {

                    return (

                        Number(
                            b.createdAt ||
                            0
                        )

                        -

                        Number(
                            a.createdAt ||
                            0
                        )

                    );

                }
            );


        renderPurchaseHistory(
            sorted
        );

    }
);


// =====================================================
// RENDER PURCHASE HISTORY
// =====================================================

function renderPurchaseHistory(
    purchases
) {

    if (
        !purchaseHistoryBody
    ) {

        return;

    }


    if (
        purchases.length === 0
    ) {

        purchaseHistoryBody.innerHTML = `

            <tr>

                <td colspan="6">

                    No purchases found.

                </td>

            </tr>

        `;


        return;

    }


    purchaseHistoryBody.innerHTML =
        "";


    purchases.forEach(
        purchase => {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>

                    ${escapeHtml(
                        purchase.date ||
                        "-"
                    )}

                </td>

                <td>

                    ${escapeHtml(
                        purchase.supplier ||
                        "-"
                    )}

                </td>

                <td>

                    ${escapeHtml(
                        purchase.productName ||
                        "-"
                    )}

                </td>

                <td>

                    ${formatStock(
                        purchase.quantity
                    )}
                    ${escapeHtml(
                        purchase.unit ||
                        ""
                    )}

                </td>

                <td>

                    ₹${formatMoney(
                        purchase.rate
                    )}

                </td>

                <td>

                    ₹${formatMoney(
                        purchase.total
                    )}

                </td>

            `;


            purchaseHistoryBody
                .appendChild(
                    row
                );

        }
    );

}


// =====================================================
// STOCK MANAGE BUTTONS
// =====================================================
//
// stock buttons are created dynamically in barcode.js,
// so event delegation use kar rahe hain.
// =====================================================

document.addEventListener(
    "click",
    async event => {

        const button =
            event.target.closest(
                ".stock-btn"
            );


        if (
            !button
        ) {

            return;

        }


        const productId =
            button.dataset.id;


        try {

            const product =
                await getProductById(
                    productId
                );


            if (
                !product
            ) {

                return;

            }


            stockProductId.value =
                product.id;


            stockModalTitle.textContent =
                "Manage Stock - " +
                product.name;


            stockAction.value =
                "add";


            stockQuantity.value =
                "";


            stockReason.value =
                "purchase";


            stockNote.value =
                "";


            window.openModal(
                "stockModal"
            );


        } catch (error) {

            console.error(
                error
            );

        }

    }
);


// =====================================================
// STOCK ACTION REASON DEFAULT
// =====================================================

if (
    stockAction
) {

    stockAction.addEventListener(
        "change",
        () => {

            if (
                stockAction.value ===
                "add"
            ) {

                stockReason.value =
                    "purchase";

            } else {

                stockReason.value =
                    "adjustment";

            }

        }
    );

}


// =====================================================
// SAVE MANUAL STOCK ADJUSTMENT
// =====================================================

if (
    saveStockAdjustment
) {

    saveStockAdjustment
        .addEventListener(
            "click",
            async () => {

                const productId =
                    stockProductId.value;


                const action =
                    stockAction.value;


                const quantity =
                    Number(
                        stockQuantity.value
                    );


                const reason =
                    stockReason.value;


                const note =
                    stockNote
                        .value
                        .trim();


                if (
                    !productId
                ) {

                    return;

                }


                if (
                    quantity <= 0
                ) {

                    window.showToast(
                        "Enter valid stock quantity.",
                        "error"
                    );

                    return;

                }


                try {

                    saveStockAdjustment.disabled =
                        true;


                    const product =
                        await getProductById(
                            productId
                        );


                    if (
                        !product
                    ) {

                        throw new Error(
                            "Product not found."
                        );

                    }


                    const currentStock =
                        Number(
                            product.stock ||
                            0
                        );


                    let newStock =
                        currentStock;


                    if (
                        action ===
                        "add"
                    ) {

                        newStock =
                            currentStock +
                            quantity;

                    } else {

                        if (
                            quantity >
                            currentStock
                        ) {

                            window.showToast(
                                "Cannot remove more than available stock.",
                                "error"
                            );


                            return;

                        }


                        newStock =
                            currentStock -
                            quantity;

                    }


                    await setProductStock(
                        productId,
                        newStock
                    );


                    await saveStockHistory({

                        productId:
                            product.id,

                        productName:
                            product.name,

                        barcode:
                            product.barcode ||
                            "",

                        type:
                            action,

                        reason:
                            reason,

                        quantity:
                            quantity,

                        unit:
                            product.unit ||
                            "",

                        stockBefore:
                            currentStock,

                        stockAfter:
                            newStock,

                        note:
                            note,

                        date:
                            new Date()
                                .toISOString()
                                .split("T")[0],

                        createdAt:
                            Date.now()

                    });


                    window.showToast(
                        "Stock updated successfully.",
                        "success"
                    );


                    window.closeModal(
                        "stockModal"
                    );


                } catch (error) {

                    console.error(
                        "Stock adjustment error:",
                        error
                    );


                    window.showToast(
                        "Stock could not be updated.",
                        "error"
                    );


                } finally {

                    saveStockAdjustment.disabled =
                        false;

                }

            }
        );

}


// =====================================================
// HELPERS
// =====================================================

function formatMoney(
    value
) {

    return Number(
        value ||
        0
    ).toLocaleString(
        "en-IN",
        {
            minimumFractionDigits:
                2,

            maximumFractionDigits:
                2
        }
    );

}


function formatStock(
    value
) {

    return Number(
        value ||
        0
    ).toLocaleString(
        "en-IN",
        {
            maximumFractionDigits:
                3
        }
    );

}


function escapeHtml(
    value
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        String(
            value ??
            ""
        );


    return div.innerHTML;

}


// =====================================================
// INITIAL
// =====================================================

calculatePurchaseTotal();


console.log(
    "AURA Stock & Purchase System Ready."
);