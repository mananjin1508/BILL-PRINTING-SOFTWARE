// =====================================================
// AURA PREMIUM NUTS
// BARCODE.JS
//
// FEATURES
// - Phone rear camera scanning
// - Barcode registration
// - Barcode billing lookup
// - USB barcode scanner
// - Bluetooth barcode scanner
// - Manual barcode typing
// =====================================================


import {

    generateId,

    saveProduct,

    getProductByBarcode,

    listenProducts

} from "./firebase.js";


// =====================================================
// DOM
// =====================================================

const registerBarcode =
    document.getElementById(
        "registerBarcode"
    );

const scanRegisterBarcode =
    document.getElementById(
        "scanRegisterBarcode"
    );

const registerCameraBox =
    document.getElementById(
        "registerCameraBox"
    );

const closeRegisterCamera =
    document.getElementById(
        "closeRegisterCamera"
    );


const billingBarcodeInput =
    document.getElementById(
        "billingBarcodeInput"
    );

const openCameraScanner =
    document.getElementById(
        "openCameraScanner"
    );

const billingCameraBox =
    document.getElementById(
        "billingCameraBox"
    );

const closeBillingCamera =
    document.getElementById(
        "closeBillingCamera"
    );


const saveProductButton =
    document.getElementById(
        "saveProductButton"
    );


const productName =
    document.getElementById(
        "productName"
    );

const productCategory =
    document.getElementById(
        "productCategory"
    );

const productBrand =
    document.getElementById(
        "productBrand"
    );

const productUnit =
    document.getElementById(
        "productUnit"
    );

const purchasePrice =
    document.getElementById(
        "purchasePrice"
    );

const sellingPrice =
    document.getElementById(
        "sellingPrice"
    );

const productMRP =
    document.getElementById(
        "productMRP"
    );

const productGST =
    document.getElementById(
        "productGST"
    );

const openingStock =
    document.getElementById(
        "openingStock"
    );

const lowStockLimit =
    document.getElementById(
        "lowStockLimit"
    );

const productSupplier =
    document.getElementById(
        "productSupplier"
    );

const productPurchaseDate =
    document.getElementById(
        "productPurchaseDate"
    );

const productDetails =
    document.getElementById(
        "productDetails"
    );


// =====================================================
// SCANNER VARIABLES
// =====================================================

let registerScanner = null;

let billingScanner = null;

let registerScannerRunning = false;

let billingScannerRunning = false;

let lastBillingCode = "";

let lastBillingScanTime = 0;


// =====================================================
// SUPPORTED BARCODE FORMATS
// =====================================================

function getSupportedFormats() {

    return [

        Html5QrcodeSupportedFormats.EAN_13,

        Html5QrcodeSupportedFormats.EAN_8,

        Html5QrcodeSupportedFormats.UPC_A,

        Html5QrcodeSupportedFormats.UPC_E,

        Html5QrcodeSupportedFormats.CODE_128,

        Html5QrcodeSupportedFormats.CODE_39,

        Html5QrcodeSupportedFormats.CODE_93,

        Html5QrcodeSupportedFormats.ITF

    ];

}


// =====================================================
// REGISTER CAMERA
// =====================================================

async function startRegisterScanner() {

    try {

        if (
            registerScannerRunning
        ) {

            return;
        }


        registerCameraBox
            .classList
            .remove(
                "hidden"
            );


        registerScanner =
            new Html5Qrcode(
                "registerReader",
                {
                    formatsToSupport:
                        getSupportedFormats()
                }
            );


        await registerScanner.start(

            {
                facingMode:
                    "environment"
            },

            {
                fps: 10,

                qrbox: {
                    width: 280,
                    height: 130
                },

                aspectRatio:
                    1.777778
            },

            async decodedText => {

                const barcode =
                    String(
                        decodedText
                    ).trim();


                if (
                    !barcode
                ) {

                    return;
                }


                registerBarcode.value =
                    barcode;


                if (
                    window.showToast
                ) {

                    window.showToast(
                        "Barcode scanned: " +
                        barcode,
                        "success"
                    );
                }


                const existingProduct =
                    await getProductByBarcode(
                        barcode
                    );


                if (
                    existingProduct
                ) {

                    if (
                        window.showToast
                    ) {

                        window.showToast(
                            "This barcode is already registered.",
                            "error"
                        );
                    }

                } else {

                    if (
                        productName
                    ) {

                        productName.focus();

                    }

                }


                await stopRegisterScanner();

            },

            () => {

                // Ignore frame scanning errors.

            }

        );


        registerScannerRunning =
            true;


    } catch (error) {

        console.error(
            "Register scanner error:",
            error
        );


        registerCameraBox
            .classList
            .add(
                "hidden"
            );


        if (
            window.showToast
        ) {

            window.showToast(
                "Camera could not start. Check camera permission.",
                "error"
            );

        }

    }

}


