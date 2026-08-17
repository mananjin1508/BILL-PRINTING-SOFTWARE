// ============================================================
// AURA PREMIUM NUTS
// COMPLETE BILLING.JS
// Barcode Billing + Manual Billing + Customers + Print
// E-Bill + Edit Bill + Revision + Correct Stock Adjustment
// ============================================================

import {

    generateId,
    saveBill,
    updateBill,
    getBill,
    saveHeldBill,

    saveCustomer,
    updateCustomer,
    getCustomerByPhone,

    getProductById,
    setProductStock,
    saveStockHistory,

    listenBills,
    listenCustomers

} from "./firebase.js";


// ============================================================
// STATE
// ============================================================

let billItems = [];

let allBills = [];

let allCustomers = [];

let currentEditingBillId = null;

let originalEditingBill = null;


// ============================================================
// DOM - CUSTOMER
// ============================================================

const customerPhone =
    document.getElementById(
        "customerPhone"
    );

const customerName =
    document.getElementById(
        "customerName"
    );

const customerEmail =
    document.getElementById(
        "customerEmail"
    );

const customerAddress =
    document.getElementById(
        "customerAddress"
    );


// ============================================================
// DOM - BILL
// ============================================================

const billItemsBody =
    document.getElementById(
        "billItemsBody"
    );

const billSubtotal =
    document.getElementById(
        "billSubtotal"
    );

const billGST =
    document.getElementById(
        "billGST"
    );

const grandTotal =
    document.getElementById(
        "grandTotal"
    );

const billDiscount =
    document.getElementById(
        "billDiscount"
    );

const billDiscountType =
    document.getElementById(
        "billDiscountType"
    );

const packingCharge =
    document.getElementById(
        "packingCharge"
    );

const deliveryCharge =
    document.getElementById(
        "deliveryCharge"
    );

const otherCharge =
    document.getElementById(
        "otherCharge"
    );

const paymentMethod =
    document.getElementById(
        "paymentMethod"
    );

const invoiceNumber =
    document.getElementById(
        "invoiceNumber"
    );

const invoiceDate =
    document.getElementById(
        "invoiceDate"
    );


// ============================================================
// DOM - BUTTONS
// ============================================================

const saveBillButton =
    document.getElementById(
        "saveBillButton"
    );

const savePrintButton =
    document.getElementById(
        "savePrintButton"
    );

const holdBillButton =
    document.getElementById(
        "holdBillButton"
    );

const eBillButton =
    document.getElementById(
        "eBillButton"
    );


// ============================================================
// DOM - MANUAL ITEM
// ============================================================

const confirmManualItem =
    document.getElementById(
        "confirmManualItem"
    );

const manualProductName =
    document.getElementById(
        "manualProductName"
    );

const manualQuantity =
    document.getElementById(
        "manualQuantity"
    );

const manualUnit =
    document.getElementById(
        "manualUnit"
    );

const manualRate =
    document.getElementById(
        "manualRate"
    );

const manualDiscount =
    document.getElementById(
        "manualDiscount"
    );

const manualGST =
    document.getElementById(
        "manualGST"
    );


// ============================================================
// TABLES
// ============================================================

const customersTableBody =
    document.getElementById(
        "customersTableBody"
    );

const billsTableBody =
    document.getElementById(
        "billsTableBody"
    );


// ============================================================
// SEARCH
// ============================================================

const customerSearch =
    document.getElementById(
        "customerSearch"
    );

const billSearch =
    document.getElementById(
        "billSearch"
    );


// ============================================================
// ADD PRODUCT FROM BARCODE
// ============================================================

function addProductToBill(product) {

    if (!product) {

        return;

    }


    const existingIndex =
        billItems.findIndex(
            item =>
                item.productId === product.id
        );


    if (existingIndex !== -1) {

        const item =
            billItems[existingIndex];


        item.quantity =
            Number(
                item.quantity || 0
            ) + 1;

    } else {

        billItems.push({

            id:
                createItemId(),

            productId:
                product.id,

            barcode:
                product.barcode || "",

            name:
                product.name || "Product",

            quantity:
                1,

            unit:
                product.unit || "pcs",

            rate:
                Number(
                    product.sellingPrice || 0
                ),

            purchasePrice:
                Number(
                    product.purchasePrice || 0
                ),

            discount:
                0,

            gst:
                Number(
                    product.gst || 0
                ),

            manual:
                false

        });

    }


    renderBillItems();

}


// ============================================================
// MANUAL ITEM
// ============================================================

if (confirmManualItem) {

    confirmManualItem.addEventListener(
        "click",
        () => {

            const name =
                manualProductName.value.trim();

            const quantity =
                Number(
                    manualQuantity.value
                );

            const rate =
                Number(
                    manualRate.value
                );

            const discount =
                Number(
                    manualDiscount.value || 0
                );

            const gst =
                Number(
                    manualGST.value || 0
                );


            if (!name) {

                showMessage(
                    "Enter product name.",
                    "error"
                );

                return;

            }


            if (
                !Number.isFinite(quantity) ||
                quantity <= 0
            ) {

                showMessage(
                    "Enter valid quantity or weight.",
                    "error"
                );

                return;

            }


            if (
                !Number.isFinite(rate) ||
                rate < 0
            ) {

                showMessage(
                    "Enter valid selling rate.",
                    "error"
                );

                return;

            }


            billItems.push({

                id:
                    createItemId(),

                productId:
                    null,

                barcode:
                    "",

                name:
                    name,

                quantity:
                    quantity,

                unit:
                    manualUnit.value,

                rate:
                    rate,

                purchasePrice:
                    0,

                discount:
                    discount,

                gst:
                    gst,

                manual:
                    true

            });


            renderBillItems();

            resetManualItemForm();


            if (
                typeof window.closeModal ===
                "function"
            ) {

                window.closeModal(
                    "manualItemModal"
                );

            }


            showMessage(
                "Manual item added.",
                "success"
            );

        }
    );

}


// ============================================================
// RESET MANUAL ITEM
// ============================================================

function resetManualItemForm() {

    manualProductName.value =
        "";

    manualQuantity.value =
        "1";

    manualUnit.value =
        "pcs";

    manualRate.value =
        "";

    manualDiscount.value =
        "0";

    manualGST.value =
        "0";

}


// ============================================================
// CALCULATE ITEM
// ============================================================

function calculateItem(item) {

    const quantity =
        safeNumber(
            item.quantity
        );

    const rate =
        safeNumber(
            item.rate
        );

    const discount =
        safeNumber(
            item.discount
        );

    const gstPercent =
        safeNumber(
            item.gst
        );


    const rawAmount =
        quantity * rate;


    const taxableAmount =
        Math.max(
            0,
            rawAmount - discount
        );


    const gstAmount =
        taxableAmount *
        gstPercent /
        100;


    return {

        rawAmount:
            rawAmount,

        taxableAmount:
            taxableAmount,

        gstAmount:
            gstAmount,

        total:
            taxableAmount +
            gstAmount

    };

}


