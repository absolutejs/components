# Planned AbsoluteJS components

## WebMCP approval prompt

The future `@absolutejs/components` library should provide an accessible prompt for applications using `@absolutejs/webmcp`. Show the application's own description of the consequence and the validated arguments relevant to the decision. Support keyboard interaction, denial, expiry, and an explicit approval for a single request. Let the application redact sensitive fields before display.

Keep rendering and focus management here. The WebMCP package owns the authorization callback, input fingerprint, approval-required outcome, and audit receipt. The application binds the decision to the signed-in user, tool, and exact input, using its approval service to enforce expiry and single use.