// =====================================================
// STOP REGISTER CAMERA
// =====================================================

async function stopRegisterScanner() {

    try {

        if (
            registerScanner &&
            registerScannerRunning
        ) {

            await registerScanner.stop();

            await registerScanner.clear();

        }

    } catch (error) {

        console.log(
            "Register scanner stop:",
            error
        );

    }


    registerScanner =
        null;

    registerScannerRunning =
        false;


    if (
        registerCameraBox
    ) {

        registerCameraBox
            .classList
            .add(
                "hidden"
            );

    }

}


// =====================================================
// REGISTER SCANNER BUTTON
// =====================================================

if (
    scanRegisterBarcode
) {

    scanRegisterBarcode
        .addEventListener(
            "click",
            startRegisterScanner
        );

}


if (
    closeRegisterCamera
) {

    closeRegisterCamera
        .addEventListener(
            "click",
            stopRegisterScanner
        );

}


// =====================================================
// BILLING CAMERA
// =====================================================

async function startBillingScanner() {

    try {

        if (
            billingScannerRunning
        ) {

            return;

        }


        billingCameraBox
            .classList
            .remove(
                "hidden"
            );


        billingScanner =
            new Html5Qrcode(
                "billingReader",
                {
                    formatsToSupport:
                        getSupportedFormats()
                }
            );


        await billingScanner.start(

            {
                facingMode:
                    "environment"
            },

            {
                fps: 12,

                qrbox: {
                    width: 300,
                    height: 140
                },

                aspectRatio:
                    1.777778
            },

            async decodedText => {

                const barcode =
                    String(
                        decodedText
                    ).trim();


                if (
                    !barcode
                ) {

                    return;

                }


                const now =
                    Date.now();


                if (
                    barcode ===
                        lastBillingCode &&
                    now -
                        lastBillingScanTime <
                        1500
                ) {

                    return;

                }


                lastBillingCode =
                    barcode;

                lastBillingScanTime =
                    now;


                billingBarcodeInput.value =
                    barcode;


                await processBillingBarcode(
                    barcode
                );


                await stopBillingScanner();

            },

            () => {

                // Ignore individual frame failures.

            }

        );


        billingScannerRunning =
            true;


    } catch (error) {

        console.error(
            "Billing scanner error:",
            error
        );


        billingCameraBox
            .classList
            .add(
                "hidden"
            );


        if (
            window.showToast
        ) {

            window.showToast(
                "Camera could not start. Allow camera permission.",
                "error"
            );

        }

    }

}


// =====================================================
// STOP BILLING CAMERA
// =====================================================

async function stopBillingScanner() {

    try {

        if (
            billingScanner &&
            billingScannerRunning
        ) {

            await billingScanner.stop();

            await billingScanner.clear();

        }

    } catch (error) {

        console.log(
            "Billing scanner stop:",
            error
        );

    }


    billingScanner =
        null;

    billingScannerRunning =
        false;


    if (
        billingCameraBox
    ) {

        billingCameraBox
            .classList
            .add(
                "hidden"
            );

    }

}


// =====================================================
// BILL CAMERA BUTTONS
// =====================================================

if (
    openCameraScanner
) {

    openCameraScanner
        .addEventListener(
            "click",
            startBillingScanner
        );

}


if (
    closeBillingCamera
) {

    closeBillingCamera
        .addEventListener(
            "click",
            stopBillingScanner
        );

}


// =====================================================
// PROCESS BILLING BARCODE
// =====================================================