// ============================================================
// RENDER BILL ITEMS
// ============================================================

function renderBillItems() {

    if (!billItemsBody) {

        return;

    }


    if (billItems.length === 0) {

        billItemsBody.innerHTML =
            "<tr>" +
            "<td colspan='7'>" +
            "Scan barcode or add an item." +
            "</td>" +
            "</tr>";


        calculateBillTotals();

        return;

    }


    billItemsBody.innerHTML =
        "";


    billItems.forEach(
        (item, index) => {

            const result =
                calculateItem(item);


            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML =
                "<td>" +

                    "<input " +
                    "class='bill-edit-input item-name' " +
                    "data-index='" + index + "' " +
                    "value='" + escapeAttribute(item.name) + "'" +
                    ">" +

                    "<small>" +
                    (
                        item.barcode
                            ? escapeHtml(item.barcode)
                            : "Manual"
                    ) +
                    "</small>" +

                "</td>" +


                "<td>" +

                    "<input " +
                    "class='bill-edit-input item-quantity' " +
                    "data-index='" + index + "' " +
                    "type='number' " +
                    "min='0.001' " +
                    "step='0.001' " +
                    "value='" + safeNumber(item.quantity) + "'" +
                    ">" +

                    "<small>" +
                    escapeHtml(item.unit) +
                    "</small>" +

                "</td>" +


                "<td>" +

                    "<input " +
                    "class='bill-edit-input item-rate' " +
                    "data-index='" + index + "' " +
                    "type='number' " +
                    "min='0' " +
                    "step='0.01' " +
                    "value='" + safeNumber(item.rate) + "'" +
                    ">" +

                "</td>" +


                "<td>" +

                    "<input " +
                    "class='bill-edit-input item-discount' " +
                    "data-index='" + index + "' " +
                    "type='number' " +
                    "min='0' " +
                    "step='0.01' " +
                    "value='" + safeNumber(item.discount) + "'" +
                    ">" +

                "</td>" +


                "<td>" +

                    "<input " +
                    "class='bill-edit-input item-gst' " +
                    "data-index='" + index + "' " +
                    "type='number' " +
                    "min='0' " +
                    "step='0.01' " +
                    "value='" + safeNumber(item.gst) + "'" +
                    ">" +

                "</td>" +


                "<td>" +

                    "₹" +
                    formatMoney(
                        result.total
                    ) +

                "</td>" +


                "<td>" +

                    "<button " +
                    "class='danger-btn remove-item' " +
                    "data-index='" + index + "'" +
                    ">" +
                    "×" +
                    "</button>" +

                "</td>";


            billItemsBody.appendChild(
                row
            );

        }
    );


    attachBillItemEvents();

    calculateBillTotals();

}


// ============================================================
// ITEM EDIT EVENTS
// ============================================================

function attachBillItemEvents() {

    document
        .querySelectorAll(
            ".item-name"
        )
        .forEach(
            input => {

                input.addEventListener(
                    "change",
                    event => {

                        const index =
                            Number(
                                event.target.dataset.index
                            );


                        if (!billItems[index]) {

                            return;

                        }


                        billItems[index].name =
                            event.target.value.trim();


                        renderBillItems();

                    }
                );

            }
        );


    document
        .querySelectorAll(
            ".item-quantity"
        )
        .forEach(
            input => {

                input.addEventListener(
                    "change",
                    event => {

                        const index =
                            Number(
                                event.target.dataset.index
                            );


                        if (!billItems[index]) {

                            return;

                        }


                        const value =
                            Number(
                                event.target.value
                            );


                        billItems[index].quantity =
                            value > 0
                                ? value
                                : 0.001;


                        renderBillItems();

                    }
                );

            }
        );


    document
        .querySelectorAll(
            ".item-rate"
        )
        .forEach(
            input => {

                input.addEventListener(
                    "change",
                    event => {

                        const index =
                            Number(
                                event.target.dataset.index
                            );


                        if (!billItems[index]) {

                            return;

                        }


                        billItems[index].rate =
                            Math.max(
                                0,
                                safeNumber(
                                    event.target.value
                                )
                            );


                        renderBillItems();

                    }
                );

            }
        );


    document
        .querySelectorAll(
            ".item-discount"
        )
        .forEach(
            input => {

                input.addEventListener(
                    "change",
                    event => {

                        const index =
                            Number(
                                event.target.dataset.index
                            );


                        if (!billItems[index]) {

                            return;

                        }


                        billItems[index].discount =
                            Math.max(
                                0,
                                safeNumber(
                                    event.target.value
                                )
                            );


                        renderBillItems();

                    }
                );

            }
        );


    document
        .querySelectorAll(
            ".item-gst"
        )
        .forEach(
            input => {

                input.addEventListener(
                    "change",
                    event => {

                        const index =
                            Number(
                                event.target.dataset.index
                            );


                        if (!billItems[index]) {

                            return;

                        }


                        billItems[index].gst =
                            Math.max(
                                0,
                                safeNumber(
                                    event.target.value
                                )
                            );


                        renderBillItems();

                    }
                );

            }
        );


    document
        .querySelectorAll(
            ".remove-item"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const index =
                            Number(
                                button.dataset.index
                            );


                        billItems.splice(
                            index,
                            1
                        );


                        renderBillItems();

                    }
                );

            }
        );

}


// ============================================================
// CALCULATE BILL TOTAL
// ============================================================

function calculateBillTotals() {

    let subtotal =
        0;

    let gstTotal =
        0;


    billItems.forEach(
        item => {

            const result =
                calculateItem(item);


            subtotal +=
                result.taxableAmount;


            gstTotal +=
                result.gstAmount;

        }
    );


    let discount =
        safeNumber(
            billDiscount?.value
        );


    if (
        billDiscountType?.value ===
        "percentage"
    ) {

        discount =
            subtotal *
            discount /
            100;

    }


    discount =
        Math.min(
            subtotal,
            Math.max(
                0,
                discount
            )
        );


    const packing =
        Math.max(
            0,
            safeNumber(
                packingCharge?.value
            )
        );


    const delivery =
        Math.max(
            0,
            safeNumber(
                deliveryCharge?.value
            )
        );


    const other =
        Math.max(
            0,
            safeNumber(
                otherCharge?.value
            )
        );


    const total =
        Math.max(

            0,

            subtotal +
            gstTotal -
            discount +
            packing +
            delivery +
            other

        );


    if (billSubtotal) {

        billSubtotal.textContent =
            "₹" +
            formatMoney(
                subtotal
            );

    }


    if (billGST) {

        billGST.textContent =
            "₹" +
            formatMoney(
                gstTotal
            );

    }


    if (grandTotal) {

        grandTotal.textContent =
            "₹" +
            formatMoney(
                total
            );

    }


    return {

        subtotal:
            subtotal,

        gstTotal:
            gstTotal,

        discount:
            discount,

        packing:
            packing,

        delivery:
            delivery,

        other:
            other,

        total:
            total

    };

}


