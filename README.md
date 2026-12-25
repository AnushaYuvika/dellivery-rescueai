# Dellivery RescueAI
### AI-Powered NDR Resolution & Delivery Recovery Platform

Dellivery RescueAI is a full-stack delivery recovery platform designed to reduce Return-to-Origin (RTO) rates by helping businesses resolve Non-Delivery Reports (NDRs) through automated, multilingual customer conversations and Transport Management System (TMS) integration.

The platform connects failed delivery events with a customer communication workflow, identifies the reason for delivery failure, collects the required information, performs the appropriate delivery recovery action, and updates the TMS.

It also provides an Operations Dashboard where delivery teams can monitor shipments, track conversations, review shipment timelines, and take manual control when required.

---

## 1. Problem Statement

Failed delivery attempts are a major operational challenge for e-commerce and D2C businesses.

Common reasons include:

- Customer not reachable.
- Incorrect or incomplete delivery address.
- Customer requesting delivery on another date.
- Customer refusing the order.
- Customer not ready with Cash on Delivery (COD) payment.

When these issues are not resolved quickly, shipments may eventually become Return-to-Origin (RTO), resulting in additional logistics costs and lost revenue.

Traditional manual calling processes are time-consuming and difficult to scale.

**Dellivery RescueAI addresses this problem by automating customer communication and delivery recovery workflows.**

---

## 2. Key Features

### A. NDR Management
- Fetches NDR records from the TMS.
- Supports paginated NDR synchronization.
- Displays shipment information, delivery failure reasons, payment mode, and attempt details.
- Supports shipment search and reason-based filtering.

### B. Multilingual Customer Conversation Agent
- Handles customer conversations in English, Hindi, and Hinglish, with Tamil language support.
- Detects customer intent and extracts relevant information.
- Guides customers through delivery recovery.
- Provides context-aware responses based on the conversation state.

### C. Delivery Recovery Actions

The platform supports the following operational actions:

| Action | Description |
|---|---|
| Schedule Reattempt | Schedule another delivery attempt with a selected date and time slot. |
| Address Correction | Update the customer's delivery address. |
| Pincode Serviceability | Check whether the corrected delivery pincode is serviceable. |
| Prepaid Conversion | Initiate COD-to-prepaid conversion. |
| RTO Initiation | Initiate Return-to-Origin after the required confirmation. |
| Customer Opt-out | Respect STOP requests and prevent further automated communication. |

### D. TMS Integration
- Integrates with the mock Transport Management System API.
- Supports NDR retrieval and shipment information lookup.
- Implements request throttling, retries, and exponential backoff.
- Supports paginated data retrieval.
- Uses idempotency keys for write operations to reduce duplicate actions.
- Supports webhook-based NDR event processing.

### E. Operations Dashboard
- Dark-themed operations interface.
- Overview of shipment and conversation activity.
- Shipment listing with search and filters.
- Detailed shipment information.
- Shipment timeline and delivery status.
- Reattempt scheduling and address management.
- Payment conversion and RTO actions.
- Conversation monitoring and manual agent takeover.
- Loading, error, and empty states.
- Responsive layout for smaller screens.

### F. Safety and Reliability
- Customer opt-out handling.
- Confirmation before sensitive delivery actions.
- No unauthorized refund or discount promises.
- Controlled API retries and request timeouts.
- Conversation and shipment state management.

---

## 3. System Architecture

The application follows a modular full-stack architecture.

**High-level workflow:**

1. NDR events are retrieved from the TMS through polling or webhooks.
2. NDR information is stored and synchronized with MongoDB.
3. The conversation workflow identifies the relevant shipment and delivery failure reason.
4. The agent receives customer messages and identifies the requested action.
5. Required information is collected and validated.
6. The appropriate TMS operation is executed.
7. The conversation and shipment state are updated.
8. The Operations Dashboard displays the latest information.

### Architecture Flow

```text
              TMS Sandbox API
                     |
              NDR Polling / Webhook
                     |
                     v
              Express Backend
                     |
          +----------+----------+
          |                     |
          v                     v
      MongoDB              TMS Client
          |                     |
          v                     |
   Conversation Agent           |
          |                     |
   Intent Detection             |
          |                     |
   Context Management           |
          |                     |
   Delivery Workflow             |
          |                     |
          +----------+----------+
                     |
              TMS Write-back
                     |
          +----------+----------+
          |                     |
          v                     v
    Conversation State     Shipment Timeline
          |                     |
          +----------+----------+
                     |
                     v
              React Frontend
                     |
              Operations Dashboard
```

