# Person Predictor - Vedic Numerology System

> **⚠️ CLOSED SOURCE PROJECT**
> This repository and its contents are strictly for **Personal, Educational, and Testing purposes only**.
> It is **NOT** open source using. Distribution, modification, or commercial use without explicit permission is prohibited. This project was created for fun and experimentation.

## 🌟 Overview
**Person Predictor** is an advanced Numerology application rooted in **Ancient Vedic Wisdom**. It takes a user's Date of Birth (DOB) and Name (optional) to generate a deeply detailed "Life Report" covering spiritual, karmic, and material aspects of their existence.

Unlike generic numerology tools, this system integrates:
*   **Mulank (Psychic Number)**: The core self.
*   **Bhagyank (Destiny Number)**: The life path.
*   **Karmic Lessons**: Missing vibrations indicating past-life debts.
*   **Siddhi Credits**: Present vibrations indicating spiritual gifts.
*   **Chakra Alignment**: Energy center mappings based on numbers.

## 🚀 Key Features

### 1. The Vedic Report
A stunning, video-backed report interface that reveals:
*   **Core Numbers**: Sun (Soul) and Moon (Mind) vibrations.
*   **Grid Analysis**: Vedic Grid (Lo Shu style adapted) showing present/missing planes (Mental/Emotional/Practical).
*   **Detailed Sections**:
    *   **Powers**: Your inherent strengths.
    *   **Karmic Lessons**: What you need to learn in this life.
    *   **Siddhi**: Your "cheat codes" or earned merits.
    *   **Chakras**: Which energy centers are active or blocked.
    *   **Relationships**: Compatibility with other numbers.
    *   **Lucky Gems/Days/Colors**: Practical remedial measures.

### 2. Knowledge Base (Library Mode)
A dedicated **"Wisdom Lib"** mode accessible from the main menu:
*   **Browse All Data**: Access the raw ancient texts (Markdown) without needing to generate a report.
*   **Searchable**: Real-time filtering to find wisdom on specific topics (e.g., "Relationships", "Saturn").
*   **Categorized**: Organized by Planets (Sun-Mars), Karma, Destiny, etc.

### 3. Modern "Ethereal" UI/UX
*   **Glassmorphism**: Translucent cards over moving video backgrounds (Foggy Mountains).
*   **Mobile Optimized**: content adapts perfectly to phones with sticky top navigation.
*   **Interactive**: Expandable cards, hover effects, and smooth scrolling.

## 🛠️ Tech Stack
*   **Runtime**: Node.js
*   **Framework**: Express.js
*   **Templating**: EJS (Embedded JavaScript)
*   **Styling**: Pure CSS3 (Variables, Flexbox, Grid, Glassmorphism)
*   **Data**: Markdown (`.md`) flat-file system for easy content management.

## 📦 Installation & Usage

1.  **Prerequisites**: Ensure `Node.js` is installed.
2.  **Clone/Download**: Get the source code (Private use only).
3.  **Install Dependencies**:
    ```bash
    npm install
    ```
4.  **Run the Server**:
    ```bash
    node app.js
    ```
5.  **Access**: Open `http://localhost:3000` in your browser.

## 📂 Project Structure
*   `app.js`: Main server logic (Routes: `/predict`, `/library`).
*   `views/`: EJS templates (`index`, `report`, `library`).
*   `public/`: Static assets (CSS, Images, Videos).
*   `data/`: The "Brain" - 80+ Markdown files containing the numerology interpretations.

---
*Created by Daksh-M-Coder. All Rights Reserved.*