// ============================================================
// SUMMARY EVENTS
// ============================================================

[
    billDiscount,
    billDiscountType,
    packingCharge,
    deliveryCharge,
    otherCharge
]
.forEach(
    field => {

        if (!field) {

            return;

        }


        field.addEventListener(
            "input",
            calculateBillTotals
        );


        field.addEventListener(
            "change",
            calculateBillTotals
        );

    }
);


// ============================================================
// CUSTOMER AUTO SEARCH
// ============================================================

if (customerPhone) {

    customerPhone.addEventListener(
        "blur",
        async () => {

            const phone =
                normalizePhone(
                    customerPhone.value
                );


            if (phone.length < 8) {

                return;

            }


            try {

                const customer =
                    await getCustomerByPhone(
                        phone
                    );


                if (!customer) {

                    return;

                }


                customerPhone.value =
                    customer.phone || phone;

                customerName.value =
                    customer.name || "";

                customerEmail.value =
                    customer.email || "";

                customerAddress.value =
                    customer.address || "";


                showMessage(
                    "Existing customer loaded.",
                    "success"
                );


            } catch (error) {

                console.error(
                    "Customer search error:",
                    error
                );

            }

        }
    );

}


// ============================================================
// INVOICE NUMBER
// ============================================================

function createInvoiceNumber() {

    const now =
        new Date();


    const year =
        now.getFullYear();


    const month =
        String(
            now.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            now.getDate()
        ).padStart(
            2,
            "0"
        );


    const random =
        String(
            Date.now()
        ).slice(
            -6
        );


    return (
        "AURA-" +
        year +
        month +
        day +
        "-" +
        random
    );

}


// ============================================================
// FINALIZE / SAVE BILL
// ============================================================

async function finalizeBill(
    printAfter = false
) {

    if (billItems.length === 0) {

        showMessage(
            "Add at least one item.",
            "error"
        );

        return;

    }


    const phone =
        normalizePhone(
            customerPhone.value
        );


    const name =
        customerName.value.trim();


    if (!phone) {

        showMessage(
            "Customer mobile number is required.",
            "error"
        );

        customerPhone.focus();

        return;

    }


    if (!name) {

        showMessage(
            "Customer name is required.",
            "error"
        );

        customerName.focus();

        return;

    }


    const invalidItem =
        billItems.find(
            item =>
                safeNumber(
                    item.quantity
                ) <= 0
        );


    if (invalidItem) {

        showMessage(
            "Check item quantity.",
            "error"
        );

        return;

    }


    const totals =
        calculateBillTotals();


    const isEditing =
        Boolean(
            currentEditingBillId
        );


    const billId =
        isEditing
            ? currentEditingBillId
            : generateId(
                "bills"
            );


    const oldBill =
        isEditing
            ? originalEditingBill
            : null;


    const invoice =
        isEditing
            ? oldBill.invoiceNumber
            : createInvoiceNumber();


    try {

        setBillingButtonsDisabled(
            true
        );


        // ----------------------------------------------------
        // FIRST VALIDATE AND ADJUST STOCK
        // ----------------------------------------------------

        if (isEditing) {

            await adjustStockForEditedBill(
                oldBill,
                billItems,
                billId,
                invoice
            );

        } else {

            await reduceStockForNewBill(
                billItems,
                billId,
                invoice
            );

        }


        // ----------------------------------------------------
        // REVISION
        // ----------------------------------------------------

        const oldRevision =
            Number(
                oldBill?.revision || 0
            );


        const newRevision =
            isEditing
                ? oldRevision + 1
                : 0;


        const revisionHistory =
            isEditing
                ? {
                    ...(
                        oldBill.revisionHistory ||
                        {}
                    )
                }
                : {};


        if (isEditing) {

            revisionHistory[
                "revision_" +
                newRevision
            ] =
                createRevisionSnapshot(
                    oldBill
                );

        }


        // ----------------------------------------------------
        // BILL DATA
        // ----------------------------------------------------

        const billData = {

            id:
                billId,

            invoiceNumber:
                invoice,

            customer: {

                name:
                    name,

                phone:
                    phone,

                email:
                    customerEmail.value.trim(),

                address:
                    customerAddress.value.trim()

            },

            items:
                billItems.map(
                    item => ({
                        ...item
                    })
                ),

            subtotal:
                totals.subtotal,

            gst:
                totals.gstTotal,

            billDiscount:
                totals.discount,

            billDiscountType:
                billDiscountType.value,

            packingCharge:
                totals.packing,

            deliveryCharge:
                totals.delivery,

            otherCharge:
                totals.other,

            grandTotal:
                totals.total,

            paymentMethod:
                paymentMethod.value,

            status:
                oldBill?.status ||
                "completed",

            revision:
                newRevision,

            revisionHistory:
                revisionHistory,

            createdAt:
                oldBill?.createdAt ||
                Date.now(),

            updatedAt:
                Date.now(),

            date:
                oldBill?.date ||
                getToday(),

            time:
                new Date()
                    .toLocaleTimeString(
                        "en-IN"
                    )

        };


        // ----------------------------------------------------
        // SAVE / UPDATE BILL
        // ----------------------------------------------------

        if (isEditing) {

            await updateBill(
                billId,
                billData
            );

        } else {

            await saveBill(
                billId,
                billData
            );

        }


        // ----------------------------------------------------
        // UPDATE CUSTOMER TOTALS
        // ----------------------------------------------------

        await refreshCustomersAfterBillSave(
            billData,
            oldBill
        );


        invoiceNumber.textContent =
            invoice;


        showMessage(
            isEditing
                ? "Bill updated successfully. Revision " +
                    newRevision +
                    " saved."
                : "Bill saved successfully.",
            "success"
        );


        if (printAfter) {

            printBill(
                billData
            );

        }


        resetBilling();


    } catch (error) {

        console.error(
            "Bill save error:",
            error
        );


        showMessage(
            error.message ||
            "Bill could not be saved.",
            "error"
        );


    } finally {

        setBillingButtonsDisabled(
            false
        );

    }

}


// ============================================================
// NEW BILL STOCK REDUCTION
// ============================================================