async function processBillingBarcode(
    barcode
) {

    const cleanBarcode =
        String(
            barcode || ""
        ).trim();


    if (
        !cleanBarcode
    ) {

        return;

    }


    try {

        const product =
            await getProductByBarcode(
                cleanBarcode
            );


        if (
            !product
        ) {

            if (
                window.showToast
            ) {

                window.showToast(
                    "Barcode not registered. Register product first.",
                    "error"
                );

            }


            return;

        }


        if (
            Number(
                product.stock || 0
            ) <= 0
        ) {

            if (
                window.showToast
            ) {

                window.showToast(
                    product.name +
                    " is out of stock.",
                    "error"
                );

            }


            return;

        }


        // -----------------------------------------
        // billing.js will create this function.
        // -----------------------------------------

        if (
            typeof window.addProductToBill ===
            "function"
        ) {

            window.addProductToBill(
                product
            );


            if (
                window.showToast
            ) {

                window.showToast(
                    product.name +
                    " added to bill.",
                    "success"
                );

            }

        } else {

            console.log(
                "Product found:",
                product
            );


            if (
                window.showToast
            ) {

                window.showToast(
                    "Product found. Billing engine will connect in next step.",
                    "success"
                );

            }

        }


        billingBarcodeInput.value =
            "";

        billingBarcodeInput.focus();


    } catch (error) {

        console.error(
            "Barcode lookup error:",
            error
        );


        if (
            window.showToast
        ) {

            window.showToast(
                "Could not find barcode.",
                "error"
            );

        }

    }

}


// =====================================================
// MANUAL BARCODE / HARDWARE SCANNER
// =====================================================
//
// Most USB/Bluetooth barcode scanners behave
// like keyboards:
//
// 8901234567890 + ENTER
//
// So when ENTER comes we search Firebase.
// =====================================================

if (
    billingBarcodeInput
) {

    billingBarcodeInput
        .addEventListener(
            "keydown",
            async event => {

                if (
                    event.key !==
                    "Enter"
                ) {

                    return;

                }


                event.preventDefault();


                const barcode =
                    billingBarcodeInput
                        .value
                        .trim();


                if (
                    !barcode
                ) {

                    return;

                }


                await processBillingBarcode(
                    barcode
                );

            }
        );

}


// =====================================================
// BARCODE REGISTRATION INPUT
// =====================================================

if (
    registerBarcode
) {

    registerBarcode
        .addEventListener(
            "keydown",
            async event => {

                if (
                    event.key !==
                    "Enter"
                ) {

                    return;

                }


                event.preventDefault();


                const barcode =
                    registerBarcode
                        .value
                        .trim();


                if (
                    !barcode
                ) {

                    return;

                }


                try {

                    const existingProduct =
                        await getProductByBarcode(
                            barcode
                        );


                    if (
                        existingProduct
                    ) {

                        if (
                            window.showToast
                        ) {

                            window.showToast(
                                "Barcode already registered to " +
                                existingProduct.name,
                                "error"
                            );

                        }

                    } else {

                        productName.focus();


                        if (
                            window.showToast
                        ) {

                            window.showToast(
                                "New barcode. Enter product details.",
                                "success"
                            );

                        }

                    }

                } catch (error) {

                    console.error(
                        error
                    );

                }

            }
        );

}


// =====================================================
// SAVE PRODUCT
// =====================================================

