# PayFlow — Payment Gateway Frontend

PayFlow is a complete, production-ready payment gateway frontend platform similar to Razorpay. It is designed to support three primary user roles: **Merchants**, **Administrators**, and **Customers**. 

The project is built on **Next.js 16 (App Router)** using pure **JavaScript**, styled with **Tailwind CSS v4**, and is fully responsive across mobile, tablet, and desktop devices. It supports both **Light and Dark theme modes** with persistent state.

---

## 🛠️ Technology Stack

| Layer | Technology |
| --- | --- |
| **Core Framework** | Next.js 16.2.9 (App Router) |
| **Language** | JavaScript (ES6+) |
| **Styling** | Tailwind CSS v4 |
| **Icons** | Lucide React |
| **Charts** | Recharts |
| **HTTP Client** | Axios (configured with interceptors & cookies base) |
| **Integration** | Razorpay Checkout SDK (dynamically loaded script) |

---

## 📂 Project Directory Structure

```filepath
payflow-frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/                # Authentication Group (Login, Signup, Verify Email)
│   │   ├── (dashboard)/           # Merchant Dashboard Group (Dashboard, Payouts, Keys...)
│   │   ├── (admin)/               # Admin Dashboard Group (Merchants Approval, Global Audits...)
│   │   ├── (customer)/            # Customer Portal Group (Invoice Payments & Checkout)
│   │   ├── onboarding/            # Stepper Wizard for new Merchant setup
│   │   ├── globals.css            # Tailwind configuration & global color tokens
│   │   ├── layout.js              # Base RootLayout with Context Providers
│   │   └── page.js                # Stunning Landing Page
│   │
│   ├── components/
│   │   ├── layout/                # Global Layout templates (Sidebar, Topbar, AuthLayout)
│   │   └── ui/                    # Reusable shadcn-like UI Component Library
│   │
│   ├── context/
│   │   ├── AuthContext.js         # Session persistence and mock role switcher
│   │   └── ThemeContext.js        # Theme Toggle provider with system settings detection
│   │
│   └── lib/
│       ├── auth.js                # API authentication wrappers
│       ├── axios.js               # Interceptor config & 401 redirect boundaries
│       └── mockData.js            # Unified dummy datasets & formatting helpers
```

---

## 📦 Custom UI Component Library (`src/components/ui/`)

Since shadcn/ui is TypeScript-first, this project implements an equivalent custom-built component library in pure JavaScript. They are styled with brand variables and fully support light/dark modes:

*   **`Button.js`**: Reusable button featuring 5 variants (`primary`, `secondary`, `outline`, `danger`, `ghost`), 3 sizes (`sm`, `md`, `lg`), and built-in loading spinners.
*   **`Input.js`**: Form field inputs (supporting `text`, `email`, `password`, `textarea`) with validation bounds and a password visibility toggle.
*   **`Card.js`**: Content container card with shadow depth variations and hover lift animations.
*   **`Badge.js`**: Small status indicator label matching specific gateway statuses (`success`, `pending`, `failed`, `cancelled`, `processing`, `refunded`, `info`).
*   **`Modal.js`**: Dialog dialogs with backdrop blur, size options, page scroll lock, and keyboard `Escape` closing event.
*   **`Toast.js`**: Contextual notification stack supporting `success`, `error`, `warning`, and `info` alerts with a 4-second auto-dismiss.
*   **`Skeleton.js`**: Shimmering placeholders for Cards, Texts, and Tables to provide premium loading feedback.
*   **`EmptyState.js`**: Standard fallback illustration placeholder for empty transaction arrays.
*   **`Table.js`**: Responsive table framework with pagination logic and custom row renders.
*   **`OtpInput.js`**: 6-digit OTP passcode inputs with auto-shifting focus and paste hooks.
*   **`Tabs.js`**: Horizontal navigation tabs with animated active indicators.
*   **`DropdownMenu.js`**: Toggle selector list that closes when clicking anywhere outside.
*   **`DateRangePicker.js`**: Range-filtered calendar date inputs.

---

## ⚡ Key Features & Capabilities

### 🔐 1. Smart Authentication & Role Simulation
The project incorporates a unified mock authentication context (`AuthContext.js`) with `sessionStorage` persistence. You can switch user sessions instantly by logging in with special email credentials:
*   **Merchant View**: Log in with any standard email (e.g., `merchant@example.com`).
*   **Admin Console**: Log in with any email containing **`admin`** (e.g., `admin@payflow.com`).
*   **Customer Portal**: Log in with any email containing **`customer`** (e.g., `customer@example.com`).

### 🎨 2. Design Token System & persistent Theme Toggles
*   Color tokens are defined in `globals.css` using CSS variables mapped to Tailwind v4 class extensions.
*   Root `<head>` includes a theme detection script that parses the `localStorage` key prior to page hydration, preventing layout flashes.

### 💼 3. Merchant Dashboard
*   **Home Overview**: 4 analytics cards reporting Wallet balances and sales counts, plus a **Recharts Pie Chart** displaying payment status distribution.
*   **Advanced Payouts Ledger**: Request settlements to transfer available balances directly to bank accounts. Requesting a payout immediately updates available balances and writes to the transaction ledger.
*   **Transactions Tracker**: Paginated tables with search, status filters, and calendar date ranges. Includes detail overlays and cancellation/refund triggers.
*   **Refund Manager**: Wizard to process returns on successful payments. Validates bounds to prevent double refunds and updates transaction status instantly.
*   **Profile & Bank Accounts**: Edit corporate information, manage settlement routes (set primary or delete destinations), and update KYC details.
*   **API Key Manager**: Generate, rotate, and disable public and secret authorization keys. Displays integration script code blocks in `cURL`, `JavaScript`, and `Python` with clipboard copy buttons.
*   **Onboarding Wizard**: A standalone 3-step setup flow for new merchants to fill in details, link their first payout account, and generate API credentials.

### 🛡️ 4. Admin Portal
*   **System Dashboard**: Track transaction statistics and approval levels across the network.
*   **Merchants Controller**: Admin panel to review KYC documents, activate new businesses, suspend entities, or reject pending requests.
*   **Global Payments Audit**: Read-only tracking of payments across the entire gateway.
*   **Customer Notifications**: Direct email dispatch form with history logs containing a **500ms debounced search**.

### 💳 5. Customer Checkout & Payments Portal
*   Lists pending payment requests.
*   **Pay Now**: Dynamically loads the **Razorpay Checkout SDK script** (`checkout.js`) and opens the secure modal overlay. In mock mode, it triggers a simulated transaction callback which marks the card as `SUCCESS` inside local state.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js installed on your machine.

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/prn9v/PayFlow-Frontend.git
   cd PayFlow-Frontend/payflow-frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```

### Running Development Server
Run the local next server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

### Building for Production
Create an optimized production build:
```bash
npm run build
```
Start the production server:
```bash
npm run start
```
