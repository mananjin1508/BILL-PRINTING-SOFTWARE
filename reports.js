// =====================================================
// AURA PREMIUM NUTS
// REPORTS.JS
// =====================================================

import {

    listenBills,
    listenPurchases,
    listenExpenses,
    listenCustomers,
    listenProducts

} from "./firebase.js";


// =====================================================
// STATE
// =====================================================

let allBills = [];
let allPurchases = [];
let allExpenses = [];
let allCustomers = [];
let allProducts = [];


// =====================================================
// DOM
// =====================================================

// DASHBOARD

const todaySales =
    document.getElementById(
        "todaySales"
    );

const todayBillCount =
    document.getElementById(
        "todayBillCount"
    );

const monthSales =
    document.getElementById(
        "monthSales"
    );

const monthPurchases =
    document.getElementById(
        "monthPurchases"
    );

const monthExpenses =
    document.getElementById(
        "monthExpenses"
    );

const grossProfit =
    document.getElementById(
        "grossProfit"
    );

const netProfit =
    document.getElementById(
        "netProfit"
    );

const totalCustomers =
    document.getElementById(
        "totalCustomers"
    );

const lowStockCount =
    document.getElementById(
        "lowStockCount"
    );

const recentBillsBody =
    document.getElementById(
        "recentBillsBody"
    );

const lowStockList =
    document.getElementById(
        "lowStockList"
    );


// REPORT PAGE

const reportMonth =
    document.getElementById(
        "reportMonth"
    );

const reportSales =
    document.getElementById(
        "reportSales"
    );

const reportCOGS =
    document.getElementById(
        "reportCOGS"
    );

const reportPurchases =
    document.getElementById(
        "reportPurchases"
    );

const reportExpenses =
    document.getElementById(
        "reportExpenses"
    );

const reportGrossProfit =
    document.getElementById(
        "reportGrossProfit"
    );

const reportNetProfit =
    document.getElementById(
        "reportNetProfit"
    );

const reportBillCount =
    document.getElementById(
        "reportBillCount"
    );

const reportCustomerCount =
    document.getElementById(
        "reportCustomerCount"
    );

const productReportBody =
    document.getElementById(
        "productReportBody"
    );

const printReportButton =
    document.getElementById(
        "printReportButton"
    );


// =====================================================
// REALTIME LISTENERS
// =====================================================

listenBills(
    bills => {

        allBills =
            bills;

        refreshReports();

    }
);


listenPurchases(
    purchases => {

        allPurchases =
            purchases;

        refreshReports();

    }
);


listenExpenses(
    expenses => {

        allExpenses =
            expenses;

        refreshReports();

    }
);


listenCustomers(
    customers => {

        allCustomers =
            customers;

        refreshReports();

    }
);


listenProducts(
    products => {

        allProducts =
            products;

        refreshReports();

    }
);


// =====================================================
// REFRESH ALL REPORTS
// =====================================================

function refreshReports() {

    updateDashboard();

    updateMonthlyReport();

}


// =====================================================
// DATE HELPERS
// =====================================================

function getTodayString() {

    return new Date()
        .toISOString()
        .split("T")[0];

}


function getCurrentMonthString() {

    return new Date()
        .toISOString()
        .slice(0, 7);

}


function getRecordMonth(
    record
) {

    if (
        record.date
    ) {

        return String(
            record.date
        ).slice(
            0,
            7
        );

    }


    if (
        record.createdAt
    ) {

        return new Date(
            Number(
                record.createdAt
            )
        )
            .toISOString()
            .slice(
                0,
                7
            );

    }


    return "";

}


// =====================================================
// DASHBOARD
// =====================================================

