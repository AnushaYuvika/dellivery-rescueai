# Dellivery RescueAI – Discovery & Scope Document

## 1. Project Background

Dellivery supports delivery operations for approximately 2,000 D2C brands. Failed delivery attempts create Non-Delivery Reports (NDRs), which may eventually result in Return-to-Origin (RTO).

Common reasons include:
- Customer not reachable.
- Incorrect or incomplete address.
- Customer requesting another delivery date.
- Customer refusing the order.
- Customer not ready with COD payment.

The existing manual calling process requires significant operations-team involvement and makes it difficult to resolve a large number of failed deliveries efficiently.

**Proposed solution:** Dellivery RescueAI automates customer communication, identifies delivery failure reasons, collects required information, and performs appropriate delivery recovery actions through TMS integration.

## 2. Users and Stakeholders

| User | Responsibility / Need |
|---|---|
| Customers | Explain delivery problems and request a resolution. |
| Operations Team | Monitor NDR cases and track recovery progress. |
| Human Support Agents | Take over conversations that require manual intervention. |
| Brand / Business Teams | Reduce failed deliveries and associated RTO costs. |
| Delivery Operations | Receive valid shipment updates and reattempt instructions. |

## 3. Existing Process and Challenges

The current process involves operations teams manually contacting customers after failed delivery attempts.

This creates several challenges:

1. Repeated manual calls consume operational time.
2. Customers may communicate in different languages.
3. Incomplete addresses and missing landmarks delay resolution.
4. Delivery preferences must be communicated back to the TMS.
5. Delayed responses can result in avoidable RTO.

The solution should reduce manual intervention while keeping shipment updates consistent with the TMS.

## 4. Proposed Workflow

1. **NDR Detection:** Retrieve failed delivery records through TMS polling and webhook events.
2. **Conversation Initiation:** Start a customer conversation using the relevant shipment information.
3. **Intent Detection:** Identify whether the customer wants a reattempt, address correction, prepaid conversion, or another resolution.
4. **Information Collection:** Collect delivery date, time slot, address, landmark, and other required information.
5. **Validation:** Validate delivery dates, address details, and pincode serviceability where applicable.
6. **Action Execution:** Perform the appropriate operation through the TMS API.
7. **Confirmation:** Confirm the outcome to the customer only after the required operation succeeds.
8. **Operations Monitoring:** Display shipment information, conversation history, status, and operational actions in the dashboard.

## 5. Success Metrics

The challenge brief identifies the following pilot targets:

| Metric | Target |
|---|---:|
| RTO rate | Reduce from 31% to below 24% |
| Reattempt success rate | Above 70% |
| Median resolution time | Under 2 hours |
| Cost per rescued shipment | Target ₹10 |

These are proposed pilot targets, not measured results from the current implementation.

Additional operational metrics include:
- Total NDR cases contacted.
- Conversations resolved.
- Shipments rescued.
- Manual handoff count.
- Time taken to resolve conversations.

## 6. Project Scope

### In Scope

- TMS API integration.
- NDR retrieval using polling and webhooks.
- Multilingual customer conversation handling.
- Intent detection and structured information extraction.
- Delivery reattempt scheduling.
- Address correction and pincode serviceability checks.
- COD-to-prepaid conversion.
- RTO initiation and customer opt-out.
- Conversation state and shipment timeline management.
- Operations dashboard with shipment monitoring and manual handoff.
- API retry, rate limiting, pagination, and idempotency handling.

### Out of Scope

- Full production WhatsApp Business API deployment.
- Actual courier fleet or delivery-partner management.
- Refund processing and discount management.
- Payment gateway development.
- Production-scale voice calling.
- Guaranteed delivery success after reattempt scheduling.

## 7. Risks and Mitigation

| Risk | Mitigation |
|---|---|
| TMS temporary failures | Implement retries, backoff, and error handling. |
| TMS rate limits | Control outbound request frequency and respect Retry-After. |
| Duplicate write operations | Use idempotency keys for supported write requests. |
| Incorrect customer information | Validate required fields before TMS updates. |
| Language misunderstanding | Use language-aware intent detection and clarification. |
| Customer refuses or opts out | Respect customer decisions and stop automated communication when opted out. |
| Sensitive customer information | Avoid exposing unnecessary PII in logs and prompts. |
| Unresolved conversations | Provide manual handoff to the operations team. |

## 8. Implementation Approach

The solution is developed as a modular full-stack application.

- **Frontend:** React-based Operations Dashboard.
- **Backend:** Node.js and Express REST APIs.
- **Database:** MongoDB for NDR, shipment-related application data, and conversation records.
- **Integration:** External mock TMS API for shipment retrieval and write-back.
- **Communication workflow:** Conversation processing, intent detection, context management, and delivery action execution.

The implementation prioritizes reliable shipment updates, controlled automation, and visibility for the operations team.

## 9. Rollout and Measurement Plan

A pilot rollout should begin with a limited set of brands and NDR cases.

During the first week, measure:
- Percentage of NDR cases successfully contacted.
- Customer response rate.
- Intent detection accuracy by language.
- Successful reattempt and address update rates.
- RTO rate compared with the baseline.
- Median time to resolution.
- Cost per rescued shipment.
- Manual handoff and failure rates.

Results should be reviewed regularly to identify workflow gaps and improve the conversation and recovery process.

---

**Document:** Discovery and Scope  
**Project:** Dellivery RescueAI  
**Challenge:** Dellivery NDR Rescue – Forward Deployed Engineer
