// ===============================
// FINANCIAL APP
// ===============================

// ---------- DATA ----------

let income = Number(localStorage.getItem("income")) || 45000;
let goal = Number(localStorage.getItem("goal")) || 60000;
let expenses = Number(localStorage.getItem("expenses")) || 0;
let monthlyBudget =
    Number(localStorage.getItem("monthlyBudget")) || income;

let expenseHistory = [];

try {
    expenseHistory =
        JSON.parse(localStorage.getItem("expenseHistory")) || [];
} catch {
    expenseHistory = [];
}

let selectedCategory = "food";


// ---------- CATEGORIES ----------

const categoryNames = {
    food: "Еда",
    transport: "Транспорт",
    entertainment: "Развлечения",
    shopping: "Покупки",
    home: "Жильё",
    other: "Другое"
};

const categoryIcons = {
    food: "🍔",
    transport: "🚕",
    entertainment: "🎮",
    shopping: "🛒",
    home: "🏠",
    other: "📦"
};


// ---------- ELEMENTS ----------

const screens = {
    home: document.getElementById("home-screen"),
    analytics: document.getElementById("analytics-screen"),
    goals: document.getElementById("goals-screen"),
    settings: document.getElementById("settings-screen")
};

const navItems = document.querySelectorAll(".nav-item");

const modal = document.getElementById("expense-modal");


// ---------- HELPERS ----------

function formatMoney(value) {
    return Math.round(Number(value) || 0)
        .toLocaleString("ru-RU") + " ₽";
}


function saveData() {
    localStorage.setItem("income", income);
    localStorage.setItem("goal", goal);
    localStorage.setItem("expenses", expenses);
    localStorage.setItem("monthlyBudget", monthlyBudget);

    localStorage.setItem(
        "expenseHistory",
        JSON.stringify(expenseHistory)
    );
}


function getElement(id) {
    return document.getElementById(id);
}


// ---------- NAVIGATION ----------

function switchScreen(name) {
    Object.values(screens).forEach(screen => {
        if (screen) {
            screen.classList.remove("active");
        }
    });

    if (screens[name]) {
        screens[name].classList.add("active");
    }

    navItems.forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.screen === name
        );
    });
}


navItems.forEach(item => {
    item.addEventListener("click", () => {
        switchScreen(item.dataset.screen);
    });
});


// ---------- CALENDAR ----------

function getDaysInMonth() {
    const now = new Date();

    return new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0
    ).getDate();
}


function getCurrentDay() {
    return new Date().getDate();
}


function getTodayExpenses() {
    const today =
        "Сегодня, " +
        new Date().toLocaleDateString("ru-RU");

    return expenseHistory
        .filter(expense => expense.date === today)
        .reduce(
            (total, expense) =>
                total + Number(expense.amount || 0),
            0
        );
}


// ---------- SMART BUDGET ----------

function updateSmartBudget() {
    const daysInMonth = getDaysInMonth();
    const currentDay = getCurrentDay();

    const todayExpenses = getTodayExpenses();

    const remainingBudget =
        Math.max(monthlyBudget - expenses, 0);

    const remainingDays =
        Math.max(daysInMonth - currentDay + 1, 1);

    const dailyLimit =
        remainingBudget / remainingDays;

    const todayLeft =
        dailyLimit - todayExpenses;


    const dailyLimitElement = getElement("daily-limit");
    const todayExpensesElement = getElement("today-expenses");
    const todayLeftElement = getElement("today-left");
    const progressElement = getElement("daily-progress");
    const statusElement = getElement("budget-status");
    const messageElement = getElement("budget-message");


    if (dailyLimitElement) {
        dailyLimitElement.textContent =
            formatMoney(dailyLimit);
    }

    if (todayExpensesElement) {
        todayExpensesElement.textContent =
            formatMoney(todayExpenses);
    }

    if (todayLeftElement) {
        todayLeftElement.textContent =
            formatMoney(Math.max(todayLeft, 0));
    }


    const progress =
        dailyLimit > 0
            ? (todayExpenses / dailyLimit) * 100
            : 0;


    if (progressElement) {
        progressElement.style.width =
            Math.min(progress, 100) + "%";
    }


    if (statusElement && messageElement) {

        statusElement.className = "status-badge";


        if (todayExpenses > dailyLimit) {

            const over =
                todayExpenses - dailyLimit;

            statusElement.classList.add("danger");
            statusElement.textContent =
                "🔴 Перерасход";

            messageElement.textContent =
                `Ты превысил сегодняшний лимит на ${formatMoney(over)}.`;

        } else if (
            dailyLimit > 0 &&
            todayExpenses >= dailyLimit * 0.8
        ) {

            statusElement.classList.add("warning");
            statusElement.textContent =
                "🟡 Осторожно";

            messageElement.textContent =
                "Ты уже близко к дневному лимиту.";

        } else {

            statusElement.textContent =
                "🟢 Норма";

            messageElement.textContent =
                "Ты укладываешься в дневной лимит 👍";
        }
    }
}