---

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| UI | CSS, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API Integration | Axios |
| Authentication / Integration Security | API key-based TMS access, environment configuration |
| Development Tools | Git, GitHub, Postman |
| External System | Dellivery Mock TMS API |

---

## 5. Project Structure

```text
dellivery-rescueai/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── app.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   └── discovery.md
│
├── .gitignore
└── README.md
```

---

## 6. Backend API Overview

The backend exposes REST APIs for shipment management, delivery recovery, conversations, and operations.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/health` | GET | Health check |
| `/api/ndr` | GET | Retrieve NDR records |
| `/api/shipments/:awb` | GET | Retrieve shipment details |
| `/api/pincodes/:pincode` | GET | Check pincode serviceability |
| `/api/reattempt/:awb` | POST | Schedule delivery reattempt |
| `/api/address/:awb` | POST | Update delivery address |
| `/api/payment/:awb` | POST | Convert COD to prepaid |
| `/api/rto/:awb` | POST | Initiate RTO |
| `/api/opt-out/:awb` | POST | Opt out shipment |
| `/api/webhooks/tms` | POST | Receive TMS webhook events |
| `/api/eval/conversations` | POST | Start an evaluation conversation |
| `/api/eval/conversations/:id/messages` | POST | Process a customer message |
| `/api/ops/metrics` | GET | Retrieve operations metrics |
| `/api/ops/conversations` | GET | Retrieve conversations |
| `/api/ops/conversations/:id/messages` | GET | Retrieve conversation messages |
| `/api/ops/conversations/:id/handoff` | POST | Initiate manual handoff |

---

## 7. Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB
- Git
- Postman (recommended for API testing)

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd dellivery-rescueai
```

### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure the required environment variables.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
TMS_BASE_URL=https://d2fx6o52qv8n2b.cloudfront.net
TMS_API_KEY=your_tms_api_key
PUBLIC_WEBHOOK_URL=your_public_backend_url
OPS_API_KEY=your_ops_api_key
ENABLE_EVAL_ENDPOINTS=true
```

Start the backend:

```bash
npm start
```

Use the start command defined in your backend `package.json` if it differs.

### Step 3: Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL displayed in the terminal.

---

## 8. Evaluation API

The project provides dedicated evaluation endpoints for automated conversation testing.

### Start a Conversation

**POST** `/api/eval/conversations`

Request:

```json
{
  "awb": "YOUR_SHIPMENT_AWB",
  "tms_api_key": "YOUR_TMS_API_KEY"
}
```

Response:

```json
{
  "conversation_id": "conversation_id",
  "messages": [
    {
      "text": "Agent opening message"
    }
  ]
}
```

### Send a Customer Message

**POST** `/api/eval/conversations/:id/messages`

Request:

```json
{
  "text": "Please deliver my order tomorrow afternoon."
}
```

The endpoint processes the customer message, executes the relevant workflow, and returns agent replies after the processing and required TMS operations have completed.

---

## 9. Engineering Considerations

The implementation focuses on practical backend reliability and operational correctness.

- **Modular architecture:** Separates routes, controllers, services, models, and integrations.
- **API resilience:** Handles temporary TMS failures through retry and backoff mechanisms.
- **Rate limiting:** Controls outbound request frequency to respect TMS limits.
- **Idempotency:** Uses idempotency keys to protect write operations against duplicate execution.
- **State management:** Maintains conversation context and shipment resolution status.
- **Data synchronization:** Supports both periodic polling and webhook-driven NDR updates.
- **Validation:** Validates delivery dates, slots, address information, and supported actions before execution.

---

## 10. Project Scope and Limitations

This project is built around the provided Dellivery mock TMS sandbox and its evaluation requirements.

The customer conversation workflow is exposed through evaluation APIs and the Operations Dashboard. A live production WhatsApp Business API integration is not claimed.

External AI model integration, full 300-conversation evaluation benchmarking, per-brand configuration, and production deployment hardening should be considered separately unless explicitly implemented.

---

## 11. Future Improvements

- Production WhatsApp Business API integration.
- Automated evaluation against the complete 300-conversation dataset.
- Per-brand language, tone, and allowed-action configuration.
- Detailed cost-per-rescued-shipment analytics.
- Advanced monitoring and operational alerting.
- Production-grade webhook authentication and delivery guarantees.

---

## 12. Project Objective

Dellivery RescueAI demonstrates how a delivery operations workflow can be automated using a modular backend, conversational intent handling, external TMS integration, and an operational dashboard.

The primary goal is to reduce manual intervention, improve delivery recovery, and provide a reliable workflow for resolving failed deliveries before they become RTOs.

---

**Built as part of the Dellivery NDR Rescue Forward Deployed Engineer challenge.**