async function reduceStockForNewBill(
    items,
    billId,
    invoice
) {

    const registeredItems =
        items.filter(
            item =>
                !item.manual &&
                item.productId
        );


    // First validate all products
    const productData =
        [];


    for (
        const item of registeredItems
    ) {

        const product =
            await getProductById(
                item.productId
            );


        if (!product) {

            throw new Error(
                "Product not found: " +
                item.name
            );

        }


        const currentStock =
            safeNumber(
                product.stock
            );


        const quantity =
            safeNumber(
                item.quantity
            );


        if (
            currentStock <
            quantity
        ) {

            throw new Error(
                "Not enough stock for " +
                item.name +
                ". Available: " +
                currentStock +
                " " +
                (
                    item.unit || ""
                )
            );

        }


        productData.push({

            item:
                item,

            product:
                product,

            before:
                currentStock,

            after:
                currentStock -
                quantity

        });

    }


    // Apply changes only after validation
    for (
        const entry of productData
    ) {

        await setProductStock(
            entry.product.id,
            entry.after
        );


        await saveStockHistory({

            productId:
                entry.product.id,

            productName:
                entry.item.name,

            barcode:
                entry.item.barcode || "",

            type:
                "remove",

            reason:
                "sale",

            quantity:
                safeNumber(
                    entry.item.quantity
                ),

            unit:
                entry.item.unit || "",

            stockBefore:
                entry.before,

            stockAfter:
                entry.after,

            billId:
                billId,

            invoiceNumber:
                invoice,

            date:
                getToday(),

            note:
                "Bill Sale",

            createdAt:
                Date.now()

        });

    }

}


// ============================================================
// EDIT BILL STOCK DIFFERENCE
// ============================================================

async function adjustStockForEditedBill(
    oldBill,
    newItems,
    billId,
    invoice
) {

    if (!oldBill) {

        throw new Error(
            "Original bill data not found."
        );

    }


    const oldItems =
        normalizeItems(
            oldBill.items
        );


    const oldMap =
        createProductQuantityMap(
            oldItems
        );


    const newMap =
        createProductQuantityMap(
            newItems
        );


    const productIds =
        new Set([
            ...Object.keys(oldMap),
            ...Object.keys(newMap)
        ]);


    const operations =
        [];


    // ----------------------------------------------------
    // VALIDATE EVERY STOCK CHANGE FIRST
    // ----------------------------------------------------

    for (
        const productId of productIds
    ) {

        const oldQty =
            safeNumber(
                oldMap[productId]
            );


        const newQty =
            safeNumber(
                newMap[productId]
            );


        const difference =
            newQty -
            oldQty;


        if (difference === 0) {

            continue;

        }


        const product =
            await getProductById(
                productId
            );


        if (!product) {

            throw new Error(
                "A product from this bill no longer exists."
            );

        }


        const currentStock =
            safeNumber(
                product.stock
            );


        // difference > 0
        // customer now buys MORE
        // so stock must decrease

        const newStock =
            currentStock -
            difference;


        if (newStock < 0) {

            throw new Error(
                "Not enough stock for " +
                product.name +
                ". Available: " +
                currentStock
            );

        }


        operations.push({

            product:
                product,

            difference:
                difference,

            before:
                currentStock,

            after:
                newStock

        });

    }


    // ----------------------------------------------------
    // APPLY STOCK CHANGES
    // ----------------------------------------------------

    for (
        const operation of operations
    ) {

        await setProductStock(
            operation.product.id,
            operation.after
        );


        const isMoreSold =
            operation.difference > 0;


        await saveStockHistory({

            productId:
                operation.product.id,

            productName:
                operation.product.name,

            barcode:
                operation.product.barcode ||
                "",

            type:
                isMoreSold
                    ? "remove"
                    : "add",

            reason:
                "bill_edit",

            quantity:
                Math.abs(
                    operation.difference
                ),

            unit:
                operation.product.unit ||
                "",

            stockBefore:
                operation.before,

            stockAfter:
                operation.after,

            billId:
                billId,

            invoiceNumber:
                invoice,

            date:
                getToday(),

            note:
                isMoreSold
                    ? "Extra quantity after bill edit"
                    : "Stock returned after bill edit",

            createdAt:
                Date.now()

        });

    }

}


// ============================================================
// PRODUCT QUANTITY MAP
// ============================================================

function createProductQuantityMap(
    items
) {

    const map =
        {};


    normalizeItems(items)
        .forEach(
            item => {

                if (
                    item.manual ||
                    !item.productId
                ) {

                    return;

                }


                if (
                    !map[
                        item.productId
                    ]
                ) {

                    map[
                        item.productId
                    ] = 0;

                }


                map[
                    item.productId
                ] +=
                    safeNumber(
                        item.quantity
                    );

            }
        );


    return map;

}


// ============================================================
// CUSTOMER TOTALS AFTER BILL SAVE / EDIT
// ============================================================

async function refreshCustomersAfterBillSave(
    savedBill,
    oldBill
) {

    const affectedPhones =
        new Set();


    const newPhone =
        normalizePhone(
            savedBill.customer?.phone
        );


    if (newPhone) {

        affectedPhones.add(
            newPhone
        );

    }


    const oldPhone =
        normalizePhone(
            oldBill?.customer?.phone
        );


    if (oldPhone) {

        affectedPhones.add(
            oldPhone
        );

    }


    const projectedBills =
        allBills
            .filter(
                bill =>
                    bill.id !==
                    savedBill.id
            );


    projectedBills.push(
        savedBill
    );


    for (
        const phone of affectedPhones
    ) {

        await rebuildCustomerFromBills(
            phone,
            projectedBills
        );

    }

}


// ============================================================
// REBUILD CUSTOMER DATA
// ============================================================

async function rebuildCustomerFromBills(
    phone,
    bills
) {

    const customerBills =
        bills.filter(
            bill =>

                bill.status !==
                    "cancelled"

                &&

                normalizePhone(
                    bill.customer?.phone
                ) ===
                    phone

        );


    const existingCustomer =
        await getCustomerByPhone(
            phone
        );


    // No bills remain for this customer
    if (
        customerBills.length ===
        0
    ) {

        if (existingCustomer) {

            await updateCustomer(
                existingCustomer.id,
                {

                    totalBills:
                        0,

                    totalPurchase:
                        0,

                    lastPurchaseDate:
                        "",

                    updatedAt:
                        Date.now()

                }
            );

        }


        return;

    }


    customerBills.sort(
        (a, b) =>
            Number(
                a.createdAt || 0
            ) -
            Number(
                b.createdAt || 0
            )
    );


    const firstBill =
        customerBills[0];


    const lastBill =
        customerBills[
            customerBills.length - 1
        ];


    const totalPurchase =
        customerBills.reduce(
            (total, bill) =>

                total +
                safeNumber(
                    bill.grandTotal
                ),

            0
        );


    const latestDetails =
        lastBill.customer ||
        firstBill.customer;


    const customerData = {

        name:
            latestDetails.name || "",

        phone:
            phone,

        email:
            latestDetails.email || "",

        address:
            latestDetails.address || "",

        totalBills:
            customerBills.length,

        totalPurchase:
            totalPurchase,

        firstPurchaseDate:
            firstBill.date || "",

        lastPurchaseDate:
            lastBill.date || "",

        updatedAt:
            Date.now()

    };


    if (existingCustomer) {

        await updateCustomer(
            existingCustomer.id,
            customerData
        );

    } else {

        const customerId =
            generateId(
                "customers"
            );


        await saveCustomer(
            customerId,
            {

                id:
                    customerId,

                ...customerData,

                createdAt:
                    Date.now()

            }
        );

    }

}