// ---------- DASHBOARD ----------

function updateDashboard() {

    const balance =
        income - expenses;

    const percent =
        goal > 0
            ? (income / goal) * 100
            : 0;

    const progress =
        Math.min(Math.max(percent, 0), 100);

    const remaining =
        Math.max(goal - income, 0);


    const balanceElement = getElement("balance");
    const incomeElement = getElement("income");
    const expensesElement = getElement("expenses");
    const goalElement = getElement("goal");
    const goalPercentElement = getElement("goal-percent");
    const remainingElement = getElement("remaining");
    const progressElement = getElement("progress");

    if (balanceElement) {
        balanceElement.textContent =
            formatMoney(balance);
    }

    if (incomeElement) {
        incomeElement.textContent =
            formatMoney(income);
    }

    if (expensesElement) {
        expensesElement.textContent =
            formatMoney(expenses);
    }

    if (goalElement) {
        goalElement.textContent =
            formatMoney(goal);
    }

    if (goalPercentElement) {
        goalPercentElement.textContent =
            Math.round(percent) + "%";
    }

    if (remainingElement) {
        remainingElement.textContent =
            formatMoney(remaining);
    }

    if (progressElement) {
        progressElement.style.width =
            progress + "%";
    }


    const goalsMainValue =
        getElement("goals-main-value");

    const goalsProgress =
        getElement("goals-progress");

    const goalsPercent =
        getElement("goals-percent");


    if (goalsMainValue) {
        goalsMainValue.textContent =
            formatMoney(goal);
    }

    if (goalsProgress) {
        goalsProgress.style.width =
            progress + "%";
    }

    if (goalsPercent) {
        goalsPercent.textContent =
            Math.round(percent) + "%";
    }


    updateSmartBudget();
    updateAnalytics();
}


// ---------- EXPENSE LIST ----------

function renderExpenses() {

    const list =
        getElement("expenses-list");

    if (!list) {
        return;
    }


    list.innerHTML = "";


    if (!expenseHistory.length) {

        list.innerHTML = `
            <div class="expense-item">
                <div class="expense-info">
                    <strong>Пока нет расходов</strong>
                    <span>Добавь первый расход</span>
                </div>
            </div>
        `;

        return;
    }


    expenseHistory
        .slice()
        .reverse()
        .slice(0, 5)
        .forEach(expense => {

            const item =
                document.createElement("div");

            item.className =
                "expense-item";


            const icon =
                categoryIcons[expense.category] || "📦";

            const category =
                categoryNames[expense.category] || "Другое";


            item.innerHTML = `
                <div class="expense-icon">
                    ${icon}
                </div>

                <div class="expense-info">
                    <strong>${category}</strong>
                    <span>${expense.date}</span>
                </div>

                <strong>
                    −${formatMoney(expense.amount)}
                </strong>
            `;


            list.appendChild(item);
        });
}


// ---------- ANALYTICS ----------

function updateAnalytics() {

    const balance =
        income - expenses;

    const expensePercent =
        income > 0
            ? (expenses / income) * 100
            : 0;

    const savingPercent =
        income > 0
            ? (balance / income) * 100
            : 0;

    const days =
        getCurrentDay();

    const average =
        expenses / Math.max(days, 1);


    const analyticsBalance =
        getElement("analytics-balance");

    const analyticsSavingPercent =
        getElement("analytics-saving-percent");

    const analyticsIncome =
        getElement("analytics-income");

    const analyticsExpenses =
        getElement("analytics-expenses");

    const analyticsAverage =
        getElement("analytics-average");

    const analyticsExpensePercent =
        getElement("analytics-expense-percent");


    if (analyticsBalance) {
        analyticsBalance.textContent =
            formatMoney(balance);
    }

    if (analyticsSavingPercent) {
        analyticsSavingPercent.textContent =
            Math.round(savingPercent) +
            "% дохода осталось";
    }

    if (analyticsIncome) {
        analyticsIncome.textContent =
            formatMoney(income);
    }

    if (analyticsExpenses) {
        analyticsExpenses.textContent =
            formatMoney(expenses);
    }

    if (analyticsAverage) {
        analyticsAverage.textContent =
            formatMoney(average);
    }

    if (analyticsExpensePercent) {
        analyticsExpensePercent.textContent =
            Math.round(expensePercent) + "%";
    }


    updateHealth(expensePercent);
    renderCategories();
    updateForecast(average);
    updateInsight();
}