if (
    saveProductButton
) {

    saveProductButton
        .addEventListener(
            "click",
            async () => {

                const barcode =
                    registerBarcode
                        .value
                        .trim();


                const name =
                    productName
                        .value
                        .trim();


                const buyingPrice =
                    Number(
                        purchasePrice.value
                    );


                const salePrice =
                    Number(
                        sellingPrice.value
                    );


                // -----------------------------------------
                // VALIDATION
                // -----------------------------------------

                if (
                    !barcode
                ) {

                    window.showToast(
                        "Scan or enter barcode.",
                        "error"
                    );

                    registerBarcode.focus();

                    return;

                }


                if (
                    !name
                ) {

                    window.showToast(
                        "Enter product name.",
                        "error"
                    );

                    productName.focus();

                    return;

                }


                if (
                    buyingPrice < 0 ||
                    Number.isNaN(
                        buyingPrice
                    )
                ) {

                    window.showToast(
                        "Enter valid purchase price.",
                        "error"
                    );

                    return;

                }


                if (
                    salePrice <= 0 ||
                    Number.isNaN(
                        salePrice
                    )
                ) {

                    window.showToast(
                        "Enter valid selling price.",
                        "error"
                    );

                    return;

                }


                try {

                    saveProductButton.disabled =
                        true;

                    saveProductButton.textContent =
                        "Saving...";


                    const existingProduct =
                        await getProductByBarcode(
                            barcode
                        );


                    if (
                        existingProduct
                    ) {

                        window.showToast(
                            "This barcode is already registered.",
                            "error"
                        );


                        return;

                    }


                    const productId =
                        generateId(
                            "products"
                        );


                    const stock =
                        Number(
                            openingStock.value ||
                            0
                        );


                    const productData = {

                        id:
                            productId,

                        barcode:
                            barcode,

                        name:
                            name,

                        category:
                            productCategory.value,

                        brand:
                            productBrand.value.trim(),

                        unit:
                            productUnit.value,

                        purchasePrice:
                            buyingPrice,

                        sellingPrice:
                            salePrice,

                        mrp:
                            Number(
                                productMRP.value ||
                                0
                            ),

                        gst:
                            Number(
                                productGST.value ||
                                0
                            ),

                        stock:
                            stock,

                        openingStock:
                            stock,

                        lowStockLimit:
                            Number(
                                lowStockLimit.value ||
                                0
                            ),

                        supplier:
                            productSupplier.value.trim(),

                        purchaseDate:
                            productPurchaseDate.value,

                        details:
                            productDetails.value.trim(),

                        status:
                            "active",

                        createdAt:
                            Date.now(),

                        updatedAt:
                            Date.now()

                    };


                    await saveProduct(
                        productId,
                        productData
                    );


                    window.showToast(
                        "Product registered successfully.",
                        "success"
                    );


                    resetProductForm();


                } catch (error) {

                    console.error(
                        "Save product error:",
                        error
                    );


                    window.showToast(
                        "Product could not be saved.",
                        "error"
                    );

                } finally {

                    saveProductButton.disabled =
                        false;

                    saveProductButton.textContent =
                        "Save Product";

                }

            }
        );

}


// =====================================================
// RESET PRODUCT FORM
// =====================================================

function resetProductForm() {

    registerBarcode.value =
        "";

    productName.value =
        "";

    productCategory.value =
        "";

    productBrand.value =
        "AURA PREMIUM NUTS";

    productUnit.value =
        "kg";

    purchasePrice.value =
        "";

    sellingPrice.value =
        "";

    productMRP.value =
        "";

    productGST.value =
        "0";

    openingStock.value =
        "0";

    lowStockLimit.value =
        "5";

    productSupplier.value =
        "";

    productPurchaseDate.value =
        new Date()
            .toISOString()
            .split("T")[0];

    productDetails.value =
        "";


    registerBarcode.focus();

}


// =====================================================
// PRODUCT TABLE
// =====================================================

const productsTableBody =
    document.getElementById(
        "productsTableBody"
    );

const stockTableBody =
    document.getElementById(
        "stockTableBody"
    );

const purchaseProduct =
    document.getElementById(
        "purchaseProduct"
    );


let allProducts = [];


// =====================================================
// REAL TIME PRODUCTS
// =====================================================

listenProducts(
    products => {

        allProducts =
            products;


        renderProducts(
            products
        );


        renderStock(
            products
        );


        loadPurchaseProducts(
            products
        );

    }
);


// =====================================================
// RENDER PRODUCT TABLE
// =====================================================

