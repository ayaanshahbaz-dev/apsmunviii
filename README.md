# APS MUN VIII — Digital Internal Management System

Functional demo prototype for internal departmental operations at **APS MUN VIII (APS NMC)**, proposed by Ayaan Shahbaz.

## Portals & Demo Credentials

| Portal | Route | Username | Password |
| :--- | :--- | :--- | :--- |
| Portal Hub | `/` | Public | — |
| Student Registration & Status Check | `/register` | Public (No login) | — |
| DGI Admin | `/login/dgi` | `dgi.admin` | `apsmun-dgi` |
| HR & Outreach | `/login/hr` | `hr.outreach` | `apsmun-hr` |
| Finance & Registrations | `/login/finance` | `finance.reg` | `apsmun-fin` |

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173/`. All data is fictional demonstration data persisted in `localStorage` (use the **Reset** button in the top bar to restore initial sample data).