// ============================================================
// REVISION SNAPSHOT
// ============================================================

function createRevisionSnapshot(
    bill
) {

    return {

        invoiceNumber:
            bill.invoiceNumber || "",

        customer:
            bill.customer || {},

        items:
            normalizeItems(
                bill.items
            ),

        subtotal:
            safeNumber(
                bill.subtotal
            ),

        gst:
            safeNumber(
                bill.gst
            ),

        billDiscount:
            safeNumber(
                bill.billDiscount
            ),

        billDiscountType:
            bill.billDiscountType ||
            "amount",

        packingCharge:
            safeNumber(
                bill.packingCharge
            ),

        deliveryCharge:
            safeNumber(
                bill.deliveryCharge
            ),

        otherCharge:
            safeNumber(
                bill.otherCharge
            ),

        grandTotal:
            safeNumber(
                bill.grandTotal
            ),

        paymentMethod:
            bill.paymentMethod ||
            "cash",

        status:
            bill.status ||
            "completed",

        revision:
            safeNumber(
                bill.revision
            ),

        savedAt:
            Date.now()

    };

}


// ============================================================
// SAVE BUTTON
// ============================================================

if (saveBillButton) {

    saveBillButton.addEventListener(
        "click",
        () => {

            finalizeBill(
                false
            );

        }
    );

}


// ============================================================
// SAVE & PRINT
// ============================================================

if (savePrintButton) {

    savePrintButton.addEventListener(
        "click",
        () => {

            finalizeBill(
                true
            );

        }
    );

}


// ============================================================
// HOLD BILL
// ============================================================

if (holdBillButton) {

    holdBillButton.addEventListener(
        "click",
        async () => {

            if (
                billItems.length ===
                0
            ) {

                showMessage(
                    "Nothing to hold.",
                    "error"
                );

                return;

            }


            try {

                await saveHeldBill({

                    customer: {

                        name:
                            customerName.value.trim(),

                        phone:
                            normalizePhone(
                                customerPhone.value
                            ),

                        email:
                            customerEmail.value.trim(),

                        address:
                            customerAddress.value.trim()

                    },

                    items:
                        billItems.map(
                            item => ({
                                ...item
                            })
                        ),

                    totals:
                        calculateBillTotals(),

                    paymentMethod:
                        paymentMethod.value,

                    createdAt:
                        Date.now()

                });


                showMessage(
                    "Bill put on hold.",
                    "success"
                );


                resetBilling();


            } catch (error) {

                console.error(
                    "Hold bill error:",
                    error
                );


                showMessage(
                    "Could not hold bill.",
                    "error"
                );

            }

        }
    );

}


// ============================================================
// WHATSAPP E-BILL
// ============================================================

if (eBillButton) {

    eBillButton.addEventListener(
        "click",
        () => {

            if (
                billItems.length ===
                0
            ) {

                showMessage(
                    "Add items before creating E-Bill.",
                    "error"
                );

                return;

            }


            let phone =
                normalizePhone(
                    customerPhone.value
                );


            if (!phone) {

                showMessage(
                    "Enter customer mobile number.",
                    "error"
                );

                return;

            }


            if (
                phone.length === 10
            ) {

                phone =
                    "91" +
                    phone;

            }


            const totals =
                calculateBillTotals();


            const message =
                createEBillText(
                    totals
                );


            const whatsappUrl =
                "https://wa.me/" +
                phone +
                "?text=" +
                encodeURIComponent(
                    message
                );


            window.open(
                whatsappUrl,
                "_blank"
            );

        }
    );

}


// ============================================================
// CREATE E-BILL
// ============================================================

function createEBillText(
    totals
) {

    let text =
        "AURA PREMIUM NUTS\n";

    text +=
        "Premium Dry Fruits & Nuts\n";

    text +=
        "-----------------------------\n";

    text +=
        "Customer: " +
        (
            customerName.value.trim() ||
            "-"
        ) +
        "\n";

    text +=
        "Mobile: " +
        (
            normalizePhone(
                customerPhone.value
            ) ||
            "-"
        ) +
        "\n";

    text +=
        "-----------------------------\n";


    billItems.forEach(
        item => {

            const result =
                calculateItem(
                    item
                );


            text +=
                item.name +
                "\n";


            text +=
                formatStock(
                    item.quantity
                ) +
                " " +
                item.unit +
                " × ₹" +
                formatMoney(
                    item.rate
                ) +
                " = ₹" +
                formatMoney(
                    result.total
                ) +
                "\n";

        }
    );


    text +=
        "-----------------------------\n";


    text +=
        "Subtotal: ₹" +
        formatMoney(
            totals.subtotal
        ) +
        "\n";


    if (
        totals.discount >
        0
    ) {

        text +=
            "Discount: -₹" +
            formatMoney(
                totals.discount
            ) +
            "\n";

    }


    if (
        totals.gstTotal >
        0
    ) {

        text +=
            "GST: ₹" +
            formatMoney(
                totals.gstTotal
            ) +
            "\n";

    }


    if (
        totals.packing >
        0
    ) {

        text +=
            "Packing: ₹" +
            formatMoney(
                totals.packing
            ) +
            "\n";

    }


    if (
        totals.delivery >
        0
    ) {

        text +=
            "Delivery: ₹" +
            formatMoney(
                totals.delivery
            ) +
            "\n";

    }


    text +=
        "GRAND TOTAL: ₹" +
        formatMoney(
            totals.total
        ) +
        "\n";


    text +=
        "-----------------------------\n";


    text +=
        "Thank you for shopping with AURA Premium Nuts.";


    return text;

}


// ============================================================
// PRINT BILL
// ============================================================

