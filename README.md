# 🌾 BharatAgro - Farmer's Marketplace

BharatAgro is a modern, direct-to-consumer agricultural marketplace designed to empower farmers by cutting out the middlemen. The platform seamlessly connects local farmers with buyers, ensuring fair pricing, direct communication, and a streamlined supply chain.

## 🚀 Key Features

*   👨‍🌾 **Farmer Dashboard:** Farmers can manage their profiles, add their produce (with prices and stock), and track their active/completed orders directly.
*   🛒 **Buyer Dashboard:** Buyers can browse the marketplace, filter products, manage their wishlist, and purchase items using a seamless cart and checkout system.
*   🔐 **Secure Authentication:** JWT-based authentication system ensuring safe registrations and logins for both Farmers and Buyers.
*   🎨 **Modern UI/UX:** Built with a fully responsive, visually stunning glassmorphic and neon-dark theme providing an immersive user experience.
*   ⚡ **Real-time Order Processing:** Instant checkout features allowing orders to be placed and reflected in dashboards without delay.

## 🛠️ Technology Stack

*   **Framework:** Next.js (App Router)
*   **Library:** React
*   **Styling:** Tailwind CSS
*   **Icons:** Lucide React
*   **Database:** MongoDB
*   **Authentication:** JWT (via `jose` library)

## 📦 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed along with a MongoDB database (local or Atlas cluster).

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Mayank-coder30/BharatAgro.git
   cd BharatAgro
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` file in the root directory and add the following variables:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ```

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```

5. **Open in Browser:**
   Visit `http://localhost:3000` to interact with the application.

## 🤝 Contribution
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

---
*Built with ❤️ to support our agricultural heroes.*