function renderProducts(
    products
) {

    if (
        !productsTableBody
    ) {

        return;

    }


    if (
        products.length === 0
    ) {

        productsTableBody.innerHTML = `

            <tr>

                <td colspan="7">

                    No products registered.

                </td>

            </tr>

        `;


        return;

    }


    productsTableBody.innerHTML =
        "";


    products.forEach(
        product => {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>
                    ${escapeHtml(
                        product.barcode || "-"
                    )}
                </td>

                <td>
                    <strong>
                        ${escapeHtml(
                            product.name || "-"
                        )}
                    </strong>
                </td>

                <td>
                    ${escapeHtml(
                        product.category || "-"
                    )}
                </td>

                <td>
                    ₹${formatNumber(
                        product.purchasePrice
                    )}
                </td>

                <td>
                    ₹${formatNumber(
                        product.sellingPrice
                    )}
                </td>

                <td>
                    ${formatStock(
                        product.stock
                    )}
                    ${escapeHtml(
                        product.unit || ""
                    )}
                </td>

                <td>

                    <button
                        class="secondary-btn edit-product-btn"
                        data-id="${product.id}"
                    >
                        Edit
                    </button>

                </td>

            `;


            productsTableBody
                .appendChild(
                    row
                );

        }
    );

}


// =====================================================
// RENDER STOCK TABLE
// =====================================================

function renderStock(
    products
) {

    if (
        !stockTableBody
    ) {

        return;

    }


    if (
        products.length === 0
    ) {

        stockTableBody.innerHTML = `

            <tr>

                <td colspan="6">

                    No stock available.

                </td>

            </tr>

        `;


        return;

    }


    stockTableBody.innerHTML =
        "";


    products.forEach(
        product => {

            const stock =
                Number(
                    product.stock ||
                    0
                );


            const lowLimit =
                Number(
                    product.lowStockLimit ||
                    0
                );


            const lowStock =
                stock <=
                lowLimit;


            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>

                    ${escapeHtml(
                        product.name ||
                        "-"
                    )}

                </td>

                <td>

                    ${escapeHtml(
                        product.barcode ||
                        "-"
                    )}

                </td>

                <td>

                    ${formatStock(
                        stock
                    )}

                </td>

                <td>

                    ${escapeHtml(
                        product.unit ||
                        "-"
                    )}

                </td>

                <td>

                    ${
                        lowStock
                            ? "Low Stock"
                            : "OK"
                    }

                </td>

                <td>

                    <button
                        class="secondary-btn stock-btn"
                        data-id="${product.id}"
                    >
                        Manage Stock
                    </button>

                </td>

            `;


            stockTableBody
                .appendChild(
                    row
                );

        }
    );

}


// =====================================================
// PURCHASE PRODUCT SELECT
// =====================================================

function loadPurchaseProducts(
    products
) {

    if (
        !purchaseProduct
    ) {

        return;

    }


    const selected =
        purchaseProduct.value;


    purchaseProduct.innerHTML = `

        <option value="">

            Select Product

        </option>

    `;


    products.forEach(
        product => {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                product.id;


            option.textContent =
                product.name;


            purchaseProduct
                .appendChild(
                    option
                );

        }
    );


    if (
        selected
    ) {

        purchaseProduct.value =
            selected;

    }

}


// =====================================================
// PRODUCT SEARCH
// =====================================================

const productSearch =
    document.getElementById(
        "productSearch"
    );


if (
    productSearch
) {

    productSearch
        .addEventListener(
            "input",
            () => {

                const search =
                    productSearch
                        .value
                        .trim()
                        .toLowerCase();


                if (
                    !search
                ) {

                    renderProducts(
                        allProducts
                    );

                    return;

                }


                const filtered =
                    allProducts.filter(
                        product => {

                            return (

                                String(
                                    product.name ||
                                    ""
                                )
                                    .toLowerCase()
                                    .includes(
                                        search
                                    )

                                ||

                                String(
                                    product.barcode ||
                                    ""
                                )
                                    .toLowerCase()
                                    .includes(
                                        search
                                    )

                                ||

                                String(
                                    product.category ||
                                    ""
                                )
                                    .toLowerCase()
                                    .includes(
                                        search
                                    )

                            );

                        }
                    );


                renderProducts(
                    filtered
                );

            }
        );

}


// =====================================================
// GLOBAL PRODUCT CACHE
// =====================================================

window.auraProducts =
    allProducts;


// Keep global cache updated.

listenProducts(
    products => {

        window.auraProducts =
            products;

    }
);


// =====================================================
// HELPERS
// =====================================================

function formatNumber(
    value
) {

    return Number(
        value || 0
    ).toLocaleString(
        "en-IN",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );

}


function formatStock(
    value
) {

    return Number(
        value || 0
    ).toLocaleString(
        "en-IN",
        {
            maximumFractionDigits: 3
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
            value ?? ""
        );


    return div.innerHTML;

}


// =====================================================
// GLOBAL FUNCTIONS
// =====================================================

window.processBillingBarcode =
    processBillingBarcode;


console.log(
    "AURA Barcode System Ready."
);