function printBill(
    bill
) {

    const printWindow =
        window.open(
            "",
            "_blank"
        );


    if (!printWindow) {

        showMessage(
            "Allow popups to print bill.",
            "error"
        );

        return;

    }


    const items =
        normalizeItems(
            bill.items
        );


    let rows =
        "";


    items.forEach(
        item => {

            const result =
                calculateItem(
                    item
                );


            rows +=
                "<tr>" +

                    "<td>" +
                    escapeHtml(
                        item.name
                    ) +
                    "</td>" +

                    "<td>" +
                    formatStock(
                        item.quantity
                    ) +
                    " " +
                    escapeHtml(
                        item.unit
                    ) +
                    "</td>" +

                    "<td>₹" +
                    formatMoney(
                        item.rate
                    ) +
                    "</td>" +

                    "<td>₹" +
                    formatMoney(
                        result.total
                    ) +
                    "</td>" +

                "</tr>";

        }
    );


    printWindow.document.write(

        "<!DOCTYPE html>" +

        "<html>" +

        "<head>" +

            "<meta charset='UTF-8'>" +

            "<title>" +
            escapeHtml(
                bill.invoiceNumber
            ) +
            "</title>" +

            "<style>" +

                "body{" +
                    "font-family:Arial,sans-serif;" +
                    "color:#111;" +
                    "padding:20px;" +
                    "max-width:850px;" +
                    "margin:auto;" +
                "}" +

                "h1{" +
                    "text-align:center;" +
                    "margin-bottom:3px;" +
                "}" +

                ".subtitle{" +
                    "text-align:center;" +
                    "margin-bottom:22px;" +
                "}" +

                ".info{" +
                    "display:grid;" +
                    "grid-template-columns:1fr 1fr;" +
                    "gap:6px 20px;" +
                "}" +

                "table{" +
                    "width:100%;" +
                    "border-collapse:collapse;" +
                    "margin-top:20px;" +
                "}" +

                "th,td{" +
                    "padding:9px;" +
                    "border-bottom:1px solid #ddd;" +
                    "text-align:left;" +
                "}" +

                ".summary{" +
                    "margin-top:20px;" +
                    "margin-left:auto;" +
                    "max-width:330px;" +
                "}" +

                ".line{" +
                    "display:flex;" +
                    "justify-content:space-between;" +
                    "padding:5px 0;" +
                "}" +

                ".total{" +
                    "font-size:21px;" +
                    "font-weight:bold;" +
                    "border-top:2px solid #111;" +
                    "margin-top:8px;" +
                    "padding-top:10px;" +
                "}" +

                ".thanks{" +
                    "text-align:center;" +
                    "margin-top:35px;" +
                "}" +

                "@media print{" +
                    "body{" +
                        "padding:0;" +
                    "}" +
                "}" +

            "</style>" +

        "</head>" +

        "<body>" +

            "<h1>AURA PREMIUM NUTS</h1>" +

            "<div class='subtitle'>" +
                "Premium Dry Fruits & Nuts" +
            "</div>" +

            "<div class='info'>" +

                "<div>" +
                    "<strong>Invoice:</strong> " +
                    escapeHtml(
                        bill.invoiceNumber
                    ) +
                "</div>" +

                "<div>" +
                    "<strong>Date:</strong> " +
                    escapeHtml(
                        bill.date || ""
                    ) +
                "</div>" +

                "<div>" +
                    "<strong>Customer:</strong> " +
                    escapeHtml(
                        bill.customer?.name || ""
                    ) +
                "</div>" +

                "<div>" +
                    "<strong>Mobile:</strong> " +
                    escapeHtml(
                        bill.customer?.phone || ""
                    ) +
                "</div>" +

                "<div>" +
                    "<strong>Payment:</strong> " +
                    escapeHtml(
                        bill.paymentMethod || ""
                    ) +
                "</div>" +

                "<div>" +
                    "<strong>Revision:</strong> " +
                    safeNumber(
                        bill.revision
                    ) +
                "</div>" +

            "</div>" +

            "<table>" +

                "<thead>" +

                    "<tr>" +

                        "<th>Product</th>" +
                        "<th>Qty / Weight</th>" +
                        "<th>Rate</th>" +
                        "<th>Total</th>" +

                    "</tr>" +

                "</thead>" +

                "<tbody>" +
                    rows +
                "</tbody>" +

            "</table>" +

            "<div class='summary'>" +

                "<div class='line'>" +
                    "<span>Subtotal</span>" +
                    "<strong>₹" +
                    formatMoney(
                        bill.subtotal
                    ) +
                    "</strong>" +
                "</div>" +

                "<div class='line'>" +
                    "<span>GST</span>" +
                    "<strong>₹" +
                    formatMoney(
                        bill.gst
                    ) +
                    "</strong>" +
                "</div>" +

                "<div class='line'>" +
                    "<span>Discount</span>" +
                    "<strong>-₹" +
                    formatMoney(
                        bill.billDiscount
                    ) +
                    "</strong>" +
                "</div>" +

                "<div class='line'>" +
                    "<span>Packing</span>" +
                    "<strong>₹" +
                    formatMoney(
                        bill.packingCharge
                    ) +
                    "</strong>" +
                "</div>" +

                "<div class='line'>" +
                    "<span>Delivery</span>" +
                    "<strong>₹" +
                    formatMoney(
                        bill.deliveryCharge
                    ) +
                    "</strong>" +
                "</div>" +

                "<div class='line total'>" +

                    "<span>Grand Total</span>" +

                    "<strong>₹" +
                    formatMoney(
                        bill.grandTotal
                    ) +
                    "</strong>" +

                "</div>" +

            "</div>" +

            "<div class='thanks'>" +
                "Thank you for shopping with AURA Premium Nuts" +
            "</div>" +

            "<script>" +
                "window.onload=function(){" +
                    "window.print();" +
                "};" +
            "<\/script>" +

        "</body>" +

        "</html>"

    );


    printWindow.document.close();

}


// ============================================================
// LOAD BILL FOR EDITING
// ============================================================

async function loadBillForEditing(
    billId
) {

    try {

        const bill =
            await getBill(
                billId
            );


        if (!bill) {

            showMessage(
                "Bill not found.",
                "error"
            );

            return;

        }


        if (
            bill.status ===
            "cancelled"
        ) {

            showMessage(
                "Cancelled bill cannot be edited.",
                "error"
            );

            return;

        }


        currentEditingBillId =
            bill.id;


        originalEditingBill =
            deepCopy(
                bill
            );


        billItems =
            normalizeItems(
                bill.items
            )
            .map(
                item => ({
                    ...item
                })
            );


        customerPhone.value =
            bill.customer?.phone || "";

        customerName.value =
            bill.customer?.name || "";

        customerEmail.value =
            bill.customer?.email || "";

        customerAddress.value =
            bill.customer?.address || "";


        billDiscount.value =
            safeNumber(
                bill.billDiscount
            );


        billDiscountType.value =
            bill.billDiscountType ||
            "amount";


        packingCharge.value =
            safeNumber(
                bill.packingCharge
            );


        deliveryCharge.value =
            safeNumber(
                bill.deliveryCharge
            );


        otherCharge.value =
            safeNumber(
                bill.otherCharge
            );


        paymentMethod.value =
            bill.paymentMethod ||
            "cash";


        invoiceNumber.textContent =
            bill.invoiceNumber ||
            "";


        invoiceDate.textContent =
            bill.date ||
            "";


        renderBillItems();


        if (
            typeof window.openPage ===
            "function"
        ) {

            window.openPage(
                "billingPage"
            );

        }


        showMessage(
            "Bill loaded. You are editing " +
            (
                bill.invoiceNumber ||
                ""
            ),
            "success"
        );


    } catch (error) {

        console.error(
            "Edit bill load error:",
            error
        );


        showMessage(
            "Could not load bill.",
            "error"
        );

    }

}