function updateDashboard() {

    const today =
        getTodayString();

    const currentMonth =
        getCurrentMonthString();


    // ---------------------------------------------
    // TODAY BILLS
    // ---------------------------------------------

    const todayBills =
        allBills.filter(
            bill =>

                bill.status !== "cancelled"

                &&

                String(
                    bill.date ||
                    ""
                ) ===
                today

        );


    const todaySalesAmount =
        todayBills.reduce(
            (
                total,
                bill
            ) => {

                return (
                    total +
                    Number(
                        bill.grandTotal ||
                        0
                    )
                );

            },
            0
        );


    if (
        todaySales
    ) {

        todaySales.textContent =
            "₹" +
            formatMoney(
                todaySalesAmount
            );

    }


    if (
        todayBillCount
    ) {

        todayBillCount.textContent =
            todayBills.length +
            (
                todayBills.length === 1
                    ? " Bill"
                    : " Bills"
            );

    }


    // ---------------------------------------------
    // CURRENT MONTH REPORT
    // ---------------------------------------------

    const monthlyData =
        calculateMonth(
            currentMonth
        );


    if (
        monthSales
    ) {

        monthSales.textContent =
            "₹" +
            formatMoney(
                monthlyData.sales
            );

    }


    if (
        monthPurchases
    ) {

        monthPurchases.textContent =
            "₹" +
            formatMoney(
                monthlyData.purchases
            );

    }


    if (
        monthExpenses
    ) {

        monthExpenses.textContent =
            "₹" +
            formatMoney(
                monthlyData.expenses
            );

    }


    if (
        grossProfit
    ) {

        grossProfit.textContent =
            "₹" +
            formatMoney(
                monthlyData.grossProfit
            );

    }


    if (
        netProfit
    ) {

        netProfit.textContent =
            "₹" +
            formatMoney(
                monthlyData.netProfit
            );

    }


    if (
        totalCustomers
    ) {

        totalCustomers.textContent =
            allCustomers.length;

    }


    // ---------------------------------------------
    // LOW STOCK
    // ---------------------------------------------

    const lowProducts =
        allProducts.filter(
            product => {

                const stock =
                    Number(
                        product.stock ||
                        0
                    );

                const limit =
                    Number(
                        product.lowStockLimit ||
                        0
                    );


                return (
                    stock <=
                    limit
                );

            }
        );


    if (
        lowStockCount
    ) {

        lowStockCount.textContent =
            lowProducts.length;

    }


    renderLowStock(
        lowProducts
    );


    renderRecentBills();

}


// =====================================================
// CALCULATE MONTH
// =====================================================

function calculateMonth(
    month
) {

    const bills =
        allBills.filter(
            bill =>

                bill.status !== "cancelled"

                &&

                getRecordMonth(
                    bill
                ) ===
                month

        );


    const purchases =
        allPurchases.filter(
            purchase =>

                getRecordMonth(
                    purchase
                ) ===
                month

        );


    const expenses =
        allExpenses.filter(
            expense =>

                getRecordMonth(
                    expense
                ) ===
                month

        );


    // ---------------------------------------------
    // SALES
    // ---------------------------------------------

    const sales =
        bills.reduce(
            (
                total,
                bill
            ) =>

                total +
                Number(
                    bill.grandTotal ||
                    0
                ),

            0
        );


    // ---------------------------------------------
    // COGS
    // ---------------------------------------------

    let cogs =
        0;


    bills.forEach(
        bill => {

            const items =
                Array.isArray(
                    bill.items
                )
                    ? bill.items
                    : Object.values(
                        bill.items ||
                        {}
                    );


            items.forEach(
                item => {

                    if (
                        item.manual
                    ) {

                        return;

                    }


                    const quantity =
                        Number(
                            item.quantity ||
                            0
                        );


                    const purchasePrice =
                        Number(
                            item.purchasePrice ||
                            0
                        );


                    cogs +=
                        quantity *
                        purchasePrice;

                }
            );

        }
    );


    // ---------------------------------------------
    // PURCHASE TOTAL
    // ---------------------------------------------

    const purchaseTotal =
        purchases.reduce(
            (
                total,
                purchase
            ) =>

                total +
                Number(
                    purchase.total ||
                    0
                ),

            0
        );


    // ---------------------------------------------
    // EXPENSE TOTAL
    // ---------------------------------------------

    const expenseTotal =
        expenses.reduce(
            (
                total,
                expense
            ) =>

                total +
                Number(
                    expense.amount ||
                    0
                ),

            0
        );


    const gross =
        sales -
        cogs;


    const net =
        gross -
        expenseTotal;


    // ---------------------------------------------
    // UNIQUE CUSTOMERS
    // ---------------------------------------------

    const customerPhones =
        new Set();


    bills.forEach(
        bill => {

            const phone =
                String(
                    bill.customer?.phone ||
                    ""
                ).trim();


            if (
                phone
            ) {

                customerPhones.add(
                    phone
                );

            }

        }
    );


    return {

        bills,
        sales,
        cogs,
        purchases:
            purchaseTotal,

        expenses:
            expenseTotal,

        grossProfit:
            gross,

        netProfit:
            net,

        billCount:
            bills.length,

        customerCount:
            customerPhones.size

    };

}


