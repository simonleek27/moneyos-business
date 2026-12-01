# Intake activation plan

## Current mode

The preview form gathers contact details, service, requirements, existing tools, budget, timeline, and a privacy acknowledgment. Data is rendered as text in the current page. The form uses `method="dialog"` and the submit control starts disabled until the preview listener is attached. The response headers block form actions and script network connections. There is no backend route, mail integration, analytics, or storage.

## Approved live flow

1. Choose a dedicated business inbox, confirm its owners and access, and agree how long to retain inquiries. Replace the preview privacy notice with production copy that explains who operates the form, what is collected and why, where it goes, how long it is kept, and a way to ask privacy questions. Keep any marketing permission separate and optional.
2. Add one same-origin HTTPS POST endpoint, such as `/api/inquiries`. Start in a private environment with a test inbox. Accept only the named fields and a small body, reject invalid enumerations and malformed email, enforce length bounds and required acknowledgment on the server, and reject unexpected origins and request types. Accept plain text, with no attachments. Build the inbox message as plain text with a fixed sender, validated reply-to, and server-selected recipient.
3. Add rate limiting and spam controls. Avoid recording submission bodies, names, email addresses, or raw provider errors in logs. Keep provider credentials in host-side secret configuration and use the minimum mail permissions. Set timeouts and prevent duplicate deliveries on retry. Show an accessible confirmation only after the backend accepts the inquiry, and a retryable error otherwise.
4. Test validation, size limits, rate limits, delivery, duplicate handling, and failure recovery with synthetic records. Review the endpoint, inbox access, and final notice before both owners approve activation. Then switch the client to the approved endpoint and allow only the required same-origin submission mechanism in CSP. Keep the two portfolio demos browser-only.
5. To roll back, disable the backend route or its feature switch, remove live form wiring, restore the preview copy and restrictive CSP, and check that test submissions no longer leave the browser.