// ============================================================
// REALTIME BILLS
// ============================================================

listenBills(
    bills => {

        allBills =
            bills.sort(
                (a, b) =>

                    Number(
                        b.createdAt || 0
                    ) -

                    Number(
                        a.createdAt || 0
                    )
            );


        renderBills(
            allBills
        );

    }
);


// ============================================================
// RENDER BILLS
// ============================================================

function renderBills(
    bills
) {

    if (!billsTableBody) {

        return;

    }


    if (
        bills.length ===
        0
    ) {

        billsTableBody.innerHTML =
            "<tr>" +
            "<td colspan='7'>" +
            "No invoices found." +
            "</td>" +
            "</tr>";


        return;

    }


    billsTableBody.innerHTML =
        "";


    bills.forEach(
        bill => {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML =

                "<td>" +
                    escapeHtml(
                        bill.invoiceNumber || "-"
                    ) +
                    "<br>" +
                    "<small>" +
                    "Rev " +
                    safeNumber(
                        bill.revision
                    ) +
                    "</small>" +
                "</td>" +

                "<td>" +
                    escapeHtml(
                        bill.date || "-"
                    ) +
                "</td>" +

                "<td>" +
                    escapeHtml(
                        bill.customer?.name || "-"
                    ) +
                    "<br>" +
                    "<small>" +
                    escapeHtml(
                        bill.customer?.phone || ""
                    ) +
                    "</small>" +
                "</td>" +

                "<td>" +
                    escapeHtml(
                        bill.paymentMethod || "-"
                    ) +
                "</td>" +

                "<td>" +
                    "₹" +
                    formatMoney(
                        bill.grandTotal
                    ) +
                "</td>" +

                "<td>" +
                    escapeHtml(
                        bill.status || "completed"
                    ) +
                "</td>" +

                "<td>" +

                    "<button " +
                    "class='secondary-btn edit-old-bill' " +
                    "data-id='" +
                    escapeAttribute(
                        bill.id
                    ) +
                    "'" +
                    ">" +
                    "Edit" +
                    "</button> " +

                    "<button " +
                    "class='secondary-btn print-old-bill' " +
                    "data-id='" +
                    escapeAttribute(
                        bill.id
                    ) +
                    "'" +
                    ">" +
                    "Print" +
                    "</button>" +

                "</td>";


            billsTableBody.appendChild(
                row
            );

        }
    );


    attachBillHistoryEvents();

}


// ============================================================
// BILL HISTORY BUTTON EVENTS
// ============================================================

function attachBillHistoryEvents() {

    document
        .querySelectorAll(
            ".edit-old-bill"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        loadBillForEditing(
                            button.dataset.id
                        );

                    }
                );

            }
        );


    document
        .querySelectorAll(
            ".print-old-bill"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const bill =
                            allBills.find(
                                item =>
                                    item.id ===
                                    button.dataset.id
                            );


                        if (bill) {

                            printBill(
                                bill
                            );

                        }

                    }
                );

            }
        );

}


// ============================================================
// REALTIME CUSTOMERS
// ============================================================

listenCustomers(
    customers => {

        allCustomers =
            customers;


        renderCustomers(
            customers
        );

    }
);


// ============================================================
// RENDER CUSTOMERS
// ============================================================

function renderCustomers(
    customers
) {

    if (!customersTableBody) {

        return;

    }


    const billedCustomers =
        customers.filter(
            customer =>
                safeNumber(
                    customer.totalBills
                ) > 0
        );


    if (
        billedCustomers.length ===
        0
    ) {

        customersTableBody.innerHTML =
            "<tr>" +
            "<td colspan='6'>" +
            "No billed customers." +
            "</td>" +
            "</tr>";


        return;

    }


    customersTableBody.innerHTML =
        "";


    billedCustomers.forEach(
        customer => {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML =

                "<td>" +
                    escapeHtml(
                        customer.name || "-"
                    ) +
                "</td>" +

                "<td>" +
                    escapeHtml(
                        customer.phone || "-"
                    ) +
                "</td>" +

                "<td>" +
                    safeNumber(
                        customer.totalBills
                    ) +
                "</td>" +

                "<td>" +
                    "₹" +
                    formatMoney(
                        customer.totalPurchase
                    ) +
                "</td>" +

                "<td>" +
                    escapeHtml(
                        customer.lastPurchaseDate || "-"
                    ) +
                "</td>" +

                "<td>" +

                    "<button " +
                    "class='secondary-btn customer-history-btn' " +
                    "data-phone='" +
                    escapeAttribute(
                        customer.phone
                    ) +
                    "'" +
                    ">" +
                    "History" +
                    "</button>" +

                "</td>";


            customersTableBody.appendChild(
                row
            );

        }
    );


    attachCustomerHistoryEvents();

}


// ============================================================
// CUSTOMER HISTORY BUTTONS
// ============================================================

function attachCustomerHistoryEvents() {

    document
        .querySelectorAll(
            ".customer-history-btn"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        openCustomerHistory(
                            button.dataset.phone
                        );

                    }
                );

            }
        );

}


// ============================================================
// CUSTOMER HISTORY
// ============================================================