// ---------- FINANCIAL HEALTH ----------

function updateHealth(expensePercent) {

    let score =
        100 - expensePercent;


    if (income <= 0) {
        score = 0;
    }


    score =
        Math.max(
            0,
            Math.min(
                100,
                Math.round(score)
            )
        );


    const scoreElement =
        getElement("health-score");

    const progressElement =
        getElement("health-progress");

    const textElement =
        getElement("health-text");


    if (scoreElement) {
        scoreElement.textContent =
            score + "/100";
    }

    if (progressElement) {
        progressElement.style.width =
            score + "%";
    }


    let text;


    if (score >= 80) {
        text = "Отличный контроль расходов! 🔥";
    } else if (score >= 60) {
        text = "Неплохо, но есть куда расти. 👍";
    } else if (score >= 40) {
        text =
            "Расходы начинают заметно давить на бюджет. ⚠️";
    } else {
        text =
            "Стоит внимательно пересмотреть расходы. 🚨";
    }


    if (textElement) {
        textElement.textContent = text;
    }
}


// ---------- CATEGORY ANALYTICS ----------

function renderCategories() {

    const container =
        getElement("category-stats");

    if (!container) {
        return;
    }


    container.innerHTML = "";


    const totals = {};


    expenseHistory.forEach(expense => {

        const category =
            expense.category || "other";

        totals[category] =
            (totals[category] || 0) +
            Number(expense.amount || 0);

    });


    const sorted =
        Object.entries(totals)
            .sort((a, b) => b[1] - a[1]);


    if (!sorted.length) {

        container.innerHTML = `
            <div class="analytics-card">
                <p>
                    Добавь несколько расходов,
                    чтобы увидеть аналитику.
                </p>
            </div>
        `;

        return;
    }


    sorted.forEach(([category, amount]) => {

        const percent =
            expenses > 0
                ? (amount / expenses) * 100
                : 0;


        const card =
            document.createElement("div");

        card.className =
            "analytics-card";


        card.innerHTML = `
            <div class="category-stat-header">

                <span>
                    ${categoryIcons[category] || "📦"}
                </span>

                <strong>
                    ${categoryNames[category] || "Другое"}
                </strong>

                <b>
                    ${formatMoney(amount)}
                </b>

            </div>

            <div class="category-progress">
                <div style="width:${percent}%"></div>
            </div>

            <small>
                ${Math.round(percent)}%
                всех расходов
            </small>
        `;


        container.appendChild(card);
    });
}


// ---------- FORECAST ----------

function updateForecast(average) {

    const element =
        getElement("forecast");

    if (!element) {
        return;
    }


    const daysInMonth =
        getDaysInMonth();

    const forecast =
        Math.round(
            average * daysInMonth
        );

    const remainingDays =
        Math.max(
            daysInMonth - getCurrentDay(),
            0
        );


    element.innerHTML = `
        📅 Осталось дней:
        <strong>${remainingDays}</strong>

        <br><br>

        🔮 Прогноз расходов:
        <strong>${formatMoney(forecast)}</strong>

        <br><br>

        💰 Плановый бюджет:
        <strong>${formatMoney(monthlyBudget)}</strong>
    `;
}


// ---------- FINANCIAL INSIGHT ----------

function updateInsight() {

    const element =
        getElement("financial-insight");

    if (!element) {
        return;
    }


    if (!expenseHistory.length) {

        element.textContent =
            "Добавь первый расход, и я начну анализировать твои привычки.";

        return;
    }


    const totals = {};


    expenseHistory.forEach(expense => {

        const category =
            expense.category || "other";

        totals[category] =
            (totals[category] || 0) +
            Number(expense.amount || 0);
    });


    const biggest =
        Object.entries(totals)
            .sort((a, b) => b[1] - a[1])[0];


    if (!biggest) {
        return;
    }


    const percent =
        expenses > 0
            ? Math.round(
                biggest[1] / expenses * 100
            )
            : 0;


    element.textContent =
        `🔥 Больше всего денег уходит на ${
            categoryNames[biggest[0]] || "Другое"
        } — ${
            formatMoney(biggest[1])
        }. Это ${
            percent
        }% всех твоих расходов.`;
}


