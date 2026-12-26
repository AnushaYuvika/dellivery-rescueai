# Dellivery RescueAI – Discovery & Scope

**Challenge:** Dellivery NDR Rescue | **Role:** Forward Deployed Engineer

## 1. Project Background

Dellivery supports approximately 2,000 D2C brands. Failed delivery attempts generate Non-Delivery Reports (NDRs), which can eventually lead to Return-to-Origin (RTO). Common reasons include unreachable customers, incorrect addresses, delivery rescheduling requests, order refusal, and COD payment issues.

**Proposed solution:** Dellivery RescueAI automates multilingual customer conversations, collects delivery-related information, and performs appropriate recovery actions through TMS integration, reducing manual operational effort and avoidable RTO.

## 2. Users and Stakeholders

| User | Primary Need |
|---|---|
| Customers | Resolve delivery issues and communicate preferences. |
| Operations Team | Monitor NDRs, recovery progress, and exceptions. |
| Support Agents | Take over unresolved conversations. |
| Brand Teams | Reduce RTO and delivery-related costs. |
| Delivery Operations | Receive accurate shipment updates. |

## 3. Existing Process and Challenges

The current process relies on manual customer calls after failed delivery attempts. This creates operational overhead, language barriers, incomplete address information, delayed responses, and inconsistent communication of customer preferences back to the TMS.

## 4. Proposed Workflow

1. **NDR Detection:** Retrieve failed delivery records through TMS polling or webhooks.
2. **Conversation Initiation:** Start a conversation based on shipment details and failure reason.
3. **Intent Detection:** Identify rescheduling, address correction, prepaid conversion, refusal, or other requests.
4. **Information Collection:** Collect dates, delivery slots, corrected addresses, landmarks, and required details.
5. **Validation:** Validate delivery information and pincode serviceability.
6. **TMS Write-back:** Execute the appropriate shipment update with retry and idempotency controls.
7. **Confirmation:** Confirm successful actions to customers and record conversation events.
8. **Operations Monitoring:** Display shipment status, conversation history, metrics, and human handoff options.

## 5. Success Metrics

The following are proposed pilot targets from the challenge brief, not measured results from the current implementation.

| Metric | Proposed Target |
|---|---:|
| RTO rate | Reduce from 31% to below 24% |
| Reattempt success rate | Above 70% |
| Median resolution time | Under 2 hours |
| Cost per rescued shipment | ₹10 target |

Additional metrics: NDRs contacted, conversations resolved, shipments rescued, manual handoffs, and time to resolution.

## 6. Project Scope

**In Scope**
- TMS integration, NDR retrieval, and shipment updates.
- Multilingual customer conversations and intent detection.
- Rescheduling, address correction, landmark collection, and prepaid conversion.
- Pincode serviceability validation and RTO handling.
- Conversation history, shipment timeline, and human handoff.
- Operations dashboard, retries, rate limiting, pagination, and idempotency.

**Out of Scope**
- Production WhatsApp Business API deployment.
- Courier fleet management and payment gateway development.
- Refund or discount processing.
- Production-scale voice calling.
- Guaranteed delivery success after scheduling a reattempt.

## 7. Risks and Mitigation

| Risk | Mitigation |
|---|---|
| TMS failures | Retries, exponential backoff, and error handling. |
| Rate limits | Request throttling and Retry-After handling. |
| Duplicate updates | Idempotency keys and duplicate-action checks. |
| Incorrect information | Validate required fields before write-back. |
| Language misunderstanding | Language-aware processing and clarification. |
| Opt-out or refusal | Respect STOP and customer decisions. |
| PII exposure | Mask sensitive information in prompts and logs. |
| Unresolved cases | Human handoff to operations agents. |

## 8. Implementation Approach

- **Frontend:** React-based operations dashboard.
- **Backend:** Node.js and Express REST APIs.
- **Database:** MongoDB for shipment-related application data and conversations.
- **Integration:** External mock TMS API for shipment retrieval and write-back.
- **AI workflow:** Groq LLM integration with rule-based fallback for intent detection and structured information extraction.

The architecture separates conversation processing, business rules, TMS operations, and dashboard functionality to improve maintainability and reliability.

## 9. Rollout and Measurement Plan

Begin with a limited pilot across selected brands and NDR cases. During the first week, measure contact rate, customer response rate, intent accuracy by language, successful recovery actions, RTO rate against baseline, median resolution time, cost per rescued shipment, and manual handoff rate.

Review failures and customer feedback regularly to improve conversation quality, recovery accuracy, and operational efficiency.

---

**Document:** Discovery and Scope  
**Project:** Dellivery RescueAI  
**Challenge:** Dellivery NDR Rescue – Forward Deployed Engineer