function openCustomerHistory(
    phone
) {

    const cleanPhone =
        normalizePhone(
            phone
        );


    const customer =
        allCustomers.find(
            item =>
                normalizePhone(
                    item.phone
                ) ===
                cleanPhone
        );


    if (!customer) {

        return;

    }


    const historyName =
        document.getElementById(
            "historyCustomerName"
        );

    const historyPhone =
        document.getElementById(
            "historyCustomerPhone"
        );

    const historyBillCount =
        document.getElementById(
            "historyBillCount"
        );

    const historyPurchaseTotal =
        document.getElementById(
            "historyPurchaseTotal"
        );

    const body =
        document.getElementById(
            "customerHistoryBody"
        );


    historyName.textContent =
        customer.name || "";

    historyPhone.textContent =
        customer.phone || "";

    historyBillCount.textContent =
        safeNumber(
            customer.totalBills
        );

    historyPurchaseTotal.textContent =
        "₹" +
        formatMoney(
            customer.totalPurchase
        );


    const customerBills =
        allBills.filter(
            bill =>
                normalizePhone(
                    bill.customer?.phone
                ) ===
                cleanPhone
        );


    body.innerHTML =
        "";


    if (
        customerBills.length ===
        0
    ) {

        body.innerHTML =
            "<tr>" +
            "<td colspan='5'>" +
            "No bill history." +
            "</td>" +
            "</tr>";

    } else {

        customerBills.forEach(
            bill => {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML =

                    "<td>" +
                        escapeHtml(
                            bill.invoiceNumber || "-"
                        ) +
                    "</td>" +

                    "<td>" +
                        escapeHtml(
                            bill.date || "-"
                        ) +
                    "</td>" +

                    "<td>" +
                        escapeHtml(
                            bill.paymentMethod || "-"
                        ) +
                    "</td>" +

                    "<td>" +
                        "₹" +
                        formatMoney(
                            bill.grandTotal
                        ) +
                    "</td>" +

                    "<td>" +

                        "<button " +
                        "class='secondary-btn history-print' " +
                        "data-id='" +
                        escapeAttribute(
                            bill.id
                        ) +
                        "'" +
                        ">" +
                        "Print" +
                        "</button>" +

                    "</td>";


                body.appendChild(
                    row
                );

            }
        );


        body
            .querySelectorAll(
                ".history-print"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            const bill =
                                allBills.find(
                                    item =>
                                        item.id ===
                                        button.dataset.id
                                );


                            if (bill) {

                                printBill(
                                    bill
                                );

                            }

                        }
                    );

                }
            );

    }


    if (
        typeof window.openModal ===
        "function"
    ) {

        window.openModal(
            "customerHistoryModal"
        );

    }

}


// ============================================================
// CUSTOMER SEARCH
// ============================================================

if (customerSearch) {

    customerSearch.addEventListener(
        "input",
        () => {

            const search =
                customerSearch
                    .value
                    .trim()
                    .toLowerCase();


            if (!search) {

                renderCustomers(
                    allCustomers
                );

                return;

            }


            const filtered =
                allCustomers.filter(
                    customer => {

                        return (

                            String(
                                customer.name || ""
                            )
                                .toLowerCase()
                                .includes(
                                    search
                                )

                            ||

                            String(
                                customer.phone || ""
                            )
                                .toLowerCase()
                                .includes(
                                    search
                                )

                        );

                    }
                );


            renderCustomers(
                filtered
            );

        }
    );

}


// ============================================================
// BILL SEARCH
// ============================================================

if (billSearch) {

    billSearch.addEventListener(
        "input",
        () => {

            const search =
                billSearch
                    .value
                    .trim()
                    .toLowerCase();


            if (!search) {

                renderBills(
                    allBills
                );

                return;

            }


            const filtered =
                allBills.filter(
                    bill => {

                        return (

                            String(
                                bill.invoiceNumber || ""
                            )
                                .toLowerCase()
                                .includes(
                                    search
                                )

                            ||

                            String(
                                bill.customer?.name || ""
                            )
                                .toLowerCase()
                                .includes(
                                    search
                                )

                            ||

                            String(
                                bill.customer?.phone || ""
                            )
                                .toLowerCase()
                                .includes(
                                    search
                                )

                        );

                    }
                );


            renderBills(
                filtered
            );

        }
    );

}


// ============================================================
// RESET BILLING
// ============================================================

function resetBilling() {

    billItems =
        [];


    currentEditingBillId =
        null;


    originalEditingBill =
        null;


    customerPhone.value =
        "";

    customerName.value =
        "";

    customerEmail.value =
        "";

    customerAddress.value =
        "";


    billDiscount.value =
        "0";

    billDiscountType.value =
        "amount";


    packingCharge.value =
        "0";

    deliveryCharge.value =
        "0";

    otherCharge.value =
        "0";


    paymentMethod.value =
        "cash";


    invoiceNumber.textContent =
        createInvoiceNumber();


    invoiceDate.textContent =
        new Date()
            .toLocaleDateString(
                "en-IN"
            );


    renderBillItems();

}


// ============================================================
// BUTTON DISABLE
// ============================================================

function setBillingButtonsDisabled(
    disabled
) {

    if (saveBillButton) {

        saveBillButton.disabled =
            disabled;

    }


    if (savePrintButton) {

        savePrintButton.disabled =
            disabled;

    }


    if (holdBillButton) {

        holdBillButton.disabled =
            disabled;

    }

}


// ============================================================
// NORMALIZE ITEMS
// ============================================================

function normalizeItems(
    items
) {

    if (Array.isArray(items)) {

        return items;

    }


    if (
        items &&
        typeof items ===
        "object"
    ) {

        return Object.values(
            items
        );

    }


    return [];

}


// ============================================================
// UTILITIES
// ============================================================

function safeNumber(
    value
) {

    const number =
        Number(
            value
        );


    return Number.isFinite(
        number
    )
        ? number
        : 0;

}


function formatMoney(
    value
) {

    return safeNumber(
        value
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

    return safeNumber(
        value
    ).toLocaleString(
        "en-IN",
        {
            maximumFractionDigits:
                3
        }
    );

}


function normalizePhone(
    value
) {

    return String(
        value || ""
    ).replace(
        /\D/g,
        ""
    );

}


function getToday() {

    const now =
        new Date();


    const year =
        now.getFullYear();


    const month =
        String(
            now.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            now.getDate()
        ).padStart(
            2,
            "0"
        );


    return (
        year +
        "-" +
        month +
        "-" +
        day
    );

}


function createItemId() {

    return (
        "ITEM-" +
        Date.now() +
        "-" +
        Math.floor(
            Math.random() *
            10000
        )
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
            value ?? ""
        );


    return div.innerHTML;

}


function escapeAttribute(
    value
) {

    return String(
        value ?? ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#39;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        );

}


function deepCopy(
    object
) {

    return JSON.parse(
        JSON.stringify(
            object
        )
    );

}


function showMessage(
    message,
    type = "success"
) {

    if (
        typeof window.showToast ===
        "function"
    ) {

        window.showToast(
            message,
            type
        );

    } else {

        console.log(
            message
        );

    }

}


// ============================================================
// GLOBAL FUNCTIONS
// ============================================================

window.addProductToBill =
    addProductToBill;


window.printAuraBill =
    printBill;


window.loadAuraBillForEditing =
    loadBillForEditing;


window.getCurrentBillItems =
    function () {

        return billItems;

    };


// ============================================================
// INITIAL
// ============================================================

if (invoiceNumber) {

    invoiceNumber.textContent =
        createInvoiceNumber();

}


if (invoiceDate) {

    invoiceDate.textContent =
        new Date()
            .toLocaleDateString(
                "en-IN"
            );

}


renderBillItems();


console.log(
    "AURA Complete Billing System Ready."
);