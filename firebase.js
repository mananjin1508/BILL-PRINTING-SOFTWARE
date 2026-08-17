// ============================================================
// AURA PREMIUM NUTS
// FINAL FIREBASE.JS
// Firebase Realtime Database
// ============================================================

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";


import {
    getDatabase,
    ref,
    set,
    push,
    update,
    remove,
    get,
    onValue,
    query,
    orderByChild,
    equalTo,
    runTransaction
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js";


// ============================================================
// FIREBASE CONFIG
// ============================================================
// YAHAN APNA ORIGINAL FIREBASE CONFIG HI RAKHNA
// ============================================================

const firebaseConfig = {

    apiKey: "PASTE_YOUR_API_KEY",

    authDomain:
        "YOUR_PROJECT.firebaseapp.com",

    databaseURL:
        "https://YOUR_PROJECT-default-rtdb.firebaseio.com",

    projectId:
        "YOUR_PROJECT_ID",

    storageBucket:
        "YOUR_PROJECT.appspot.com",

    messagingSenderId:
        "YOUR_SENDER_ID",

    appId:
        "YOUR_APP_ID"

};


// ============================================================
// INITIALIZE
// ============================================================

const app =
    initializeApp(
        firebaseConfig
    );


const database =
    getDatabase(app);


// ============================================================
// MAIN REFERENCES
// ============================================================

const productsRef =
    ref(
        database,
        "products"
    );


const customersRef =
    ref(
        database,
        "customers"
    );


const billsRef =
    ref(
        database,
        "bills"
    );


const purchasesRef =
    ref(
        database,
        "purchases"
    );


const expensesRef =
    ref(
        database,
        "expenses"
    );


const stockHistoryRef =
    ref(
        database,
        "stockHistory"
    );


const heldBillsRef =
    ref(
        database,
        "heldBills"
    );


const settingsRef =
    ref(
        database,
        "settings"
    );


const suppliersRef =
    ref(
        database,
        "suppliers"
    );


// ============================================================
// GENERATE ID
// ============================================================

function generateId(path) {

    const newRef =
        push(
            ref(
                database,
                path
            )
        );


    return newRef.key;

}


// ============================================================
// SAFE NUMBER
// ============================================================

function safeNumber(value) {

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


// ============================================================
// PRODUCTS
// ============================================================

async function saveProduct(
    productId,
    data
) {

    await set(
        ref(
            database,
            "products/" +
            productId
        ),
        data
    );

}


async function updateProduct(
    productId,
    data
) {

    await update(
        ref(
            database,
            "products/" +
            productId
        ),
        data
    );

}


async function deleteProduct(
    productId
) {

    await remove(
        ref(
            database,
            "products/" +
            productId
        )
    );

}


async function getProductById(
    productId
) {

    const snapshot =
        await get(
            ref(
                database,
                "products/" +
                productId
            )
        );


    if (
        !snapshot.exists()
    ) {

        return null;

    }


    return {

        id:
            snapshot.key,

        ...snapshot.val()

    };

}


// ============================================================
// PRODUCT BY BARCODE
// ============================================================

async function getProductByBarcode(
    barcode
) {

    const cleanBarcode =
        String(
            barcode || ""
        ).trim();


    if (
        !cleanBarcode
    ) {

        return null;

    }


    const barcodeQuery =
        query(

            productsRef,

            orderByChild(
                "barcode"
            ),

            equalTo(
                cleanBarcode
            )

        );


    const snapshot =
        await get(
            barcodeQuery
        );


    if (
        !snapshot.exists()
    ) {

        return null;

    }


    let foundProduct =
        null;


    snapshot.forEach(
        childSnapshot => {

            if (
                foundProduct
            ) {

                return;

            }


            foundProduct = {

                id:
                    childSnapshot.key,

                ...childSnapshot.val()

            };

        }
    );


    return foundProduct;

}


// ============================================================
// PRODUCTS REALTIME
// ============================================================

function listenProducts(
    callback
) {

    return onValue(
        productsRef,
        snapshot => {

            const products =
                [];


            snapshot.forEach(
                childSnapshot => {

                    products.push({

                        id:
                            childSnapshot.key,

                        ...childSnapshot.val()

                    });

                }
            );


            callback(
                products
            );

        }
    );

}


// ============================================================
// EXACT STOCK SET
// ============================================================

async function setProductStock(
    productId,
    newStock
) {

    const value =
        Math.max(
            0,
            safeNumber(
                newStock
            )
        );


    await update(
        ref(
            database,
            "products/" +
            productId
        ),
        {

            stock:
                value,

            updatedAt:
                Date.now()

        }
    );

}


// ============================================================
// ATOMIC STOCK CHANGE
// ============================================================
// delta:
// +10 = add 10
// -2  = remove 2
//
// Transaction concurrent billing ke liye safer hai.
// ============================================================

async function changeProductStock(
    productId,
    delta,
    allowNegative = false
) {

    const stockReference =
        ref(
            database,
            "products/" +
            productId +
            "/stock"
        );


    let insufficientStock =
        false;


    const result =
        await runTransaction(
            stockReference,
            currentValue => {

                const currentStock =
                    safeNumber(
                        currentValue
                    );


                const requestedChange =
                    safeNumber(
                        delta
                    );


                const nextStock =
                    currentStock +
                    requestedChange;


                if (
                    !allowNegative &&
                    nextStock < 0
                ) {

                    insufficientStock =
                        true;


                    return;

                }


                return nextStock;

            }
        );


    if (
        !result.committed
    ) {

        if (
            insufficientStock
        ) {

            throw new Error(
                "Insufficient stock."
            );

        }


        throw new Error(
            "Stock transaction was not completed."
        );

    }


    await update(
        ref(
            database,
            "products/" +
            productId
        ),
        {

            updatedAt:
                Date.now()

        }
    );


    return safeNumber(
        result.snapshot.val()
    );

}


// ============================================================
// PURCHASES
// ============================================================

async function savePurchase(
    data
) {

    const purchaseReference =
        push(
            purchasesRef
        );


    const purchaseData = {

        ...data,

        id:
            purchaseReference.key,

        createdAt:
            data.createdAt ||
            Date.now()

    };


    await set(
        purchaseReference,
        purchaseData
    );


    return purchaseReference.key;

}


function listenPurchases(
    callback
) {

    return onValue(
        purchasesRef,
        snapshot => {

            const purchases =
                [];


            snapshot.forEach(
                childSnapshot => {

                    purchases.push({

                        id:
                            childSnapshot.key,

                        ...childSnapshot.val()

                    });

                }
            );


            callback(
                purchases
            );

        }
    );

}


// ============================================================
// STOCK HISTORY
// ============================================================

async function saveStockHistory(
    data
) {

    const historyReference =
        push(
            stockHistoryRef
        );


    const historyData = {

        ...data,

        id:
            historyReference.key,

        createdAt:
            data.createdAt ||
            Date.now()

    };


    await set(
        historyReference,
        historyData
    );


    return historyReference.key;

}


function listenStockHistory(
    callback
) {

    return onValue(
        stockHistoryRef,
        snapshot => {

            const history =
                [];


            snapshot.forEach(
                childSnapshot => {

                    history.push({

                        id:
                            childSnapshot.key,

                        ...childSnapshot.val()

                    });

                }
            );


            callback(
                history
            );

        }
    );

}


// ============================================================
// BILLS
// ============================================================

async function saveBill(
    billId,
    data
) {

    await set(
        ref(
            database,
            "bills/" +
            billId
        ),
        data
    );

}


async function updateBill(
    billId,
    data
) {

    await update(
        ref(
            database,
            "bills/" +
            billId
        ),
        data
    );

}


async function getBill(
    billId
) {

    const snapshot =
        await get(
            ref(
                database,
                "bills/" +
                billId
            )
        );


    if (
        !snapshot.exists()
    ) {

        return null;

    }


    return {

        id:
            snapshot.key,

        ...snapshot.val()

    };

}


function listenBills(
    callback
) {

    return onValue(
        billsRef,
        snapshot => {

            const bills =
                [];


            snapshot.forEach(
                childSnapshot => {

                    bills.push({

                        id:
                            childSnapshot.key,

                        ...childSnapshot.val()

                    });

                }
            );


            callback(
                bills
            );

        }
    );

}


// ============================================================
// CUSTOMERS
// ============================================================

async function saveCustomer(
    customerId,
    data
) {

    await set(
        ref(
            database,
            "customers/" +
            customerId
        ),
        data
    );

}


async function updateCustomer(
    customerId,
    data
) {

    await update(
        ref(
            database,
            "customers/" +
            customerId
        ),
        data
    );

}


async function getCustomer(
    customerId
) {

    const snapshot =
        await get(
            ref(
                database,
                "customers/" +
                customerId
            )
        );


    if (
        !snapshot.exists()
    ) {

        return null;

    }


    return {

        id:
            snapshot.key,

        ...snapshot.val()

    };

}


// ============================================================
// CUSTOMER BY PHONE
// ============================================================

async function getCustomerByPhone(
    phone
) {

    const cleanPhone =
        String(
            phone || ""
        ).replace(
            /\D/g,
            ""
        );


    if (
        !cleanPhone
    ) {

        return null;

    }


    const customerQuery =
        query(

            customersRef,

            orderByChild(
                "phone"
            ),

            equalTo(
                cleanPhone
            )

        );


    const snapshot =
        await get(
            customerQuery
        );


    if (
        !snapshot.exists()
    ) {

        return null;

    }


    let foundCustomer =
        null;


    snapshot.forEach(
        childSnapshot => {

            if (
                foundCustomer
            ) {

                return;

            }


            foundCustomer = {

                id:
                    childSnapshot.key,

                ...childSnapshot.val()

            };

        }
    );


    return foundCustomer;

}


function listenCustomers(
    callback
) {

    return onValue(
        customersRef,
        snapshot => {

            const customers =
                [];


            snapshot.forEach(
                childSnapshot => {

                    customers.push({

                        id:
                            childSnapshot.key,

                        ...childSnapshot.val()

                    });

                }
            );


            callback(
                customers
            );

        }
    );

}


// ============================================================
// EXPENSES
// ============================================================

async function saveExpense(
    data
) {

    const expenseReference =
        push(
            expensesRef
        );


    const expenseData = {

        ...data,

        id:
            expenseReference.key,

        createdAt:
            data.createdAt ||
            Date.now()

    };


    await set(
        expenseReference,
        expenseData
    );


    return expenseReference.key;

}


async function updateExpense(
    expenseId,
    data
) {

    await update(
        ref(
            database,
            "expenses/" +
            expenseId
        ),
        data
    );

}


async function deleteExpense(
    expenseId
) {

    await remove(
        ref(
            database,
            "expenses/" +
            expenseId
        )
    );

}


function listenExpenses(
    callback
) {

    return onValue(
        expensesRef,
        snapshot => {

            const expenses =
                [];


            snapshot.forEach(
                childSnapshot => {

                    expenses.push({

                        id:
                            childSnapshot.key,

                        ...childSnapshot.val()

                    });

                }
            );


            callback(
                expenses
            );

        }
    );

}


// ============================================================
// HELD BILLS
// ============================================================

async function saveHeldBill(
    data
) {

    const heldReference =
        push(
            heldBillsRef
        );


    const heldBill = {

        ...data,

        id:
            heldReference.key,

        heldAt:
            Date.now()

    };


    await set(
        heldReference,
        heldBill
    );


    return heldReference.key;

}


async function deleteHeldBill(
    heldBillId
) {

    await remove(
        ref(
            database,
            "heldBills/" +
            heldBillId
        )
    );

}


function listenHeldBills(
    callback
) {

    return onValue(
        heldBillsRef,
        snapshot => {

            const heldBills =
                [];


            snapshot.forEach(
                childSnapshot => {

                    heldBills.push({

                        id:
                            childSnapshot.key,

                        ...childSnapshot.val()

                    });

                }
            );


            callback(
                heldBills
            );

        }
    );

}


// ============================================================
// SETTINGS
// ============================================================

async function saveSettings(
    data
) {

    await set(
        settingsRef,
        data
    );

}


function listenSettings(
    callback
) {

    return onValue(
        settingsRef,
        snapshot => {

            if (
                snapshot.exists()
            ) {

                callback(
                    snapshot.val()
                );

            } else {

                callback(
                    null
                );

            }

        }
    );

}


// ============================================================
// SUPPLIERS
// ============================================================

async function saveSupplier(
    data
) {

    const supplierReference =
        push(
            suppliersRef
        );


    const supplierData = {

        ...data,

        id:
            supplierReference.key,

        createdAt:
            data.createdAt ||
            Date.now()

    };


    await set(
        supplierReference,
        supplierData
    );


    return supplierReference.key;

}


function listenSuppliers(
    callback
) {

    return onValue(
        suppliersRef,
        snapshot => {

            const suppliers =
                [];


            snapshot.forEach(
                childSnapshot => {

                    suppliers.push({

                        id:
                            childSnapshot.key,

                        ...childSnapshot.val()

                    });

                }
            );


            callback(
                suppliers
            );

        }
    );

}


// ============================================================
// EXPORT
// ============================================================

export {

    app,
    database,

    ref,
    set,
    push,
    update,
    remove,
    get,
    onValue,
    query,
    orderByChild,
    equalTo,
    runTransaction,

    productsRef,
    customersRef,
    billsRef,
    purchasesRef,
    expensesRef,
    stockHistoryRef,
    heldBillsRef,
    settingsRef,
    suppliersRef,

    generateId,

    saveProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    getProductByBarcode,
    listenProducts,

    setProductStock,
    changeProductStock,

    savePurchase,
    listenPurchases,

    saveStockHistory,
    listenStockHistory,

    saveBill,
    updateBill,
    getBill,
    listenBills,

    saveCustomer,
    updateCustomer,
    getCustomer,
    getCustomerByPhone,
    listenCustomers,

    saveExpense,
    updateExpense,
    deleteExpense,
    listenExpenses,

    saveHeldBill,
    deleteHeldBill,
    listenHeldBills,

    saveSettings,
    listenSettings,

    saveSupplier,
    listenSuppliers

};


// ============================================================
// READY
// ============================================================

console.log(
    "AURA Firebase System Ready."
);