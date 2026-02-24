# MatrixMail Setup & Configuration Guide 📬✨

Welcome to **MatrixMail**, your aesthetic personal email workspace. This guide will walk you through setting up the application and configuring the Google Cloud Console to enable Gmail integration.

---

## 1. Google Cloud Console Setup 🔐

To use real Gmail data, you must register your application with Google. Follow these exact steps:

### Step 1: Create a New Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project dropdown at the top and select **"New Project"**.
3. Name it `MatrixMail` and click **Create**.

### Step 2: Enable the Gmail API

1. In the sidebar, go to **APIs & Services** > **Library**.
2. Search for **"Gmail API"**.
3. Click on the Gmail API result and hit **Enable**.

### Step 3: Configure OAuth Consent Screen

1. Go to **APIs & Services** > **OAuth consent screen**.
2. Select **User Type: External** and click **Create**.
3. Fill in the **App Information**:
   - **App name**: `MatrixMail`
   - **User support email**: Your email address.
   - **Developer contact info**: Your email address.
4. Click **Save and Continue** through the Scopes and Summary pages.

### Step 4: Add Test Users (CRITICAL)

> [!IMPORTANT]
> Since the app is in "Testing" mode, only authorized users can log in.

1. Scroll down to the **Test users** section on the OAuth consent screen.
2. Click **+ ADD USERS**.
3. Enter the Gmail address(es) you want to use with MatrixMail.
4. Click **Save**.

### Step 5: Create Credentials

1. Go to **APIs & Services** > **Credentials**.
2. Click **+ CREATE CREDENTIALS** > **OAuth client ID**.
3. Select **Application type: Web application**.
4. Add **Authorized redirect URIs**:
   - `http://localhost:8000/matrixmail/mail/oauth2callback`
5. Click **Create**.
6. A popup will show your Client ID and Client Secret. Click **Download JSON** and rename the file to `GoogleConsoleCred.json`.


---

## 2. Backend Setup (Python) 🐍

1. **Move Credentials**: Place your downloaded `GoogleConsoleCred.json` into the `Server/static/` directory.
2. **Environment Variables**: Create a `.env` file in the `Server/` directory:
   ```env
   MONGODB_URL = "your_mongodb_connection_string"
   ```
3. **Install Dependencies**:
   ```bash
   cd Server
   pip install -r requirements.txt
   ```
4. **Run Server**:
   ```bash
   uvicorn main:app --reload
   ```

---

## 3. Frontend Setup (React/Vite) ⚛️

1. **Install Dependencies**:
   ```bash
   cd Client/matrixmail
   npm install
   ```
2. **Run Development Server**:
   ```bash
   npm run dev
   ```
3. **Access App**: Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 4. Usage Flow 🚀

1. **Open the App**: You'll see the aesthetic inbox with a prompt to authorize.
2. **Authorize**: Click **"Authorize Google Access"**.
3. **Google Login**: Follow the Google login prompts (you might see a warning that the app isn't verified; click "Advanced" > "Go to MatrixMail").
4. **Sync**: Once redirected back, your real inbox, sent mail, drafts, and trash will sync automatically!

---

### Troubleshooting 🛠️

- **403 Forbidden**: Ensure your email is added as a "Test User" in Step 4.
- **Redirect URI Mismatch**: Double-check that `http://localhost:8000/matrixmail/mail/oauth2callback` is exactly the same in Google Console and your code.
- **Database Errors**: Ensure your MongoDB connection string in `.env` is correct.

---

this is the product of the [TWOM (The Word Of Matrix)](https://twomportal.vercel.app)