// ---------- EXPENSE MODAL ----------

function openModal() {

    if (!modal) {
        return;
    }

    modal.classList.add("active");


    const input =
        getElement("expense-amount");

    if (input) {
        input.focus();
    }
}


function closeModal() {

    if (!modal) {
        return;
    }

    modal.classList.remove("active");


    const input =
        getElement("expense-amount");

    if (input) {
        input.value = "";
    }
}


// ---------- MODAL BUTTONS ----------

const openExpenseButton =
    getElement("open-expense");

if (openExpenseButton) {
    openExpenseButton.addEventListener(
        "click",
        openModal
    );
}


const mainAddExpenseButton =
    getElement("main-add-expense");

if (mainAddExpenseButton) {
    mainAddExpenseButton.addEventListener(
        "click",
        openModal
    );
}


const closeExpenseButton =
    getElement("close-expense");

if (closeExpenseButton) {
    closeExpenseButton.addEventListener(
        "click",
        closeModal
    );
}


// ---------- CATEGORIES ----------

document.querySelectorAll(".category").forEach(button => {

    button.addEventListener("click", () => {

        document
            .querySelectorAll(".category")
            .forEach(item => {
                item.classList.remove("selected");
            });


        button.classList.add("selected");


        selectedCategory =
            button.dataset.category || "other";
    });
});


// ---------- SAVE EXPENSE ----------

const saveExpenseButton =
    getElement("save-expense");


if (saveExpenseButton) {

    saveExpenseButton.addEventListener(
        "click",
        () => {

            const input =
                getElement("expense-amount");


            const amount =
                Number(input?.value);


            if (!amount || amount <= 0) {

                alert(
                    "Введите корректную сумму."
                );

                return;
            }


            expenses += amount;


            const now =
                new Date();


            const date =
                now.toLocaleDateString(
                    "ru-RU"
                );


            expenseHistory.push({

                amount: amount,

                category:
                    selectedCategory,

                date:
                    "Сегодня, " + date

            });


            saveData();

            renderExpenses();

            updateDashboard();

            closeModal();
        }
    );
}


// ---------- INCOME ----------

function changeIncome() {

    const value =
        Number(
            prompt(
                "Введите новый месячный доход:",
                income
            )
        );


    if (value > 0) {

        income = value;


        if (!localStorage.getItem("monthlyBudget")) {
            monthlyBudget = value;
        }


        saveData();

        updateDashboard();
    }
}


// ---------- GOAL ----------

function changeGoal() {

    const value =
        Number(
            prompt(
                "Введите новую финансовую цель:",
                goal
            )
        );


    if (value > 0) {

        goal = value;

        saveData();

        updateDashboard();
    }
}


// ---------- BUDGET ----------

function changeBudget() {

    const value =
        Number(
            prompt(
                "Введите месячный бюджет на расходы:",
                monthlyBudget
            )
        );


    if (value > 0) {

        monthlyBudget = value;

        saveData();

        updateDashboard();


        alert(
            `Бюджет установлен: ${formatMoney(monthlyBudget)}`
        );
    }
}


// ---------- SETTINGS BUTTONS ----------

const editIncomeButton =
    getElement("edit-income");

if (editIncomeButton) {
    editIncomeButton.addEventListener(
        "click",
        changeIncome
    );
}


const editGoalSettingButton =
    getElement("edit-goal-setting");

if (editGoalSettingButton) {
    editGoalSettingButton.addEventListener(
        "click",
        changeGoal
    );
}


const editGoalButton =
    getElement("edit-goal");

if (editGoalButton) {
    editGoalButton.addEventListener(
        "click",
        changeGoal
    );
}


const editBudgetButton =
    getElement("edit-budget");

if (editBudgetButton) {
    editBudgetButton.addEventListener(
        "click",
        changeBudget
    );
}


// ---------- RESET ----------

const resetButton =
    getElement("reset-data");


if (resetButton) {

    resetButton.addEventListener(
        "click",
        () => {

            const confirmed =
                confirm(
                    "Удалить всю историю расходов и сбросить данные?"
                );


            if (!confirmed) {
                return;
            }


            income = 45000;
            goal = 60000;
            expenses = 0;
            monthlyBudget = 45000;
            expenseHistory = [];


            saveData();

            renderExpenses();

            updateDashboard();

            switchScreen("home");
        }
    );
}


// ---------- START APP ----------

renderExpenses();

updateDashboard();

switchScreen("home");