// =====================================================
// MONTHLY REPORT PAGE
// =====================================================

function updateMonthlyReport() {

    if (
        !reportMonth
    ) {

        return;

    }


    const month =
        reportMonth.value ||
        getCurrentMonthString();


    const data =
        calculateMonth(
            month
        );


    if (
        reportSales
    ) {

        reportSales.textContent =
            "₹" +
            formatMoney(
                data.sales
            );

    }


    if (
        reportCOGS
    ) {

        reportCOGS.textContent =
            "₹" +
            formatMoney(
                data.cogs
            );

    }


    if (
        reportPurchases
    ) {

        reportPurchases.textContent =
            "₹" +
            formatMoney(
                data.purchases
            );

    }


    if (
        reportExpenses
    ) {

        reportExpenses.textContent =
            "₹" +
            formatMoney(
                data.expenses
            );

    }


    if (
        reportGrossProfit
    ) {

        reportGrossProfit.textContent =
            "₹" +
            formatMoney(
                data.grossProfit
            );

    }


    if (
        reportNetProfit
    ) {

        reportNetProfit.textContent =
            "₹" +
            formatMoney(
                data.netProfit
            );

    }


    if (
        reportBillCount
    ) {

        reportBillCount.textContent =
            data.billCount;

    }


    if (
        reportCustomerCount
    ) {

        reportCustomerCount.textContent =
            data.customerCount;

    }


    renderProductReport(
        month,
        data.bills
    );

}


// =====================================================
// REPORT MONTH CHANGE
// =====================================================

if (
    reportMonth
) {

    reportMonth
        .addEventListener(
            "change",
            updateMonthlyReport
        );

}


// =====================================================
// PRODUCT-WISE SALES REPORT
// =====================================================

