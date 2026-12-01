# Social Connect App

## Prerequisites

Before you begin, ensure you have the following installed on your machine and mobile device:

* [Node.js](https://nodejs.org/) (LTS version recommended)
* A package manager like **npm** (comes with Node.js) or **Yarn**
* A [Supabase](https://supabase.com/) project (free tier is fine). You will need access to its dashboard
* The **Expo Go** app installed on your physical mobile device:
  * [App Store (iOS)](https://apps.apple.com/app/expo-go/id982107779)
  * [Google Play Store (Android)](https://play.google.com/store/apps/details?id=host.exp.exponent)

---

## Getting Started

Follow these steps to set up and run the project locally for testing.

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <repository-directory>
```

### 2. Install Dependencies

Install the required project dependencies:

```bash
npm install
```

### 3. Connect to Supabase

The app talks to Supabase for sign in, profiles, groups, chat, availability and meetups. It reads two environment variables, and it will not start without them:

| Variable | What it is |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Your project's URL, like `https://abcdefghijklmnop.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Your project's public `anon` key |

**Where to find them**

1. Sign in at [supabase.com/dashboard](https://supabase.com/dashboard) and open your project.
2. Click **Project Settings** (the gear icon at the bottom of the left sidebar), then **API**.
   * On newer projects this may be under **Project Settings → API Keys** and **Data API**.
3. Copy the **Project URL**. This is `EXPO_PUBLIC_SUPABASE_URL`.
4. Copy the **anon / public** key (called the *publishable* key on newer projects). This is `EXPO_PUBLIC_SUPABASE_ANON_KEY`.

> Only use the **anon / public** key. Never put the `service_role` (secret) key in this app. It bypasses all security rules and would be shipped inside the app.

**Add them to the project**

Create a file named `.env.local` in the project root (the same folder as `package.json`):

```bash
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

* Use `.env.local` rather than `.env`. It is already listed in `.gitignore`, so your keys will not be committed.
* No quotes and no spaces around the `=`.
* Expo only loads these when the server starts. If you change them later, restart with `npx expo start -c`.

**Set up the database**

The app also needs the project's tables and SQL functions in your Supabase project. Run the project's SQL scripts in the **SQL Editor** (left sidebar) of your Supabase dashboard. Paste each script and click **Run**.

**Auth settings (if sign up isn't working)**

Under **Authentication → Providers → Email**, make sure Email sign in is enabled. If **Confirm email** is on, new users must click the link in their email before they can sign in.

### 4. Log in to Expo CLI

Log in to your Expo account in the command line using the non-interactive CLI command:

```bash
npx expo login --non-interactive -u YOUR_USERNAME -p YOUR_PASSWORD
```

*(Note: Replace `YOUR_USERNAME` and `YOUR_PASSWORD` with your actual Expo account credentials).*

### 5. Log in to Expo Go App

Open the **Expo Go** app on your mobile device and log in using the **same Expo account credentials** as step 4. Being logged into the same account ensures you can access development builds and project servers without permission issues.

### 6. Start the Development Server

Launch the Expo development server:

```bash
npx expo start
```

---

## Testing on Expo Go

Once the server starts, a QR code will be generated in your terminal.

1. Ensure your mobile device is connected to the **same Wi-Fi network** as your computer.
2. Open the **Expo Go** app:
   * **iOS:** Open the native **Camera app** and scan the QR code. Tap the notification banner to open the project inside Expo Go.

---

## Troubleshooting

* **"Missing Supabase env vars" error on launch:** the `.env.local` file is missing, is in the wrong folder, or has a typo in a variable name. Fix it, then restart with `npx expo start -c`.
* **Sign in or network errors:** check that the Project URL starts with `https://` and ends in `.supabase.co`, and that the key was copied in full.
* **"permission denied" or "function not found" errors:** the SQL scripts haven't been run in this Supabase project yet.