function renderProductReport(
    month,
    bills
) {

    if (
        !productReportBody
    ) {

        return;

    }


    const productMap =
        {};


    bills.forEach(
        bill => {

            const items =
                Array.isArray(
                    bill.items
                )
                    ? bill.items
                    : Object.values(
                        bill.items ||
                        {}
                    );


            items.forEach(
                item => {

                    const key =
                        item.productId ||
                        (
                            "manual-" +
                            String(
                                item.name ||
                                "item"
                            )
                        );


                    if (
                        !productMap[
                            key
                        ]
                    ) {

                        productMap[
                            key
                        ] = {

                            name:
                                item.name ||
                                "Unnamed Item",

                            unit:
                                item.unit ||
                                "",

                            sold:
                                0,

                            revenue:
                                0,

                            cost:
                                0

                        };

                    }


                    const quantity =
                        Number(
                            item.quantity ||
                            0
                        );


                    const calculated =
                        calculateBillItem(
                            item
                        );


                    productMap[
                        key
                    ].sold +=
                        quantity;


                    productMap[
                        key
                    ].revenue +=
                        calculated.total;


                    productMap[
                        key
                    ].cost +=

                        quantity *

                        Number(
                            item.purchasePrice ||
                            0
                        );

                }
            );

        }
    );


    // ---------------------------------------------
    // PURCHASED QUANTITY
    // ---------------------------------------------

    allPurchases
        .filter(
            purchase =>
                getRecordMonth(
                    purchase
                ) ===
                month
        )
        .forEach(
            purchase => {

                const key =
                    purchase.productId;


                if (
                    !key
                ) {

                    return;

                }


                if (
                    !productMap[
                        key
                    ]
                ) {

                    productMap[
                        key
                    ] = {

                        name:
                            purchase.productName ||
                            "Product",

                        unit:
                            purchase.unit ||
                            "",

                        sold:
                            0,

                        purchased:
                            0,

                        revenue:
                            0,

                        cost:
                            0

                    };

                }


                productMap[
                    key
                ].purchased =
                    Number(
                        productMap[
                            key
                        ].purchased ||
                        0
                    )

                    +

                    Number(
                        purchase.quantity ||
                        0
                    );

            }
        );


    const rows =
        Object.values(
            productMap
        )
        .sort(
            (
                a,
                b
            ) =>

                Number(
                    b.revenue ||
                    0
                )

                -

                Number(
                    a.revenue ||
                    0
                )

        );


    if (
        rows.length === 0
    ) {

        productReportBody.innerHTML = `

            <tr>

                <td colspan="6">

                    No sales data for this month.

                </td>

            </tr>

        `;


        return;

    }


    productReportBody.innerHTML =
        "";


    rows.forEach(
        item => {

            const profit =
                Number(
                    item.revenue ||
                    0
                )

                -

                Number(
                    item.cost ||
                    0
                );


            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>

                    ${escapeHtml(
                        item.name
                    )}

                </td>


                <td>

                    ${formatStock(
                        item.purchased ||
                        0
                    )}

                    ${escapeHtml(
                        item.unit
                    )}

                </td>


                <td>

                    ${formatStock(
                        item.sold ||
                        0
                    )}

                    ${escapeHtml(
                        item.unit
                    )}

                </td>


                <td>

                    ₹${formatMoney(
                        item.revenue
                    )}

                </td>


                <td>

                    ₹${formatMoney(
                        item.cost
                    )}

                </td>


                <td>

                    ₹${formatMoney(
                        profit
                    )}

                </td>

            `;


            productReportBody
                .appendChild(
                    row
                );

        }
    );

}


// =====================================================
// BILL ITEM CALCULATION
// =====================================================

function calculateBillItem(
    item
) {

    const quantity =
        Number(
            item.quantity ||
            0
        );

    const rate =
        Number(
            item.rate ||
            0
        );

    const discount =
        Number(
            item.discount ||
            0
        );

    const gstPercent =
        Number(
            item.gst ||
            0
        );


    let base =
        quantity *
        rate;


    base =
        Math.max(
            0,
            base -
            discount
        );


    const gst =
        base *
        gstPercent /
        100;


    return {

        base,

        gst,

        total:
            base +
            gst

    };

}


// =====================================================
// RECENT BILLS
// =====================================================

function renderRecentBills() {

    if (
        !recentBillsBody
    ) {

        return;

    }


    const bills =
        [...allBills]
            .filter(
                bill =>
                    bill.status !==
                    "cancelled"
            )
            .sort(
                (
                    a,
                    b
                ) =>

                    Number(
                        b.createdAt ||
                        0
                    )

                    -

                    Number(
                        a.createdAt ||
                        0
                    )
            )
            .slice(
                0,
                6
            );


    if (
        bills.length === 0
    ) {

        recentBillsBody.innerHTML = `

            <tr>

                <td colspan="4">

                    No bills yet.

                </td>

            </tr>

        `;


        return;

    }


    recentBillsBody.innerHTML =
        "";


    bills.forEach(
        bill => {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>

                    ${escapeHtml(
                        bill.invoiceNumber ||
                        "-"
                    )}

                </td>


                <td>

                    ${escapeHtml(
                        bill.customer?.name ||
                        "-"
                    )}

                </td>


                <td>

                    ₹${formatMoney(
                        bill.grandTotal
                    )}

                </td>


                <td>

                    ${escapeHtml(
                        bill.time ||
                        "-"
                    )}

                </td>

            `;


            recentBillsBody
                .appendChild(
                    row
                );

        }
    );

}


// =====================================================
// LOW STOCK LIST
// =====================================================

function renderLowStock(
    products
) {

    if (
        !lowStockList
    ) {

        return;

    }


    if (
        products.length === 0
    ) {

        lowStockList.innerHTML = `

            <p class="empty-text">

                No low stock products.

            </p>

        `;


        return;

    }


    lowStockList.innerHTML =
        "";


    products
        .sort(
            (
                a,
                b
            ) =>

                Number(
                    a.stock ||
                    0
                )

                -

                Number(
                    b.stock ||
                    0
                )
        )
        .slice(
            0,
            8
        )
        .forEach(
            product => {

                const div =
                    document.createElement(
                        "div"
                    );


                div.className =
                    "low-stock-item";


                div.innerHTML = `

                    <div>

                        <strong>

                            ${escapeHtml(
                                product.name ||
                                "-"
                            )}

                        </strong>

                        <span>

                            ${escapeHtml(
                                product.barcode ||
                                ""
                            )}

                        </span>

                    </div>


                    <b>

                        ${formatStock(
                            product.stock
                        )}

                        ${escapeHtml(
                            product.unit ||
                            ""
                        )}

                    </b>

                `;


                lowStockList
                    .appendChild(
                        div
                    );

            }
        );

}


// =====================================================
// PRINT MONTHLY REPORT
// =====================================================

if (
    printReportButton
) {

    printReportButton
        .addEventListener(
            "click",
            () => {

                printMonthlyReport();

            }
        );

}


// =====================================================
// PRINT REPORT FUNCTION
// =====================================================

function printMonthlyReport() {

    const month =
        reportMonth?.value ||
        getCurrentMonthString();


    const data =
        calculateMonth(
            month
        );


    const printWindow =
        window.open(
            "",
            "_blank"
        );


    if (
        !printWindow
    ) {

        window.showToast(
            "Allow popups to print report.",
            "error"
        );

        return;

    }


    const monthText =
        formatMonth(
            month
        );


    printWindow.document.write(`

        <!DOCTYPE html>

        <html>

        <head>

            <meta charset="UTF-8">

            <title>
                AURA Monthly Report
            </title>


            <style>

                body {

                    font-family:
                        Arial,
                        sans-serif;

                    color: #111;

                    padding: 30px;

                }


                h1,
                h2 {

                    text-align: center;

                }


                h1 {

                    margin-bottom: 4px;

                }


                h2 {

                    font-size: 18px;

                    font-weight: normal;

                    margin-top: 0;

                    margin-bottom: 30px;

                }


                .grid {

                    display: grid;

                    grid-template-columns:
                        repeat(2, 1fr);

                    gap: 12px;

                }


                .card {

                    border:
                        1px solid #ccc;

                    padding: 15px;

                    border-radius: 8px;

                }


                .card span {

                    display: block;

                    color: #666;

                    font-size: 12px;

                }


                .card strong {

                    display: block;

                    margin-top: 6px;

                    font-size: 20px;

                }


                .footer {

                    margin-top: 35px;

                    text-align: center;

                    color: #666;

                    font-size: 12px;

                }

            </style>

        </head>


        <body>

            <h1>
                AURA PREMIUM NUTS
            </h1>

            <h2>
                Monthly Business Report -
                ${escapeHtml(
                    monthText
                )}
            </h2>


            <div class="grid">

                <div class="card">

                    <span>
                        Total Sales
                    </span>

                    <strong>
                        ₹${formatMoney(
                            data.sales
                        )}
                    </strong>

                </div>


                <div class="card">

                    <span>
                        Cost of Goods Sold
                    </span>

                    <strong>
                        ₹${formatMoney(
                            data.cogs
                        )}
                    </strong>

                </div>


                <div class="card">

                    <span>
                        Purchases
                    </span>

                    <strong>
                        ₹${formatMoney(
                            data.purchases
                        )}
                    </strong>

                </div>


                <div class="card">

                    <span>
                        Operating Expenses
                    </span>

                    <strong>
                        ₹${formatMoney(
                            data.expenses
                        )}
                    </strong>

                </div>


                <div class="card">

                    <span>
                        Gross Profit
                    </span>

                    <strong>
                        ₹${formatMoney(
                            data.grossProfit
                        )}
                    </strong>

                </div>


                <div class="card">

                    <span>
                        Estimated Net Profit
                    </span>

                    <strong>
                        ₹${formatMoney(
                            data.netProfit
                        )}
                    </strong>

                </div>


                <div class="card">

                    <span>
                        Total Bills
                    </span>

                    <strong>
                        ${data.billCount}
                    </strong>

                </div>


                <div class="card">

                    <span>
                        Unique Customers
                    </span>

                    <strong>
                        ${data.customerCount}
                    </strong>

                </div>

            </div>


            <div class="footer">

                Generated by AURA Premium Nuts
                Billing & Inventory System

            </div>


            <script>

                window.onload =
                    function () {

                        window.print();

                    };

            <\/script>

        </body>

        </html>

    `);


    printWindow.document.close();

}


// =====================================================
// FORMAT MONTH
// =====================================================

function formatMonth(
    value
) {

    if (
        !value
    ) {

        return "";

    }


    const parts =
        value.split(
            "-"
        );


    const date =
        new Date(
            Number(
                parts[0]
            ),
            Number(
                parts[1]
            ) - 1,
            1
        );


    return date
        .toLocaleDateString(
            "en-IN",
            {
                month: "long",
                year: "numeric"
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
// DEFAULT MONTH
// =====================================================

if (
    reportMonth &&
    !reportMonth.value
) {

    reportMonth.value =
        getCurrentMonthString();

}


// =====================================================
// READY
// =====================================================

console.log(
    "AURA Reports System Ready."
);